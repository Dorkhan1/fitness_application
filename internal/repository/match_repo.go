package repository

import (
	"context"
	"fmt"

	"github.com/Dorkhan1/fitness-app/internal/domain"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

type matchRepo struct {
	db *gorm.DB
}

func NewMatchRepository(db *gorm.DB) MatchRepository {
	return &matchRepo{db: db}
}

func (r *matchRepo) Create(ctx context.Context, match *domain.Match) error {
	if err := r.db.WithContext(ctx).Create(match).Error; err != nil {
		return fmt.Errorf("matchRepo.Create: %w", err)
	}
	return nil
}

func (r *matchRepo) FindByID(ctx context.Context, id uuid.UUID) (*domain.Match, error) {
	var match domain.Match
	err := r.db.WithContext(ctx).
		Preload("Sender").
		Preload("Receiver").
		First(&match, "id = ?", id).Error
	if err != nil {
		return nil, fmt.Errorf("matchRepo.FindByID: %w", err)
	}
	return &match, nil
}

func (r *matchRepo) FindByUsers(ctx context.Context, userID1, userID2 uuid.UUID) (*domain.Match, error) {
	var match domain.Match
	err := r.db.WithContext(ctx).
		Where("(sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)",
			userID1, userID2, userID2, userID1).
		First(&match).Error
	if err != nil {
		return nil, fmt.Errorf("matchRepo.FindByUsers: %w", err)
	}
	return &match, nil
}

func (r *matchRepo) FindByUserID(ctx context.Context, userID uuid.UUID) ([]domain.Match, error) {
	var matches []domain.Match
	err := r.db.WithContext(ctx).
		Preload("Sender").
		Preload("Receiver").
		Where("sender_id = ? OR receiver_id = ?", userID, userID).
		Where("status = ?", domain.MatchStatusAccepted).
		Find(&matches).Error
	if err != nil {
		return nil, fmt.Errorf("matchRepo.FindByUserID: %w", err)
	}
	return matches, nil
}

func (r *matchRepo) Delete(ctx context.Context, id uuid.UUID) error {
	if err := r.db.WithContext(ctx).
		Delete(&domain.Match{}, "id = ?", id).Error; err != nil {
		return fmt.Errorf("matchRepo.Delete: %w", err)
	}
	return nil
}