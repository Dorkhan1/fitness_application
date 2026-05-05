package repository

import (
	"context"
	"fmt"

	"github.com/Dorkhan1/fitness-app/internal/domain"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

type activityRepo struct {
	db *gorm.DB
}

func NewActivityRepository(db *gorm.DB) ActivityRepository {
	return &activityRepo{db: db}
}

func (r *activityRepo) Create(ctx context.Context, activity *domain.Activity) error {
	if err := r.db.WithContext(ctx).Create(activity).Error; err != nil {
		return fmt.Errorf("activityRepo.Create: %w", err)
	}
	return nil
}

func (r *activityRepo) FindByID(ctx context.Context, id uuid.UUID) (*domain.Activity, error) {
	var activity domain.Activity
	err := r.db.WithContext(ctx).
		Preload("Creator").
		Preload("Participants").
		First(&activity, "id = ?", id).Error
	if err != nil {
		return nil, fmt.Errorf("activityRepo.FindByID: %w", err)
	}
	return &activity, nil
}

func (r *activityRepo) FindAll(ctx context.Context, filters ActivityFilters) ([]domain.Activity, error) {
	var activities []domain.Activity
	query := r.db.WithContext(ctx).
		Preload("Creator").
		Where("status = ?", domain.ActivityStatusOpen)

	if filters.Sport != "" {
		query = query.Where("sport = ?", filters.Sport)
	}
	if filters.City != "" {
		query = query.Where("city = ?", filters.City)
	}

	if err := query.Find(&activities).Error; err != nil {
		return nil, fmt.Errorf("activityRepo.FindAll: %w", err)
	}
	return activities, nil
}

func (r *activityRepo) FindByCreatorID(ctx context.Context, creatorID uuid.UUID) ([]domain.Activity, error) {
	var activities []domain.Activity
	err := r.db.WithContext(ctx).
		Where("creator_id = ?", creatorID).
		Find(&activities).Error
	if err != nil {
		return nil, fmt.Errorf("activityRepo.FindByCreatorID: %w", err)
	}
	return activities, nil
}

func (r *activityRepo) Update(ctx context.Context, activity *domain.Activity) error {
	if err := r.db.WithContext(ctx).Save(activity).Error; err != nil {
		return fmt.Errorf("activityRepo.Update: %w", err)
	}
	return nil
}

func (r *activityRepo) AddParticipant(ctx context.Context, activityID, userID uuid.UUID) error {
	activity, err := r.FindByID(ctx, activityID)
	if err != nil {
		return err
	}

	user := domain.User{}
	user.ID = userID

	if err := r.db.WithContext(ctx).Model(activity).Association("Participants").Append(&user); err != nil {
		return fmt.Errorf("activityRepo.AddParticipant: %w", err)
	}
	return nil
}

func (r *activityRepo) FindJoinedByUserID(ctx context.Context, userID uuid.UUID) ([]domain.Activity, error) {
	var activities []domain.Activity
	err := r.db.WithContext(ctx).
		Preload("Creator").
		Preload("Participants").
		Joins("JOIN activity_participants ON activity_participants.activity_id = activities.id").
		Where("activity_participants.user_id = ? AND activities.creator_id != ?", userID, userID).
		Find(&activities).Error
	if err != nil {
		return nil, fmt.Errorf("activityRepo.FindJoinedByUserID: %w", err)
	}
	return activities, nil
}

func (r *activityRepo) Leave(ctx context.Context, activityID, userID uuid.UUID) error {
	result := r.db.WithContext(ctx).
		Exec("DELETE FROM activity_participants WHERE activity_id = ? AND user_id = ?", activityID, userID)
	if result.Error != nil {
		return fmt.Errorf("activityRepo.Leave: %w", result.Error)
	}
	if result.RowsAffected == 0 {
		return fmt.Errorf("activityRepo.Leave: not a participant")
	}
	return nil
}