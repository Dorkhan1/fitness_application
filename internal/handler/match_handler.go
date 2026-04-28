package handler

import (
	"errors"
	"net/http"

	"github.com/Dorkhan1/fitness-app/internal/domain"
	"github.com/Dorkhan1/fitness-app/internal/middleware"
	"github.com/Dorkhan1/fitness-app/internal/repository"
	"github.com/Dorkhan1/fitness-app/internal/service"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type MatchHandler struct {
	matchService service.MatchService
	skipRepo     repository.SkipRepository
}

func NewMatchHandler(matchService service.MatchService, skipRepo repository.SkipRepository) *MatchHandler {
	return &MatchHandler{
		matchService: matchService,
		skipRepo:     skipRepo,
	}
}

func (h *MatchHandler) Like(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	receiverID, err := uuid.Parse(c.Param("user_id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid user_id"})
		return
	}

	if userID == receiverID {
		c.JSON(http.StatusBadRequest, gin.H{"error": "cannot like yourself"})
		return
	}

	isMatch, err := h.matchService.Like(c.Request.Context(), userID, receiverID)
	if err != nil {
		if errors.Is(err, service.ErrAlreadyLiked) {
			c.JSON(http.StatusConflict, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to like user"})
		return
	}

	if isMatch {
		c.JSON(http.StatusOK, gin.H{
			"message":  "It's a Match! 🎉",
			"is_match": true,
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":  "Like sent",
		"is_match": false,
	})
}

func (h *MatchHandler) Skip(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	receiverID, err := uuid.Parse(c.Param("user_id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid user_id"})
		return
	}

	// Проверяем не скипали ли уже
	existing, err := h.skipRepo.FindByUsers(c.Request.Context(), userID, receiverID)
	if err == nil && existing != nil {
		c.JSON(http.StatusOK, gin.H{"message": "Already skipped"})
		return
	}

	// Сохраняем скип
	skip := &domain.Skip{
		SenderID:   userID,
		ReceiverID: receiverID,
	}
	if err := h.skipRepo.Create(c.Request.Context(), skip); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to skip user"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Skipped"})
}

func (h *MatchHandler) GetMatches(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	matches, err := h.matchService.GetMatches(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get matches"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"matches": matches,
		"total":   len(matches),
	})
}

func (h *MatchHandler) DeleteMatch(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	matchID, err := uuid.Parse(c.Param("match_id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid match_id"})
		return
	}

	if err := h.matchService.DeleteMatch(c.Request.Context(), matchID, userID); err != nil {
		if errors.Is(err, service.ErrMatchNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to delete match"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Match deleted"})
}