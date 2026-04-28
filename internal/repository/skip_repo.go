package repository

import (
	"context"
	"fmt"

	"github.com/Dorkhan1/fitness-app/internal/domain"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

type skipRepo struct {
	db *gorm.DB
}

func NewSkipRepository(db *gorm.DB) SkipRepository {
	return &skipRepo{db: db}
}

func (r *skipRepo) Create(ctx context.Context, skip *domain.Skip) error {
	if err := r.db.WithContext(ctx).Create(skip).Error; err != nil {
		return fmt.Errorf("skipRepo.Create: %w", err)
	}
	return nil
}

func (r *skipRepo) FindByUsers(ctx context.Context, senderID, receiverID uuid.UUID) (*domain.Skip, error) {
	var skip domain.Skip
	err := r.db.WithContext(ctx).
		Where("sender_id = ? AND receiver_id = ?", senderID, receiverID).
		First(&skip).Error
	if err != nil {
		return nil, fmt.Errorf("skipRepo.FindByUsers: %w", err)
	}
	return &skip, nil
}

func (r *skipRepo) FindAllBySender(ctx context.Context, senderID uuid.UUID) ([]uuid.UUID, error) {
	var skips []domain.Skip
	err := r.db.WithContext(ctx).
		Where("sender_id = ?", senderID).
		Find(&skips).Error
	if err != nil {
		return nil, fmt.Errorf("skipRepo.FindAllBySender: %w", err)
	}

	ids := make([]uuid.UUID, len(skips))
	for i, s := range skips {
		ids[i] = s.ReceiverID
	}
	return ids, nil
}