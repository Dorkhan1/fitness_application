package middleware

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/redis/go-redis/v9"
)

type RateLimiter struct {
	client *redis.Client
	limit  int
	window time.Duration
}

func NewRateLimiter(client *redis.Client, limit int, window time.Duration) *RateLimiter {
	return &RateLimiter{
		client: client,
		limit:  limit,
		window: window,
	}
}

func (rl *RateLimiter) isAllowed(ctx context.Context, userID uuid.UUID, prefix string) bool {
	key := fmt.Sprintf("rate_limit:%s:%s", prefix, userID.String())

	count, err := rl.client.Incr(ctx, key).Result()
	if err != nil {
		log.Printf("Redis error: %v", err)
		return true
	}

	if count == 1 {
		rl.client.Expire(ctx, key, rl.window)
	}

	log.Printf("Rate limit check: user=%s count=%d limit=%d", userID, count, rl.limit)
	return count <= int64(rl.limit)
}

func (rl *RateLimiter) Middleware(prefix string) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, ok := GetUserID(c)
		if !ok {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
			c.Abort()
			return
		}

		if !rl.isAllowed(c.Request.Context(), userID, prefix) {
			c.JSON(http.StatusTooManyRequests, gin.H{
				"error":       "too many requests",
				"message":     "Rate limit exceeded. Please try again later.",
				"retry_after": rl.window.String(),
			})
			c.Abort()
			return
		}

		c.Next()
	}
}