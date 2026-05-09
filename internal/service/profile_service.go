package service

import (
	"context"
	"errors"

	"github.com/Dorkhan1/fitness-app/internal/domain"
	"github.com/Dorkhan1/fitness-app/internal/repository"
	"github.com/google/uuid"
)

var ErrProfileNotFound = errors.New("profile not found")
var ErrProfileAlreadyExists = errors.New("profile already exists")

type ProfileService interface {
	CreateProfile(ctx context.Context, userID uuid.UUID, input CreateProfileInput) (*domain.Profile, error)
	GetProfile(ctx context.Context, userID uuid.UUID) (*domain.Profile, error)
	UpdateProfile(ctx context.Context, userID uuid.UUID, input UpdateProfileInput) (*domain.Profile, error)
	GetProfileByUserID(ctx context.Context, userID uuid.UUID) (*domain.Profile, error)
	UpdateAvatar(ctx context.Context, userID uuid.UUID, avatarURL string) error
	SearchByName(ctx context.Context, name string, userID uuid.UUID) ([]domain.Profile, error)
}

type CreateProfileInput struct {
	FirstName    string
	LastName     string
	Age          int
	Gender       domain.Gender
	City         string
	Bio          string
	AvatarURL    string
	FitnessLevel domain.FitnessLevel
	Sports       string
	Availability string
	Weight       float64
	Height       float64
	Goal         string
}

type UpdateProfileInput struct {
	FirstName    *string
	LastName     *string
	Age          *int
	Gender       *domain.Gender
	City         *string
	Bio          *string
	AvatarURL    *string
	FitnessLevel *domain.FitnessLevel
	Sports       *string
	Availability *string
	Weight       *float64
	Height       *float64
	Goal         *string
}

type profileService struct {
	profileRepo repository.ProfileRepository
}

func NewProfileService(profileRepo repository.ProfileRepository) ProfileService {
	return &profileService{profileRepo: profileRepo}
}

func (s *profileService) CreateProfile(ctx context.Context, userID uuid.UUID, input CreateProfileInput) (*domain.Profile, error) {
	existing, err := s.profileRepo.FindByUserID(ctx, userID)
	if err == nil && existing != nil {
		return nil, ErrProfileAlreadyExists
	}

	profile := &domain.Profile{
		UserID:       userID,
		FirstName:    input.FirstName,
		LastName:     input.LastName,
		Age:          input.Age,
		Gender:       input.Gender,
		City:         input.City,
		Bio:          input.Bio,
		AvatarURL:    input.AvatarURL,
		FitnessLevel: input.FitnessLevel,
		Sports:       input.Sports,
		Availability: input.Availability,
		Weight:       input.Weight,
		Height:       input.Height,
		Goal:         input.Goal,
	}

	if err := s.profileRepo.Create(ctx, profile); err != nil {
		return nil, err
	}

	return profile, nil
}

func (s *profileService) GetProfile(ctx context.Context, userID uuid.UUID) (*domain.Profile, error) {
	profile, err := s.profileRepo.FindByUserID(ctx, userID)
	if err != nil {
		return nil, ErrProfileNotFound
	}
	return profile, nil
}

func (s *profileService) UpdateProfile(ctx context.Context, userID uuid.UUID, input UpdateProfileInput) (*domain.Profile, error) {
	profile, err := s.profileRepo.FindByUserID(ctx, userID)
	if err != nil {
		return nil, ErrProfileNotFound
	}

	if input.FirstName != nil {
		profile.FirstName = *input.FirstName
	}
	if input.LastName != nil {
		profile.LastName = *input.LastName
	}
	if input.Age != nil {
		profile.Age = *input.Age
	}
	if input.Gender != nil {
		profile.Gender = *input.Gender
	}
	if input.City != nil {
		profile.City = *input.City
	}
	if input.Bio != nil {
		profile.Bio = *input.Bio
	}
	if input.AvatarURL != nil {
		profile.AvatarURL = *input.AvatarURL
	}
	if input.FitnessLevel != nil {
		profile.FitnessLevel = *input.FitnessLevel
	}
	if input.Sports != nil {
		profile.Sports = *input.Sports
	}
	if input.Availability != nil {
		profile.Availability = *input.Availability
	}
	if input.Weight != nil {
		profile.Weight = *input.Weight
	}
	if input.Height != nil {
		profile.Height = *input.Height
	}
	if input.Goal != nil {
		profile.Goal = *input.Goal
	}

	if err := s.profileRepo.Update(ctx, profile); err != nil {
		return nil, err
	}

	return profile, nil
}

func (s *profileService) GetProfileByUserID(ctx context.Context, userID uuid.UUID) (*domain.Profile, error) {
	profile, err := s.profileRepo.FindByUserID(ctx, userID)
	if err != nil {
		return nil, ErrProfileNotFound
	}
	return profile, nil
}

func (s *profileService) UpdateAvatar(ctx context.Context, userID uuid.UUID, avatarURL string) error {
	return s.profileRepo.UpdateAvatar(ctx, userID, avatarURL)
}

func (s *profileService) SearchByName(ctx context.Context, name string, userID uuid.UUID) ([]domain.Profile, error) {
	if name == "" {
		return []domain.Profile{}, nil
	}
	return s.profileRepo.SearchByName(ctx, name, userID)
}