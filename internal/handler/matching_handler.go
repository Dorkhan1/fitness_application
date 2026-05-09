package handler

import (
	"net/http"
	"strconv"

	"github.com/Dorkhan1/fitness-app/internal/middleware"
	"github.com/Dorkhan1/fitness-app/internal/service"
	"github.com/gin-gonic/gin"
)

type MatchingHandler struct {
	matchingService service.MatchingService
}

func NewMatchingHandler(matchingService service.MatchingService) *MatchingHandler {
	return &MatchingHandler{matchingService: matchingService}
}

func (h *MatchingHandler) GetSuggestions(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	// Читаем фильтры из query params
	gender := c.Query("gender")   // male | female | other
	minAge := c.Query("min_age")  // например 18
	maxAge := c.Query("max_age")  // например 30
	sport := c.Query("sport")     // например tennis

	filters := service.SuggestionFilters{
		Gender: gender,
		Sport:  sport,
	}

	if minAge != "" {
		if age, err := strconv.Atoi(minAge); err == nil {
			filters.MinAge = age
		}
	}
	if maxAge != "" {
		if age, err := strconv.Atoi(maxAge); err == nil {
			filters.MaxAge = age
		}
	}

	suggestions, err := h.matchingService.GetSuggestions(c.Request.Context(), userID, filters)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get suggestions"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"suggestions": suggestions,
		"total":       len(suggestions),
	})
}