package handler

import (
	"errors"
	"net/http"

	"github.com/Dorkhan1/fitness-app/internal/domain"
	"github.com/Dorkhan1/fitness-app/internal/middleware"
	"github.com/Dorkhan1/fitness-app/internal/service"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type ProfileHandler struct {
	profileService service.ProfileService
	cloudinaryService service.CloudinaryService
}

func NewProfileHandler(profileService service.ProfileService, cloudinaryService service.CloudinaryService) *ProfileHandler {
	return &ProfileHandler{
		profileService: profileService,
		cloudinaryService: cloudinaryService,
	}
}

type createProfileRequest struct {
	FirstName    string              `json:"first_name" binding:"required"`
	LastName     string              `json:"last_name" binding:"required"`
	Age          int                 `json:"age" binding:"required,min=10,max=100"`
	Gender       domain.Gender       `json:"gender" binding:"required"`
	City         string              `json:"city" binding:"required"`
	Bio          string              `json:"bio"`
	AvatarURL    string              `json:"avatar_url"`
	FitnessLevel domain.FitnessLevel `json:"fitness_level" binding:"required"`
	Sports       string              `json:"sports" binding:"required"`
	Availability string              `json:"availability"`
	Weight       float64             `json:"weight"`
	Height       float64             `json:"height"`
	Goal         string              `json:"goal"`
}

type updateProfileRequest struct {
	FirstName    *string              `json:"first_name"`
	LastName     *string              `json:"last_name"`
	Age          *int                 `json:"age"`
	Gender       *domain.Gender       `json:"gender"`
	City         *string              `json:"city"`
	Bio          *string              `json:"bio"`
	AvatarURL    *string              `json:"avatar_url"`
	FitnessLevel *domain.FitnessLevel `json:"fitness_level"`
	Sports       *string              `json:"sports"`
	Availability *string              `json:"availability"`
	Weight       *float64             `json:"weight"`
	Height       *float64             `json:"height"`
	Goal         *string              `json:"goal"`
}

func (h *ProfileHandler) CreateProfile(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	var req createProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := validateProfileRequest(req); err != nil {
    c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
    return
}

	profile, err := h.profileService.CreateProfile(c.Request.Context(), userID, service.CreateProfileInput{
		FirstName:    req.FirstName,
		LastName:     req.LastName,
		Age:          req.Age,
		Gender:       req.Gender,
		City:         req.City,
		Bio:          req.Bio,
		AvatarURL:    req.AvatarURL,
		FitnessLevel: req.FitnessLevel,
		Sports:       req.Sports,
		Availability: req.Availability,
		Weight:       req.Weight,
		Height:       req.Height,
		Goal:         req.Goal,
	})
	if err != nil {
		if errors.Is(err, service.ErrProfileAlreadyExists) {
			c.JSON(http.StatusConflict, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create profile"})
		return
	}

	c.JSON(http.StatusCreated, profile)
}

func (h *ProfileHandler) GetMyProfile(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	profile, err := h.profileService.GetProfile(c.Request.Context(), userID)
	if err != nil {
		if errors.Is(err, service.ErrProfileNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get profile"})
		return
	}

	c.JSON(http.StatusOK, profile)
}

func (h *ProfileHandler) UpdateProfile(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	var req updateProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := validateUpdateProfileRequest(req); err != nil {
    c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
    return
}

	profile, err := h.profileService.UpdateProfile(c.Request.Context(), userID, service.UpdateProfileInput{
		FirstName:    req.FirstName,
		LastName:     req.LastName,
		Age:          req.Age,
		Gender:       req.Gender,
		City:         req.City,
		Bio:          req.Bio,
		AvatarURL:    req.AvatarURL,
		FitnessLevel: req.FitnessLevel,
		Sports:       req.Sports,
		Availability: req.Availability,
		Weight:       req.Weight,
		Height:       req.Height,
		Goal:         req.Goal,
	})
	if err != nil {
		if errors.Is(err, service.ErrProfileNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update profile"})
		return
	}

	c.JSON(http.StatusOK, profile)
}

func (h *ProfileHandler) GetProfileByUserID(c *gin.Context) {
	userID, err := uuid.Parse(c.Param("user_id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid user_id"})
		return
	}

	profile, err := h.profileService.GetProfileByUserID(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, profile)
}

func (h *ProfileHandler) UploadAvatar(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	file, header, err := c.Request.FormFile("avatar")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "avatar file is required"})
		return
	}
	defer file.Close()

	// Проверяем размер файла (max 5MB)
	if header.Size > 5*1024*1024 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "file size must not exceed 5MB"})
		return
	}

	// Загружаем в Cloudinary
	url, err := h.cloudinaryService.UploadAvatar(c.Request.Context(), file, userID.String())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to upload avatar"})
		return
	}

	// Сохраняем URL в профиль
	if err := h.profileService.UpdateAvatar(c.Request.Context(), userID, url); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update profile avatar"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":    "avatar uploaded successfully",
		"avatar_url": url,
	})
}

func (h *ProfileHandler) SearchUsers(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	name := c.Query("name")
	if name == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "name query param is required"})
		return
	}

	profiles, err := h.profileService.SearchByName(c.Request.Context(), name, userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to search users"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"profiles": profiles,
		"total":    len(profiles),
	})
}

func validateProfileRequest(req createProfileRequest) error {
	validFitnessLevels := map[string]bool{
		"beginner":     true,
		"intermediate": true,
		"advanced":     true,
	}
	validGenders := map[string]bool{
		"male":   true,
		"female": true,
		"other":  true,
	}

	if !validFitnessLevels[string(req.FitnessLevel)] {
		return errors.New("invalid fitness_level, must be: beginner, intermediate, advanced")
	}
	if !validGenders[string(req.Gender)] {
		return errors.New("invalid gender, must be: male, female, other")
	}
	if req.Age < 10 || req.Age > 100 {
		return errors.New("age must be between 10 and 100")
	}
	if req.Weight < 0 || req.Weight > 300 {
		return errors.New("weight must be between 0 and 300")
	}
	if req.Height < 0 || req.Height > 250 {
		return errors.New("height must be between 0 and 250")
	}

	return nil
}

func validateUpdateProfileRequest(req updateProfileRequest) error {
	validFitnessLevels := map[string]bool{
		"beginner":     true,
		"intermediate": true,
		"advanced":     true,
	}
	validGenders := map[string]bool{
		"male":   true,
		"female": true,
		"other":  true,
	}

	// Проверяем только если поле передано
	if req.FitnessLevel != nil && !validFitnessLevels[string(*req.FitnessLevel)] {
		return errors.New("invalid fitness_level, must be: beginner, intermediate, advanced")
	}
	if req.Gender != nil && !validGenders[string(*req.Gender)] {
		return errors.New("invalid gender, must be: male, female, other")
	}
	if req.Age != nil && (*req.Age < 10 || *req.Age > 100) {
		return errors.New("age must be between 10 and 100")
	}
	if req.Weight != nil && (*req.Weight < 0 || *req.Weight > 300) {
		return errors.New("weight must be between 0 and 300")
	}
	if req.Height != nil && (*req.Height < 0 || *req.Height > 250) {
		return errors.New("height must be between 0 and 250")
	}

	return nil
}