package repository

import (
	"context"

	"github.com/Dorkhan1/fitness-app/internal/domain"
	"github.com/google/uuid"
)

type UserRepository interface {
	Create(ctx context.Context, user *domain.User) error
	FindByID(ctx context.Context, id uuid.UUID) (*domain.User, error)
	FindByEmail(ctx context.Context, email string) (*domain.User, error)
	Update(ctx context.Context, user *domain.User) error
	Delete(ctx context.Context, id uuid.UUID) error
}

type ProfileRepository interface {
	Create(ctx context.Context, profile *domain.Profile) error
	FindByUserID(ctx context.Context, userID uuid.UUID) (*domain.Profile, error)
	Update(ctx context.Context, profile *domain.Profile) error
	FindCandidates(ctx context.Context, userID uuid.UUID) ([]domain.Profile, error)
}

type ActivityFilters struct {
	Sport string
	City  string
}

type ActivityRepository interface {
	Create(ctx context.Context, activity *domain.Activity) error
	FindByID(ctx context.Context, id uuid.UUID) (*domain.Activity, error)
	FindAll(ctx context.Context, filters ActivityFilters) ([]domain.Activity, error)
	FindByCreatorID(ctx context.Context, creatorID uuid.UUID) ([]domain.Activity, error)
	Update(ctx context.Context, activity *domain.Activity) error
	AddParticipant(ctx context.Context, activityID, userID uuid.UUID) error
}

type NotificationRepository interface {
	Create(ctx context.Context, notification *domain.Notification) error
	FindByUserID(ctx context.Context, userID uuid.UUID) ([]domain.Notification, error)
	MarkAsRead(ctx context.Context, id uuid.UUID) error
	MarkAllAsRead(ctx context.Context, userID uuid.UUID) error
}