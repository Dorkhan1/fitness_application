package repository

import (
	"context"
	"fmt"
	"strings"

	"github.com/Dorkhan1/fitness-app/internal/domain"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

type profileRepo struct {
	db *gorm.DB
}

func NewProfileRepository(db *gorm.DB) ProfileRepository {
	return &profileRepo{db: db}
}

func (r *profileRepo) Create(ctx context.Context, profile *domain.Profile) error {
	if err := r.db.WithContext(ctx).Create(profile).Error; err != nil {
		return fmt.Errorf("profileRepo.Create: %w", err)
	}
	return nil
}

func (r *profileRepo) FindByUserID(ctx context.Context, userID uuid.UUID) (*domain.Profile, error) {
	var profile domain.Profile
	err := r.db.WithContext(ctx).
		Where("user_id = ?", userID).
		First(&profile).Error
	if err != nil {
		return nil, fmt.Errorf("profileRepo.FindByUserID: %w", err)
	}
	return &profile, nil
}

func (r *profileRepo) Update(ctx context.Context, profile *domain.Profile) error {
	if err := r.db.WithContext(ctx).Save(profile).Error; err != nil {
		return fmt.Errorf("profileRepo.Update: %w", err)
	}
	return nil
}

func (r *profileRepo) FindCandidates(ctx context.Context, userID uuid.UUID) ([]domain.Profile, error) {
	var profiles []domain.Profile
	err := r.db.WithContext(ctx).
		Where("user_id != ?", userID).
		Find(&profiles).Error
	if err != nil {
		return nil, fmt.Errorf("profileRepo.FindCandidates: %w", err)
	}
	return profiles, nil
}

func (r *profileRepo) UpdateAvatar(ctx context.Context, userID uuid.UUID, avatarURL string) error {
	if err := r.db.WithContext(ctx).
		Model(&domain.Profile{}).
		Where("user_id = ?", userID).
		Update("avatar_url", avatarURL).Error; err != nil {
		return fmt.Errorf("profileRepo.UpdateAvatar: %w", err)
	}
	return nil
}

func (r *profileRepo) SearchByName(ctx context.Context, name string, userID uuid.UUID) ([]domain.Profile, error) {
	var profiles []domain.Profile
	err := r.db.WithContext(ctx).
		Where("(LOWER(first_name) LIKE ? OR LOWER(last_name) LIKE ?) AND user_id != ?",
			"%"+strings.ToLower(name)+"%",
			"%"+strings.ToLower(name)+"%",
			userID).
		Find(&profiles).Error
	if err != nil {
		return nil, fmt.Errorf("profileRepo.SearchByName: %w", err)
	}
	return profiles, nil
}