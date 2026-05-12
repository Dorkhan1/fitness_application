package service

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"math"
	"sort"
	"strings"
	"time"

	"github.com/Dorkhan1/fitness-app/internal/domain"
	"github.com/Dorkhan1/fitness-app/internal/repository"
	"github.com/google/uuid"
	"github.com/redis/go-redis/v9"
)

type MatchCandidate struct {
	Profile domain.Profile `json:"profile"`
	Score   float64        `json:"score"`
}

type MatchingService interface {
	GetSuggestions(ctx context.Context, userID uuid.UUID, filters SuggestionFilters) ([]MatchCandidate, int, error)

}

type matchingService struct {
	profileRepo repository.ProfileRepository
	skipRepo    repository.SkipRepository
	redisClient *redis.Client
}

type SuggestionFilters struct {
	Gender string
	Sport  string
	MinAge int
	MaxAge int
	Page   int
	Limit  int
}

func NewMatchingService(profileRepo repository.ProfileRepository, skipRepo repository.SkipRepository, redisClient *redis.Client) MatchingService {
	return &matchingService{
		profileRepo: profileRepo,
		skipRepo:    skipRepo,
		redisClient: redisClient,
	}
}

func (s *matchingService) GetSuggestions(ctx context.Context, userID uuid.UUID, filters SuggestionFilters) ([]MatchCandidate, int, error) {
	
	// Ключ кэша без пагинации — только фильтры
	cacheKey := fmt.Sprintf("suggestions:%s:gender:%s:sport:%s:minage:%d:maxage:%d",
		userID.String(), filters.Gender, filters.Sport, filters.MinAge, filters.MaxAge)

	var results []MatchCandidate

	// Проверяем кэш
	cached, err := s.redisClient.Get(ctx, cacheKey).Result()
	if err == nil {
		if err := json.Unmarshal([]byte(cached), &results); err == nil {
			log.Printf("✅ Cache HIT for suggestions: %s", userID)
			paginated, total := paginate(results, filters.Page, filters.Limit)
			return paginated, total, nil
		}
	}

	log.Printf("❌ Cache MISS for suggestions: %s", userID)

	currentProfile, err := s.profileRepo.FindByUserID(ctx, userID)
	if err != nil {
		return nil, 0, ErrProfileNotFound
	}

	candidates, err := s.profileRepo.FindCandidates(ctx, userID)
	if err != nil {
		return nil, 0, err
	}

	skippedIDs, err := s.skipRepo.FindAllBySender(ctx, userID)
	if err != nil {
		skippedIDs = []uuid.UUID{}
	}

	skippedMap := make(map[uuid.UUID]bool)
	for _, id := range skippedIDs {
		skippedMap[id] = true
	}

	for _, candidate := range candidates {
		if !strings.EqualFold(candidate.City, currentProfile.City) {
			continue
		}
		if skippedMap[candidate.UserID] {
			continue
		}
		if filters.Gender != "" && !strings.EqualFold(string(candidate.Gender), filters.Gender) {
			continue
		}
		if filters.MinAge > 0 && candidate.Age < filters.MinAge {
			continue
		}
		if filters.MaxAge > 0 && candidate.Age > filters.MaxAge {
			continue
		}
		if filters.Sport != "" {
			sports := strings.Split(strings.ToLower(candidate.Sports), ",")
			found := false
			for _, s := range sports {
				if strings.TrimSpace(s) == strings.ToLower(filters.Sport) {
					found = true
					break
				}
			}
			if !found {
				continue
			}
		}
		score := calculateScore(currentProfile, &candidate)
		results = append(results, MatchCandidate{
			Profile: candidate,
			Score:   score,
		})
	}

	sort.Slice(results, func(i, j int) bool {
		return results[i].Score > results[j].Score
	})

	// Сохраняем в Redis на 2 минуты
	data, _ := json.Marshal(results)
	s.redisClient.Set(ctx, cacheKey, data, 2*time.Minute)

	page := filters.Page
	limit := filters.Limit
	if limit <= 0 {
		limit = 20
	}
	if page <= 0 {
		page = 1
	}

	paginated, total := paginate(results, page, limit)
	return paginated, total, nil
}

func calculateScore(current, candidate *domain.Profile) float64 {
	fitnessScore := calcFitnessScore(current.FitnessLevel, candidate.FitnessLevel)
	sportsScore := calcSportsScore(current.Sports, candidate.Sports)
	ageScore := calcAgeScore(current.Age, candidate.Age)
	availabilityScore := calcAvailabilityScore(current.Availability, candidate.Availability)

	total := fitnessScore*0.35 + sportsScore*0.35 + ageScore*0.15 + availabilityScore*0.15

	return math.Round(total*100) / 100
}

func calcFitnessScore(a, b domain.FitnessLevel) float64 {
	levels := map[domain.FitnessLevel]int{
		domain.FitnessLevelBeginner:     1,
		domain.FitnessLevelIntermediate: 2,
		domain.FitnessLevelAdvanced:     3,
	}

	diff := math.Abs(float64(levels[a] - levels[b]))
	switch diff {
	case 0:
		return 100
	case 1:
		return 50
	default:
		return 0
	}
}

func calcSportsScore(a, b string) float64 {
	sportsA := strings.Split(a, ",")
	sportsB := strings.Split(b, ",")

	setB := make(map[string]bool)
	for _, s := range sportsB {
		setB[strings.TrimSpace(s)] = true
	}

	common := 0
	for _, s := range sportsA {
		if setB[strings.TrimSpace(s)] {
			common++
		}
	}

	if len(sportsA) == 0 {
		return 0
	}

	return float64(common) / float64(len(sportsA)) * 100
}

func calcAgeScore(a, b int) float64 {
	diff := math.Abs(float64(a - b))
	if diff <= 2 {
		return 100
	} else if diff <= 5 {
		return 75
	} else if diff <= 10 {
		return 50
	} else if diff <= 15 {
		return 25
	}
	return 0
}

func calcAvailabilityScore(a, b string) float64 {
	daysA := strings.Split(a, ",")
	daysB := strings.Split(b, ",")

	setB := make(map[string]bool)
	for _, d := range daysB {
		setB[strings.TrimSpace(d)] = true
	}

	common := 0
	for _, d := range daysA {
		if setB[strings.TrimSpace(d)] {
			common++
		}
	}

	if len(daysA) == 0 {
		return 0
	}

	return float64(common) / float64(len(daysA)) * 100
}

func paginate(results []MatchCandidate, page, limit int) ([]MatchCandidate, int) {
	total := len(results)
	if limit <= 0 {
		limit = 20
	}
	if page <= 0 {
		page = 1
	}

	start := (page - 1) * limit
	if start >= total {
		return []MatchCandidate{}, total
	}

	end := start + limit
	if end > total {
		end = total
	}

	return results[start:end], total
}