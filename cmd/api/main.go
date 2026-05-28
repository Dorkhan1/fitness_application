package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/Dorkhan1/fitness-app/internal/config"
	"github.com/Dorkhan1/fitness-app/internal/handler"
	"github.com/Dorkhan1/fitness-app/internal/middleware"
	"github.com/Dorkhan1/fitness-app/internal/repository"
	"github.com/Dorkhan1/fitness-app/internal/service"
	"github.com/Dorkhan1/fitness-app/pkg/cache"
	"github.com/Dorkhan1/fitness-app/pkg/database"
	"github.com/gin-gonic/gin"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("failed to load config: %v", err)
	}

	gin.SetMode(cfg.App.GinMode)

	db, err := database.NewPostgresDB(&cfg.Database)
	if err != nil {
		log.Fatalf("failed to connect to database: %v", err)
	}

	if err := database.AutoMigrate(db); err != nil {
		log.Fatalf("migration failed: %v", err)
	}

	// Redis
	redisClient, err := cache.NewRedisClient(cfg.Redis.Addr)
	if err != nil {
		log.Fatal("failed to connect to redis:", err)
	}

	// Rate limiters
	aiRateLimiter := middleware.NewRateLimiter(redisClient, 10, 5*time.Minute)

	// Repositories
	userRepo := repository.NewUserRepository(db)
	profileRepo := repository.NewProfileRepository(db)
	activityRepo := repository.NewActivityRepository(db)
	messageRepo := repository.NewMessageRepository(db)
	notificationRepo := repository.NewNotificationRepository(db)
	likeRepo := repository.NewLikeRepository(db)
	matchRepo := repository.NewMatchRepository(db)
	skipRepo := repository.NewSkipRepository(db)
	refreshTokenRepo := repository.NewRefreshTokenRepository(db)

	// Services
	emailService := service.NewEmailService(cfg.Resend.APIKey, cfg.Resend.FromEmail)
	authService := service.NewAuthService(userRepo, refreshTokenRepo, &cfg.JWT, &cfg.App, emailService, redisClient)
	profileService := service.NewProfileService(profileRepo, redisClient)
	matchingService := service.NewMatchingService(profileRepo, skipRepo, redisClient)
	notificationService := service.NewNotificationService(notificationRepo)
	activityService := service.NewActivityService(activityRepo, notificationService)
	aiService := service.NewAIService(cfg.OpenAI.APIKey, cfg.OpenAI.Model)
	matchService := service.NewMatchService(likeRepo, matchRepo, notificationService, redisClient)
	cloudinaryService, err := service.NewCloudinaryService(
		cfg.Cloudinary.CloudName,
		cfg.Cloudinary.APIKey,
		cfg.Cloudinary.APISecret,
		cfg.Cloudinary.UploadFolder)
	chatService := service.NewChatService(messageRepo)

	if err != nil {
		log.Fatal("failed to init cloudinary:", err)
	}

	// Handlers
	authHandler := handler.NewAuthHandler(authService)
	profileHandler := handler.NewProfileHandler(profileService, cloudinaryService)
	matchingHandler := handler.NewMatchingHandler(matchingService)
	activityHandler := handler.NewActivityHandler(activityService)
	chatHandler := handler.NewChatHandler(cfg.JWT.Secret, notificationService, chatService, redisClient)
	aiHandler := handler.NewAIHandler(aiService, profileService)
	notificationHandler := handler.NewNotificationHandler(notificationService)
	matchHandler := handler.NewMatchHandler(matchService, skipRepo, redisClient)

	r := gin.Default()

	r.Use(middleware.CORSMiddleware(cfg.App.AllowedOrigins))

	r.GET("/health", func(c *gin.Context) {
		// Проверяем PostgreSQL
		sqlDB, err := db.DB()
		dbStatus := "ok"
		if err != nil || sqlDB.Ping() != nil {
			dbStatus = "unavailable"
		}

		// Проверяем Redis
		redisStatus := "ok"
		if err := redisClient.Ping(c.Request.Context()).Err(); err != nil {
			redisStatus = "unavailable"
		}

		status := "ok"
		httpStatus := http.StatusOK
		if dbStatus != "ok" || redisStatus != "ok" {
			status = "degraded"
			httpStatus = http.StatusServiceUnavailable
		}

		c.JSON(httpStatus, gin.H{
			"status":   status,
			"database": dbStatus,
			"redis":    redisStatus,
		})
	})

	v1 := r.Group("/api/v1")
	v1.GET("/ws/chat", chatHandler.HandleWebSocket)
	{
		auth := v1.Group("/auth")
		{
			auth.POST("/register", authHandler.Register)
			auth.POST("/login", authHandler.Login)
			auth.POST("/refresh", authHandler.Refresh)
			auth.POST("/logout", authHandler.Logout)
			auth.POST("/send-verification", authHandler.SendVerificationCode)
			auth.POST("/verify-email", authHandler.VerifyEmail)
		}
		protected := v1.Group("/")
		protected.Use(middleware.AuthMiddleware(cfg.JWT.Secret))
		{
			protected.POST("/profile", profileHandler.CreateProfile)
			protected.GET("/profile/me", profileHandler.GetMyProfile)
			protected.PUT("/profile", profileHandler.UpdateProfile)
			protected.POST("/profile/avatar", profileHandler.UploadAvatar)
			protected.GET("/profile/:user_id", profileHandler.GetProfileByUserID)
			protected.GET("/users/search", profileHandler.SearchUsers)

			protected.GET("/match/suggestions", matchingHandler.GetSuggestions)

			protected.POST("/activities", activityHandler.Create)
			protected.GET("/activities", activityHandler.GetAll)
			protected.GET("/activities/:id", activityHandler.GetByID)
			protected.GET("/activities/my", activityHandler.GetMyActivities)
			protected.POST("/activities/:id/join", activityHandler.Join)
			protected.GET("/activities/joined", activityHandler.GetJoinedActivities)
			protected.DELETE("/activities/:id/leave", activityHandler.LeaveActivity)

			protected.GET("/notifications", notificationHandler.GetMyNotifications)
			protected.PUT("/notifications/:id/read", notificationHandler.MarkAsRead)
			protected.PUT("/notifications/read-all", notificationHandler.MarkAllAsRead)

			protected.POST("/likes/:user_id", matchHandler.Like)
			protected.POST("/skip/:user_id", matchHandler.Skip)
			protected.GET("/matches", matchHandler.GetMatches)
			protected.DELETE("/matches/:match_id", matchHandler.DeleteMatch)

			protected.GET("/chat/history/:user_id", chatHandler.GetChatHistory)
			protected.GET("/users/:user_id/online", chatHandler.GetOnlineStatus)

			// AI routes с rate limiting
			ai := protected.Group("/ai")
			ai.Use(aiRateLimiter.Middleware("ai"))
			{
				ai.GET("/workout-plan", aiHandler.GenerateWorkoutPlan)
				ai.GET("/nutrition-plan", aiHandler.GenerateNutritionPlan)
				ai.POST("/chat", aiHandler.Chat)
			}
		}
	}

	srv := &http.Server{
		Addr:    ":" + cfg.App.Port,
		Handler: r,
	}

	go func() {
		log.Println("Server starting on port", cfg.App.Port)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("server failed: %v", err)
		}
	}()

	// Ждём сигнала остановки
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	log.Println("Shutting down server...")

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := srv.Shutdown(ctx); err != nil {
		log.Fatal("Server forced to shutdown:", err)
	}

	log.Println("Server exited cleanly")
}
