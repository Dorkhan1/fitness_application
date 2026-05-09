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

	gender := c.Query("gender")
	sport := c.Query("sport")
	minAge := c.Query("min_age")
	maxAge := c.Query("max_age")
	page := c.Query("page")
	limit := c.Query("limit")

	filters := service.SuggestionFilters{
		Gender: gender,
		Sport:  sport,
		Page:   1,
		Limit:  20,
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
	if page != "" {
		if p, err := strconv.Atoi(page); err == nil {
			filters.Page = p
		}
	}
	if limit != "" {
		if l, err := strconv.Atoi(limit); err == nil {
			filters.Limit = l
		}
	}

	suggestions, total, err := h.matchingService.GetSuggestions(c.Request.Context(), userID, filters)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get suggestions"})
		return
	}

	totalPages := (total + filters.Limit - 1) / filters.Limit

	c.JSON(http.StatusOK, gin.H{
		"suggestions": suggestions,
		"total":       total,
		"page":        filters.Page,
		"limit":       filters.Limit,
		"total_pages": totalPages,
	})
}