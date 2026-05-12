package service

import (
	"context"

	"github.com/Dorkhan1/fitness-app/internal/domain"
	"github.com/Dorkhan1/fitness-app/internal/repository"
	"github.com/google/uuid"
)

type ChatService interface {
	GetHistory(ctx context.Context, userID1, userID2 uuid.UUID, page, limit int) ([]domain.Message, int, error)
	SaveMessage(ctx context.Context, senderID, receiverID uuid.UUID, content string) (*domain.Message, error)
}

type chatService struct {
	messageRepo repository.MessageRepository
}

func NewChatService(messageRepo repository.MessageRepository) ChatService {
	return &chatService{messageRepo: messageRepo}
}

func (s *chatService) GetHistory(ctx context.Context, userID1, userID2 uuid.UUID, page, limit int) ([]domain.Message, int, error) {
	if limit <= 0 {
		limit = 20
	}
	if page <= 0 {
		page = 1
	}
	return s.messageRepo.FindByUsers(ctx, userID1, userID2, page, limit)
}

func (s *chatService) SaveMessage(ctx context.Context, senderID, receiverID uuid.UUID, content string) (*domain.Message, error) {
	message := &domain.Message{
		SenderID:   senderID,
		ReceiverID: receiverID,
		Content:    content,
		IsRead:     false,
	}
	if err := s.messageRepo.Create(ctx, message); err != nil {
		return nil, err
	}
	return message, nil
}