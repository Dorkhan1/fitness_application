package service

import (
	"context"
	"encoding/hex"
	"errors"
	"fmt"
	"log"
	"time"
	"math/rand"

	"github.com/Dorkhan1/fitness-app/internal/config"
	"github.com/Dorkhan1/fitness-app/internal/domain"
	"github.com/Dorkhan1/fitness-app/internal/middleware"
	"github.com/Dorkhan1/fitness-app/internal/repository"
	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
	"github.com/redis/go-redis/v9"
	"golang.org/x/crypto/bcrypt"
)

var (
	ErrUserAlreadyExists   = errors.New("user with this email already exists")
	ErrInvalidCredentials  = errors.New("invalid email or password")
	ErrInvalidRefreshToken = errors.New("invalid or expired refresh token")
)

type AuthService interface {
	Register(ctx context.Context, email, password string) (*domain.User, string, string, error)
	Login(ctx context.Context, email, password string) (*domain.User, string, string, error)
	Refresh(ctx context.Context, refreshToken string) (string, error)
	Logout(ctx context.Context, refreshToken string) error
	SendVerificationCode(ctx context.Context, email string) error
	VerifyEmail(ctx context.Context, email, code string) error
}

type authService struct {
	userRepo         repository.UserRepository
	refreshTokenRepo repository.RefreshTokenRepository
	cfg              *config.JWTConfig
	appCfg           *config.AppConfig
	emailService     EmailService
	redisClient      *redis.Client
}

func NewAuthService(
	userRepo repository.UserRepository,
	refreshTokenRepo repository.RefreshTokenRepository,
	cfg *config.JWTConfig,
	appCfg *config.AppConfig,
	emailService EmailService,
	redisClient *redis.Client,
) AuthService {
	return &authService{
		userRepo:         userRepo,
		refreshTokenRepo: refreshTokenRepo,
		cfg:              cfg,
		appCfg:           appCfg,
		emailService:     emailService,
		redisClient:      redisClient,
	}
}

func (s *authService) Register(ctx context.Context, email, password string) (*domain.User, string, string, error) {
	verifiedKey := "verified:" + email  // объявляем ДО if блока

	if s.appCfg.StrictEmail {
		verified, err := s.redisClient.Get(ctx, verifiedKey).Result()
		if err != nil || verified != "1" {
			return nil, "", "", errors.New("email not verified, please verify your email first")
		}
	}

	existing, err := s.userRepo.FindByEmail(ctx, email)
	if err == nil && existing != nil {
		return nil, "", "", ErrUserAlreadyExists
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return nil, "", "", err
	}

	user := &domain.User{
		Email:      email,
		Password:   string(hashedPassword),
		IsVerified: true,
	}

	if err := s.userRepo.Create(ctx, user); err != nil {
		return nil, "", "", err
	}

	s.redisClient.Del(ctx, verifiedKey)  // теперь доступен здесь

	accessToken, err := s.generateToken(user)
	if err != nil {
		return nil, "", "", err
	}

	refreshToken, err := s.createRefreshToken(ctx, user.ID)
	if err != nil {
		return nil, "", "", err
	}

	return user, accessToken, refreshToken, nil
}

func (s *authService) Login(ctx context.Context, email, password string) (*domain.User, string, string, error) {
	user, err := s.userRepo.FindByEmail(ctx, email)
	if err != nil {
		return nil, "", "", ErrInvalidCredentials
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(password)); err != nil {
		return nil, "", "", ErrInvalidCredentials
	}

	accessToken, err := s.generateToken(user)
	if err != nil {
		return nil, "", "", err
	}

	refreshToken, err := s.createRefreshToken(ctx, user.ID)
	if err != nil {
		return nil, "", "", err
	}

	return user, accessToken, refreshToken, nil
}

func (s *authService) Refresh(ctx context.Context, refreshToken string) (string, error) {
	token, err := s.refreshTokenRepo.FindByToken(ctx, refreshToken)
	if err != nil {
		return "", ErrInvalidRefreshToken
	}

	if time.Now().After(token.ExpiresAt) {
		s.refreshTokenRepo.DeleteByToken(ctx, refreshToken)
		return "", ErrInvalidRefreshToken
	}

	user, err := s.userRepo.FindByID(ctx, token.UserID)
	if err != nil {
		return "", ErrInvalidRefreshToken
	}

	accessToken, err := s.generateToken(user)
	if err != nil {
		return "", err
	}

	return accessToken, nil
}

func (s *authService) Logout(ctx context.Context, refreshToken string) error {
	return s.refreshTokenRepo.DeleteByToken(ctx, refreshToken)
}

func (s *authService) generateToken(user *domain.User) (string, error) {
	claims := &middleware.Claims{
		UserID: user.ID,
		Email:  user.Email,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(s.cfg.ExpiresIn)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString([]byte(s.cfg.Secret))
}

func (s *authService) createRefreshToken(ctx context.Context, userID uuid.UUID) (string, error) {
	bytes := make([]byte, 32)
	if _, err := rand.Read(bytes); err != nil {
		return "", err
	}
	tokenStr := hex.EncodeToString(bytes)

	refreshToken := &domain.RefreshToken{
		UserID:    userID,
		Token:     tokenStr,
		ExpiresAt: time.Now().Add(7 * 24 * time.Hour),
	}

	log.Printf("Creating refresh token for user: %s, token: %s", userID, tokenStr)

	if err := s.refreshTokenRepo.Create(ctx, refreshToken); err != nil {
		log.Printf("Failed to create refresh token: %v", err)
		return "", err
	}

	return tokenStr, nil
}

func (s *authService) SendVerificationCode(ctx context.Context, email string) error {
	// Генерируем 6-значный код
	code := fmt.Sprintf("%06d", rand.Intn(1000000))

	// Сохраняем в Redis на 15 минут
	key := "verify:" + email
	if err := s.redisClient.Set(ctx, key, code, 15*time.Minute).Err(); err != nil {
		return fmt.Errorf("failed to save verification code: %w", err)
	}

	// Отправляем email
	return s.emailService.SendVerificationCode(email, code)
}

func (s *authService) VerifyEmail(ctx context.Context, email, code string) error {
	key := "verify:" + email

	// Получаем код из Redis
	savedCode, err := s.redisClient.Get(ctx, key).Result()
	if err != nil {
		return errors.New("verification code expired or not found")
	}

	// Проверяем код
	if savedCode != code {
		return errors.New("invalid verification code")
	}

	// Сохраняем флаг что email верифицирован (для регистрации)
	verifiedKey := "verified:" + email
	s.redisClient.Set(ctx, verifiedKey, "1", 30*time.Minute)

	// Удаляем код из Redis
	s.redisClient.Del(ctx, key)

	return nil
}