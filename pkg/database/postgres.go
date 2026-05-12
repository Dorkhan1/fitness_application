package database

import (
	"fmt"
	"log"
	"time"

	"github.com/Dorkhan1/fitness-app/internal/config"
	"github.com/Dorkhan1/fitness-app/internal/domain"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func NewPostgresDB(cfg *config.DatabaseConfig) (*gorm.DB, error) {
	dsn := fmt.Sprintf(
		"host=%s port=%s user=%s password=%s dbname=%s sslmode=%s TimeZone=Asia/Almaty",
		cfg.Host, cfg.Port, cfg.User, cfg.Password, cfg.Name, cfg.SSLMode,
	)

	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		return nil, fmt.Errorf("failed to connect to database: %w", err)
	}

	// Connection pool настройки
	sqlDB, err := db.DB()
	if err != nil {
		return nil, fmt.Errorf("failed to get sql.DB: %w", err)
	}

	sqlDB.SetMaxOpenConns(25)                 // максимум открытых соединений
	sqlDB.SetMaxIdleConns(10)                 // максимум простаивающих соединений
	sqlDB.SetConnMaxLifetime(5 * time.Minute) // время жизни соединения
	sqlDB.SetConnMaxIdleTime(2 * time.Minute) // время простоя соединения

	log.Println("Database connected successfully")
	return db, nil
}

func AutoMigrate(db *gorm.DB) error {
	err := db.AutoMigrate(
		&domain.User{},
		&domain.Profile{},
		&domain.Activity{},
		&domain.Match{},
		&domain.Message{},
		&domain.Notification{},
		&domain.Like{},
		&domain.Skip{},
		&domain.RefreshToken{},
	)
	if err != nil {
		return fmt.Errorf("migration failed: %w", err)
	}

	// Индексы для ускорения запросов
	indexes := []string{
		"CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id)",
		"CREATE INDEX IF NOT EXISTS idx_profiles_city ON profiles(city)",
		"CREATE INDEX IF NOT EXISTS idx_likes_sender_id ON likes(sender_id)",
		"CREATE INDEX IF NOT EXISTS idx_likes_receiver_id ON likes(receiver_id)",
		"CREATE INDEX IF NOT EXISTS idx_matches_sender_id ON matches(sender_id)",
		"CREATE INDEX IF NOT EXISTS idx_matches_receiver_id ON matches(receiver_id)",
		"CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON messages(sender_id)",
		"CREATE INDEX IF NOT EXISTS idx_messages_receiver_id ON messages(receiver_id)",
		"CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id)",
		"CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read)",
		"CREATE INDEX IF NOT EXISTS idx_activities_city ON activities(city)",
		"CREATE INDEX IF NOT EXISTS idx_activities_status ON activities(status)",
		"CREATE INDEX IF NOT EXISTS idx_skips_sender_id ON skips(sender_id)",
	}

	for _, idx := range indexes {
		if err := db.Exec(idx).Error; err != nil {
			log.Printf("index creation warning: %v", err)
		}
	}

	log.Println("Database migrated successfully")
	return nil
}
