package repository

import (
	"context"
	"fmt"

	"github.com/Dorkhan1/fitness-app/internal/domain"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

type likeRepo struct {
	db *gorm.DB
}

func NewLikeRepository(db *gorm.DB) LikeRepository {
	return &likeRepo{db: db}
}

func (r *likeRepo) Create(ctx context.Context, like *domain.Like) error {
	if err := r.db.WithContext(ctx).Create(like).Error; err != nil {
		return fmt.Errorf("likeRepo.Create: %w", err)
	}
	return nil
}

func (r *likeRepo) FindByUsers(ctx context.Context, senderID, receiverID uuid.UUID) (*domain.Like, error) {
	var like domain.Like
	err := r.db.WithContext(ctx).
		Where("sender_id = ? AND receiver_id = ?", senderID, receiverID).
		First(&like).Error
	if err != nil {
		return nil, fmt.Errorf("likeRepo.FindByUsers: %w", err)
	}
	return &like, nil
}

func (r *likeRepo) Delete(ctx context.Context, senderID, receiverID uuid.UUID) error {
	if err := r.db.WithContext(ctx).
		Where("sender_id = ? AND receiver_id = ?", senderID, receiverID).
		Delete(&domain.Like{}).Error; err != nil {
		return fmt.Errorf("likeRepo.Delete: %w", err)
	}
	return nil
}