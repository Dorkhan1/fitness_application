package cache

import (
	"context"
	"fmt"
	"strings"

	"github.com/redis/go-redis/v9"
)

func NewRedisClient(addr string) (*redis.Client, error) {
	var client *redis.Client

	// Если передан полный URL — используем ParseURL
	if strings.HasPrefix(addr, "redis://") || strings.HasPrefix(addr, "rediss://") {
		opt, err := redis.ParseURL(addr)
		if err != nil {
			return nil, fmt.Errorf("redis parse url error: %w", err)
		}
		client = redis.NewClient(opt)
	} else {
		// Обычный host:port
		client = redis.NewClient(&redis.Options{
			Addr: addr,
		})
	}

	if err := client.Ping(context.Background()).Err(); err != nil {
		return nil, fmt.Errorf("redis connection error: %w", err)
	}

	return client, nil
}