package handler

import (
	"log"
	"net/http"
	"sync"
	"context"

	"github.com/Dorkhan1/fitness-app/internal/middleware"
	"github.com/Dorkhan1/fitness-app/internal/service"
	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
	"github.com/gorilla/websocket"
	"github.com/Dorkhan1/fitness-app/internal/domain"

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
}

func NewChatHandler(jwtSecret string, notificationService service.NotificationService) *ChatHandler {
	return &ChatHandler{
		clients:             make(map[uuid.UUID]*Client),
		jwtSecret:           jwtSecret,
		notificationService: notificationService,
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
	h.mu.Unlock()

	log.Printf("✅ User %s connected to chat", userID)

	defer func() {
		h.mu.Lock()
		delete(h.clients, userID)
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
