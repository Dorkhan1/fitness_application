package service

import (
	"context"

	"github.com/Dorkhan1/fitness-app/internal/domain"
	"github.com/Dorkhan1/fitness-app/internal/repository"
	"github.com/google/uuid"
)

type NotificationService interface {
	Create(ctx context.Context, userID uuid.UUID, notifType domain.NotificationType, title, body string) error
	GetByUserID(ctx context.Context, userID uuid.UUID, page, limit int) ([]domain.Notification, int, error)
	MarkAsRead(ctx context.Context, id uuid.UUID) error
	MarkAllAsRead(ctx context.Context, userID uuid.UUID) error
}

type notificationService struct {
	notificationRepo repository.NotificationRepository
}

func NewNotificationService(notificationRepo repository.NotificationRepository) NotificationService {
	return &notificationService{notificationRepo: notificationRepo}
}

func (s *notificationService) Create(ctx context.Context, userID uuid.UUID, notifType domain.NotificationType, title, body string) error {
	notification := &domain.Notification{
		UserID: userID,
		Type:   notifType,
		Title:  title,
		Body:   body,
	}
	return s.notificationRepo.Create(ctx, notification)
}

func (s *notificationService) GetByUserID(ctx context.Context, userID uuid.UUID, page, limit int) ([]domain.Notification, int, error) {
	return s.notificationRepo.FindByUserID(ctx, userID, page, limit)
}

func (s *notificationService) MarkAsRead(ctx context.Context, id uuid.UUID) error {
	return s.notificationRepo.MarkAsRead(ctx, id)
}

func (s *notificationService) MarkAllAsRead(ctx context.Context, userID uuid.UUID) error {
	return s.notificationRepo.MarkAllAsRead(ctx, userID)
}