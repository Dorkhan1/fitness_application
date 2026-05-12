package service

import (
	"context"
	"errors"

	"github.com/Dorkhan1/fitness-app/internal/domain"
	"github.com/Dorkhan1/fitness-app/internal/repository"
	"github.com/google/uuid"
	"time"
)

var (
	ErrActivityNotFound = errors.New("activity not found")
	ErrActivityFull     = errors.New("activity is full")
	ErrNotCreator       = errors.New("you are not the creator of this activity")
)

type CreateActivityInput struct {
	Sport       string
	Title       string
	Description string
	City        string
	Location    string
	ScheduledAt time.Time
	MaxPlayers  int
}

type ActivityService interface {
	Create(ctx context.Context, creatorID uuid.UUID, input CreateActivityInput) (*domain.Activity, error)
	GetByID(ctx context.Context, id uuid.UUID) (*domain.Activity, error)
	GetAll(ctx context.Context, sport, city string, page, limit int) ([]domain.Activity, int, error)
	GetMyActivities(ctx context.Context, creatorID uuid.UUID, page, limit int) ([]domain.Activity, int, error)
	Join(ctx context.Context, activityID, userID uuid.UUID) error
	GetJoinedActivities(ctx context.Context, userID uuid.UUID, page, limit int) ([]domain.Activity, int, error)
	LeaveActivity(ctx context.Context, activityID, userID uuid.UUID) error
}

type activityService struct {
	activityRepo repository.ActivityRepository
	notificationService NotificationService
}

func NewActivityService(activityRepo repository.ActivityRepository, notificationService NotificationService) ActivityService {
	return &activityService{
		activityRepo:        activityRepo,
		notificationService: notificationService,
	}
}

func (s *activityService) Create(ctx context.Context, creatorID uuid.UUID, input CreateActivityInput) (*domain.Activity, error) {
	maxPlayers := input.MaxPlayers
	if maxPlayers <= 0 {
		maxPlayers = 2
	}

	activity := &domain.Activity{
		CreatorID:   creatorID,
		Sport:       input.Sport,
		Title:       input.Title,
		Description: input.Description,
		City:        input.City,
		Location:    input.Location,
		ScheduledAt: input.ScheduledAt,
		MaxPlayers:  maxPlayers,
		Status:      domain.ActivityStatusOpen,
	}

	if err := s.activityRepo.Create(ctx, activity); err != nil {
		return nil, err
	}

	return activity, nil
}

func (s *activityService) GetByID(ctx context.Context, id uuid.UUID) (*domain.Activity, error) {
	activity, err := s.activityRepo.FindByID(ctx, id)
	if err != nil {
		return nil, ErrActivityNotFound
	}
	return activity, nil
}

func (s *activityService) GetAll(ctx context.Context, sport, city string, page, limit int) ([]domain.Activity, int, error) {
	return s.activityRepo.FindAll(ctx, repository.ActivityFilters{
		Sport: sport,
		City:  city,
		Page: page,
		Limit: limit,
	})
}

func (s *activityService) GetMyActivities(ctx context.Context, creatorID uuid.UUID, page, limit int) ([]domain.Activity, int, error) {
	return s.activityRepo.FindByCreatorID(ctx, creatorID, page, limit)
}

func (s *activityService) Join(ctx context.Context, activityID, userID uuid.UUID) error {
	activity, err := s.activityRepo.FindByID(ctx, activityID)
	if err != nil {
		return ErrActivityNotFound
	}

	if activity.Status != domain.ActivityStatusOpen {
		return ErrActivityFull
	}

	if len(activity.Participants) >= activity.MaxPlayers {
		activity.Status = domain.ActivityStatusFull
		s.activityRepo.Update(ctx, activity)
		return ErrActivityFull
	}

	if err := s.activityRepo.AddParticipant(ctx, activityID, userID); err != nil {
		return err
	}

	s.notificationService.Create(
		ctx,
		activity.CreatorID,
		domain.NotificationTypeActivity,
		"New participant joined!",
		"Someone joined your activity: "+activity.Title,
	)

	return nil
}

func (s *activityService) GetJoinedActivities(ctx context.Context, userID uuid.UUID, page, limit int) ([]domain.Activity, int, error) {
	return s.activityRepo.FindJoinedByUserID(ctx, userID, page, limit)
}

func (s *activityService) LeaveActivity(ctx context.Context, activityID, userID uuid.UUID) error {
	activity, err := s.activityRepo.FindByID(ctx, activityID)
	if err != nil {
		return errors.New("activity not found")
	}

	if activity.CreatorID == userID {
		return errors.New("creator cannot leave their own activity")
	}

	return s.activityRepo.Leave(ctx, activityID, userID)
}