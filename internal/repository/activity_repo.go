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

func (r *activityRepo) FindAll(ctx context.Context, filters ActivityFilters) ([]domain.Activity, int, error) {
	var activities []domain.Activity
	var total int64

	query := r.db.WithContext(ctx).
		Model(&domain.Activity{}).
		Where("status = ?", domain.ActivityStatusOpen)

	if filters.Sport != "" {
		query = query.Where("sport = ?", filters.Sport)
	}
	if filters.City != "" {
		query = query.Where("city = ?", filters.City)
	}

	// Считаем total
	query.Count(&total)

	// Применяем пагинацию
	if filters.Limit <= 0 {
		filters.Limit = 10
	}
	if filters.Page <= 0 {
		filters.Page = 1
	}
	offset := (filters.Page - 1) * filters.Limit

	if err := query.Preload("Creator").
		Offset(offset).
		Limit(filters.Limit).
		Find(&activities).Error; err != nil {
		return nil, 0, fmt.Errorf("activityRepo.FindAll: %w", err)
	}

	return activities, int(total), nil
}

func (r *activityRepo) FindByCreatorID(ctx context.Context, creatorID uuid.UUID, page, limit int) ([]domain.Activity, int, error) {
	var activities []domain.Activity
	var total int64

	query := r.db.WithContext(ctx).
		Model(&domain.Activity{}).
		Where("creator_id = ?", creatorID)

	query.Count(&total)

	if limit <= 0 {
		limit = 10
	}
	if page <= 0 {
		page = 1
	}
	offset := (page - 1) * limit

	err := query.
		Preload("Creator").
		Offset(offset).
		Limit(limit).
		Find(&activities).Error
	if err != nil {
		return nil, 0, fmt.Errorf("activityRepo.FindByCreatorID: %w", err)
	}

	return activities, int(total), nil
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

func (r *activityRepo) FindJoinedByUserID(ctx context.Context, userID uuid.UUID, page, limit int) ([]domain.Activity, int, error) {
	var activities []domain.Activity
	var total int64

	query := r.db.WithContext(ctx).
		Model(&domain.Activity{}).
		Joins("JOIN activity_participants ON activity_participants.activity_id = activities.id").
		Where("activity_participants.user_id = ? AND activities.creator_id != ?", userID, userID)

	query.Count(&total)

	if limit <= 0 {
		limit = 10
	}
	if page <= 0 {
		page = 1
	}
	offset := (page - 1) * limit

	err := query.
		Preload("Creator").
		Preload("Participants").
		Offset(offset).
		Limit(limit).
		Find(&activities).Error
	if err != nil {
		return nil, 0, fmt.Errorf("activityRepo.FindJoinedByUserID: %w", err)
	}

	return activities, int(total), nil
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