package main

import (
	"log"
	"net/http"

	"github.com/Dorkhan1/fitness-app/internal/config"
	"github.com/Dorkhan1/fitness-app/internal/handler"
	"github.com/Dorkhan1/fitness-app/internal/middleware"
	"github.com/Dorkhan1/fitness-app/internal/repository"
	"github.com/Dorkhan1/fitness-app/internal/service"
	"github.com/Dorkhan1/fitness-app/pkg/database"
	"github.com/gin-gonic/gin"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("failed to load config: %v", err)
	}

	db, err := database.NewPostgresDB(&cfg.Database)
	if err != nil {
		log.Fatalf("failed to connect to database: %v", err)
	}

	if err := database.AutoMigrate(db); err != nil {
		log.Fatalf("migration failed: %v", err)
	}

	// Repositories
	userRepo := repository.NewUserRepository(db)
	profileRepo := repository.NewProfileRepository(db)
	activityRepo := repository.NewActivityRepository(db)
	messageRepo := repository.NewMessageRepository(db)
	notificationRepo := repository.NewNotificationRepository(db)
	likeRepo := repository.NewLikeRepository(db)
	matchRepo := repository.NewMatchRepository(db)
	skipRepo := repository.NewSkipRepository(db)

	// Services
	authService := service.NewAuthService(userRepo, &cfg.JWT)
	profileService := service.NewProfileService(profileRepo)
	matchingService := service.NewMatchingService(profileRepo, skipRepo)
	notificationService := service.NewNotificationService(notificationRepo)
	activityService := service.NewActivityService(activityRepo, notificationService)
	aiService := service.NewAIService(cfg.OpenAI.APIKey, cfg.OpenAI.Model)
	matchService := service.NewMatchService(likeRepo, matchRepo, notificationService)
	cloudinaryService, err := service.NewCloudinaryService(cfg.Cloudinary.CloudName, cfg.Cloudinary.APIKey, cfg.Cloudinary.APISecret)
	
	if err != nil {
		log.Fatal("failed to init cloudinary:", err)
	}


	// Handlers
	authHandler := handler.NewAuthHandler(authService)
	profileHandler := handler.NewProfileHandler(profileService, cloudinaryService)
	matchingHandler := handler.NewMatchingHandler(matchingService)
	activityHandler := handler.NewActivityHandler(activityService)
	chatHandler := handler.NewChatHandler(cfg.JWT.Secret, notificationService, messageRepo)
	aiHandler := handler.NewAIHandler(aiService, profileService)
	notificationHandler := handler.NewNotificationHandler(notificationService)
	matchHandler := handler.NewMatchHandler(matchService, skipRepo)

	r := gin.Default()

	r.Use(func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", "*")
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Content-Type, Authorization")
		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}
		c.Next()
	})

	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok"})
	})

	v1 := r.Group("/api/v1")
	v1.GET("/ws/chat", chatHandler.HandleWebSocket)
	{
		auth := v1.Group("/auth")
		{
			auth.POST("/register", authHandler.Register)
			auth.POST("/login", authHandler.Login)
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

			protected.GET("/ai/workout-plan", aiHandler.GenerateWorkoutPlan)
			protected.GET("/ai/nutrition-plan", aiHandler.GenerateNutritionPlan)
			protected.POST("/ai/chat", aiHandler.Chat)

			protected.GET("/notifications", notificationHandler.GetMyNotifications)
			protected.PUT("/notifications/:id/read", notificationHandler.MarkAsRead)
			protected.PUT("/notifications/read-all", notificationHandler.MarkAllAsRead)

			protected.POST("/likes/:user_id", matchHandler.Like)
			protected.POST("/skip/:user_id", matchHandler.Skip)
			protected.GET("/matches", matchHandler.GetMatches)
			protected.DELETE("/matches/:match_id", matchHandler.DeleteMatch)

			protected.GET("/chat/history/:user_id", chatHandler.GetChatHistory)
			protected.GET("/users/:user_id/online", chatHandler.GetOnlineStatus)
		}
	}

	log.Println("Server starting on port", cfg.App.Port)
	if err := r.Run(":" + cfg.App.Port); err != nil {
		log.Fatalf("server failed: %v", err)
	}
}
