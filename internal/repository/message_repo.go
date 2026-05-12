package repository

import (
	"context"
	"fmt"

	"github.com/Dorkhan1/fitness-app/internal/domain"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

type messageRepo struct {
	db *gorm.DB
}

func NewMessageRepository(db *gorm.DB) MessageRepository {
	return &messageRepo{db: db}
}

func (r *messageRepo) Create(ctx context.Context, message *domain.Message) error {
	if err := r.db.WithContext(ctx).Create(message).Error; err != nil {
		return fmt.Errorf("messageRepo.Create: %w", err)
	}
	return nil
}

func (r *messageRepo) FindByUsers(ctx context.Context, userID1, userID2 uuid.UUID, page, limit int) ([]domain.Message, int, error) {
	var messages []domain.Message
	var total int64

	query := r.db.WithContext(ctx).
		Model(&domain.Message{}).
		Where("(sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)",
			userID1, userID2, userID2, userID1)

	query.Count(&total)

	if limit <= 0 {
		limit = 20
	}
	if page <= 0 {
		page = 1
	}
	offset := (page - 1) * limit

	err := query.
		Order("created_at ASC").
		Offset(offset).
		Limit(limit).
		Find(&messages).Error
	if err != nil {
		return nil, 0, fmt.Errorf("messageRepo.FindByUsers: %w", err)
	}

	return messages, int(total), nil
}