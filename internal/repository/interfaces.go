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
	UpdateAvatar(ctx context.Context, userID uuid.UUID, avatarURL string) error
	SearchByName(ctx context.Context, name string, userID uuid.UUID) ([]domain.Profile, error)
}

type ActivityFilters struct {
	Sport string
	City  string
	Page  int
	Limit int
}

type ActivityRepository interface {
	Create(ctx context.Context, activity *domain.Activity) error
	FindByID(ctx context.Context, id uuid.UUID) (*domain.Activity, error)
	FindAll(ctx context.Context, filters ActivityFilters) ([]domain.Activity, int, error)
	FindByCreatorID(ctx context.Context, creatorID uuid.UUID, page, limit int) ([]domain.Activity, int, error)
	Update(ctx context.Context, activity *domain.Activity) error
	AddParticipant(ctx context.Context, activityID, userID uuid.UUID) error
	FindJoinedByUserID(ctx context.Context, userID uuid.UUID, page, limit int) ([]domain.Activity, int, error)
	Leave(ctx context.Context, activityID, userID uuid.UUID) error
}

type NotificationRepository interface {
	Create(ctx context.Context, notification *domain.Notification) error
	FindByUserID(ctx context.Context, userID uuid.UUID, page, limit int) ([]domain.Notification, int, error)
	MarkAsRead(ctx context.Context, id uuid.UUID) error
	MarkAllAsRead(ctx context.Context, userID uuid.UUID) error
}

type LikeRepository interface {
	Create(ctx context.Context, like *domain.Like) error
	FindByUsers(ctx context.Context, senderID, receiverID uuid.UUID) (*domain.Like, error)
	Delete(ctx context.Context, senderID, receiverID uuid.UUID) error
}

type MatchRepository interface {
	Create(ctx context.Context, match *domain.Match) error
	FindByID(ctx context.Context, id uuid.UUID) (*domain.Match, error)
	FindByUsers(ctx context.Context, userID1, userID2 uuid.UUID) (*domain.Match, error)
	FindByUserID(ctx context.Context, userID uuid.UUID) ([]domain.Match, error)
	Delete(ctx context.Context, id uuid.UUID) error
}

type MessageRepository interface {
	Create(ctx context.Context, message *domain.Message) error
	FindByUsers(ctx context.Context, userID1, userID2 uuid.UUID, page, limit int) ([]domain.Message, int, error)
}

type SkipRepository interface {
	Create(ctx context.Context, skip *domain.Skip) error
	FindByUsers(ctx context.Context, senderID, receiverID uuid.UUID) (*domain.Skip, error)
	FindAllBySender(ctx context.Context, senderID uuid.UUID) ([]uuid.UUID, error)
}

type RefreshTokenRepository interface {
	Create(ctx context.Context, token *domain.RefreshToken) error
	FindByToken(ctx context.Context, token string) (*domain.RefreshToken, error)
	DeleteByToken(ctx context.Context, token string) error
	DeleteByUserID(ctx context.Context, userID uuid.UUID) error
}
