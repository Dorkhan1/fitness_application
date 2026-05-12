package handler

import (
	"context"
	"log"
	"net/http"
	"sync"
	"time"

	"github.com/Dorkhan1/fitness-app/internal/domain"
	"github.com/Dorkhan1/fitness-app/internal/middleware"
	"github.com/Dorkhan1/fitness-app/internal/repository"
	"github.com/Dorkhan1/fitness-app/internal/service"
	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
	"github.com/gorilla/websocket"
	"github.com/redis/go-redis/v9"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		return true
	},
}

type Client struct {
	UserID uuid.UUID
	Conn   *websocket.Conn
}

type ChatHandler struct {
	clients   map[uuid.UUID]*Client
	mu        sync.RWMutex
	jwtSecret string
	notificationService service.NotificationService
	messageRepo         repository.MessageRepository
	redisClient *redis.Client
}

func NewChatHandler(jwtSecret string, notificationService service.NotificationService, messageRepo repository.MessageRepository, redisClient *redis.Client) *ChatHandler {
	return &ChatHandler{
		clients:             make(map[uuid.UUID]*Client),
		jwtSecret:           jwtSecret,
		notificationService: notificationService,
		messageRepo:         messageRepo,
		redisClient: redisClient,
	}
}

type WSMessage struct {
	ReceiverID string `json:"receiver_id"`
	Content    string `json:"content"`
}

func (h *ChatHandler) HandleWebSocket(c *gin.Context) {
	var userID uuid.UUID

	// Try from middleware context first
	if id, ok := middleware.GetUserID(c); ok {
		userID = id
	} else {
		// Try from query param
		tokenStr := c.Query("token")
		if tokenStr == "" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
			return
		}

		claims := &middleware.Claims{}
		token, err := jwt.ParseWithClaims(tokenStr, claims, func(t *jwt.Token) (interface{}, error) {
			return []byte(h.jwtSecret), nil
		})
		if err != nil || !token.Valid {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid token"})
			return
		}
		userID = claims.UserID
	}

	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		log.Println("websocket upgrade error:", err)
		return
	}
	defer conn.Close()

	client := &Client{UserID: userID, Conn: conn}

	h.mu.Lock()
	h.clients[userID] = client
	h.redisClient.Set(context.Background(), "online:"+userID.String(), "1", 24*time.Hour)
	log.Printf("✅ User %s connected to chat", userID)
	h.mu.Unlock()

	log.Printf("✅ User %s connected to chat", userID)

	defer func() {
		h.mu.Lock()
		delete(h.clients, userID)
		h.redisClient.Del(context.Background(), "online:"+userID.String())
		log.Printf("❌ User %s disconnected from chat", userID)
		h.mu.Unlock()
		log.Printf("❌ User %s disconnected from chat", userID)
	}()

	for {
		var msg WSMessage
		if err := conn.ReadJSON(&msg); err != nil {
			break
		}

		receiverID, err := uuid.Parse(msg.ReceiverID)
		if err != nil {
			conn.WriteJSON(gin.H{"error": "invalid receiver_id"})
			continue
		}
		// Сохраняем сообщение в БД
		message := &domain.Message{
		SenderID:   userID,
		ReceiverID: receiverID,
		Content:    msg.Content,
		IsRead:     false,
		}
		if err := h.messageRepo.Create(context.Background(), message); err != nil {
			log.Printf("failed to save message: %v", err)
		}

		h.mu.RLock()
		receiver, online := h.clients[receiverID]
		h.mu.RUnlock()

		response := gin.H{
			"sender_id":   userID.String(),
			"receiver_id": msg.ReceiverID,
			"content":     msg.Content,
		}

		if online {
			receiver.Conn.WriteJSON(response)
		} else {
	h.notificationService.Create(
		context.Background(),
		receiverID,
		domain.NotificationTypeMessage,
		"New message",
		msg.Content,
	)
}

		conn.WriteJSON(gin.H{
			"status":  "sent",
			"content": msg.Content,
			"to":      msg.ReceiverID,
			"online":  online,
		})
	}
}

func (h *ChatHandler) GetChatHistory(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	receiverID, err := uuid.Parse(c.Param("user_id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid user_id"})
		return
	}

	messages, err := h.messageRepo.FindByUsers(c.Request.Context(), userID, receiverID, 100)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get chat history"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"messages": messages,
		"total":    len(messages),
	})
}

func (h *ChatHandler) GetOnlineStatus(c *gin.Context) {
	userID, err := uuid.Parse(c.Param("user_id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid user_id"})
		return
	}

	// Проверяем Redis
	key := "online:" + userID.String()
	result, err := h.redisClient.Get(context.Background(), key).Result()
	online := err == nil && result == "1"

	c.JSON(http.StatusOK, gin.H{
		"user_id": userID,
		"online":  online,
	})
}