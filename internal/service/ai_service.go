package service

import (
	"context"
	"fmt"

	"github.com/Dorkhan1/fitness-app/internal/domain"
	openai "github.com/sashabaranov/go-openai"
)

type AIService interface {
	GenerateWorkoutPlan(ctx context.Context, profile *domain.Profile) (string, error)
	GenerateNutritionPlan(ctx context.Context, profile *domain.Profile) (string, error)
	Chat(ctx context.Context, profile *domain.Profile, message string) (string, error)
}

type aiService struct {
	client *openai.Client
	model  string
}

func NewAIService(apiKey, model string) AIService {
	return &aiService{
		client: openai.NewClient(apiKey),
		model:  model,
	}
}

func (s *aiService) GenerateWorkoutPlan(ctx context.Context, profile *domain.Profile) (string, error) {
	systemPrompt := "You are a professional fitness coach. Generate personalized workout plans based on user profile data. Be specific, practical and motivating. Respond in the same language the user profile suggests (if city is Astana or Almaty, respond in Russian)."

	userPrompt := fmt.Sprintf(`Create a weekly workout plan for:
- Name: %s %s
- Age: %d
- Gender: %s
- Fitness Level: %s
- Sports Interests: %s
- Available Days: %s
- Weight: %.1f kg, Height: %.1f cm
- Goal: %s

Provide a detailed 7-day workout plan with specific exercises, sets, reps, and rest times.`,
		profile.FirstName, profile.LastName,
		profile.Age,
		profile.Gender,
		profile.FitnessLevel,
		profile.Sports,
		profile.Availability,
		profile.Weight, profile.Height,
		profile.Goal,
	)

	return s.complete(ctx, systemPrompt, userPrompt)
}

func (s *aiService) GenerateNutritionPlan(ctx context.Context, profile *domain.Profile) (string, error) {
	systemPrompt := "You are a professional nutritionist. Generate personalized nutrition plans based on user profile data. Be specific and practical. Respond in the same language the user profile suggests (if city is Astana or Almaty, respond in Russian)."

	userPrompt := fmt.Sprintf(`Create a nutrition plan for:
- Name: %s %s
- Age: %d
- Gender: %s
- Weight: %.1f kg, Height: %.1f cm
- Fitness Level: %s
- Goal: %s
- Sports: %s

Provide daily calorie intake, macros breakdown, and meal suggestions for a typical day.`,
		profile.FirstName, profile.LastName,
		profile.Age,
		profile.Gender,
		profile.Weight, profile.Height,
		profile.FitnessLevel,
		profile.Goal,
		profile.Sports,
	)

	return s.complete(ctx, systemPrompt, userPrompt)
}

func (s *aiService) Chat(ctx context.Context, profile *domain.Profile, message string) (string, error) {
	systemPrompt := fmt.Sprintf(`You are a personal fitness assistant. You help users with fitness advice, workout tips, and motivation.

User profile:
- Name: %s %s
- Age: %d, Gender: %s
- Fitness Level: %s
- Sports: %s
- Goal: %s
- City: %s

Be helpful, motivating and specific. Respond in Russian if the user writes in Russian, otherwise in English.`,
		profile.FirstName, profile.LastName,
		profile.Age, profile.Gender,
		profile.FitnessLevel,
		profile.Sports,
		profile.Goal,
		profile.City,
	)

	return s.complete(ctx, systemPrompt, message)
}

func (s *aiService) complete(ctx context.Context, systemPrompt, userMessage string) (string, error) {
	resp, err := s.client.CreateChatCompletion(ctx, openai.ChatCompletionRequest{
		Model: s.model,
		Messages: []openai.ChatCompletionMessage{
			{Role: openai.ChatMessageRoleSystem, Content: systemPrompt},
			{Role: openai.ChatMessageRoleUser, Content: userMessage},
		},
		MaxTokens: 1500,
	})
	if err != nil {
		return "", fmt.Errorf("openai error: %w", err)
	}

	return resp.Choices[0].Message.Content, nil
}