package service

import (
	"context"
	"errors"
	"fmt"

	"github.com/Dorkhan1/fitness-app/internal/domain"
	"github.com/Dorkhan1/fitness-app/internal/repository"
	"github.com/google/uuid"
	"github.com/redis/go-redis/v9"
)

var (
	ErrAlreadyLiked  = errors.New("already liked this user")
	ErrMatchNotFound = errors.New("match not found")
)

type MatchService interface {
	Like(ctx context.Context, senderID, receiverID uuid.UUID) (bool, error)
	Skip(ctx context.Context, senderID, receiverID uuid.UUID) error
	GetMatches(ctx context.Context, userID uuid.UUID) ([]domain.Match, error)
	DeleteMatch(ctx context.Context, matchID, userID uuid.UUID) error
}

type matchService struct {
	likeRepo            repository.LikeRepository
	matchRepo           repository.MatchRepository
	notificationService NotificationService
	redisClient         *redis.Client
}

func NewMatchService(
	likeRepo repository.LikeRepository,
	matchRepo repository.MatchRepository,
	notificationService NotificationService,
	redisClient *redis.Client,
) MatchService {
	return &matchService{
		likeRepo:            likeRepo,
		matchRepo:           matchRepo,
		notificationService: notificationService,
		redisClient:         redisClient,
	}
}

// Like — лайкает пользователя, если взаимный лайк — создаёт матч
// Возвращает true если создался матч
func (s *matchService) Like(ctx context.Context, senderID, receiverID uuid.UUID) (bool, error) {
	// Проверяем не лайкали ли уже
	existing, err := s.likeRepo.FindByUsers(ctx, senderID, receiverID)
	if err == nil && existing != nil {
		return false, ErrAlreadyLiked
	}

	// Сохраняем лайк
	like := &domain.Like{
		SenderID:   senderID,
		ReceiverID: receiverID,
	}
	if err := s.likeRepo.Create(ctx, like); err != nil {
		return false, err
	}

	s.invalidateSuggestionsCache(ctx, senderID)

	// Проверяем взаимный лайк
	mutualLike, err := s.likeRepo.FindByUsers(ctx, receiverID, senderID)
	if err != nil || mutualLike == nil {
		// Нет взаимного лайка — просто сохранили лайк
		return false, nil
	}

	// Взаимный лайк — создаём матч
	match := &domain.Match{
		SenderID:   senderID,
		ReceiverID: receiverID,
		Status:     domain.MatchStatusAccepted,
	}
	if err := s.matchRepo.Create(ctx, match); err != nil {
		return false, err
	}

	s.invalidateSuggestionsCache(ctx, senderID)
	s.invalidateSuggestionsCache(ctx, receiverID)

	// Уведомления обоим
	s.notificationService.Create(ctx, senderID, domain.NotificationTypeMatch, "It's a Match! 🎉", "You have a new workout partner!")
	s.notificationService.Create(ctx, receiverID, domain.NotificationTypeMatch, "It's a Match! 🎉", "You have a new workout partner!")

	return true, nil
}

// Skip — скипает пользователя (просто ничего не сохраняем, можно добавить таблицу skips позже)
func (s *matchService) Skip(ctx context.Context, senderID, receiverID uuid.UUID) error {
	return nil
}

// GetMatches — возвращает все активные матчи пользователя
func (s *matchService) GetMatches(ctx context.Context, userID uuid.UUID) ([]domain.Match, error) {
	return s.matchRepo.FindByUserID(ctx, userID)
}

// DeleteMatch — удаляет матч
func (s *matchService) DeleteMatch(ctx context.Context, matchID, userID uuid.UUID) error {
	match, err := s.matchRepo.FindByID(ctx, matchID)
	if err != nil {
		return ErrMatchNotFound
	}

	// Проверяем что юзер участник матча
	if match.SenderID != userID && match.ReceiverID != userID {
		return errors.New("you are not a participant of this match")
	}

	return s.matchRepo.Delete(ctx, matchID)
}

func (s *matchService) invalidateSuggestionsCache(ctx context.Context, userID uuid.UUID) {
	pattern := fmt.Sprintf("suggestions:%s:*", userID.String())
	keys, err := s.redisClient.Keys(ctx, pattern).Result()
	if err != nil || len(keys) == 0 {
		return
	}
	s.redisClient.Del(ctx, keys...)
}
