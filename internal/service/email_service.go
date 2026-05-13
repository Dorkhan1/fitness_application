package service

import (
	"fmt"

	"github.com/resend/resend-go/v2"
)

type EmailService interface {
	SendVerificationCode(to, code string) error
}

type emailService struct {
	client    *resend.Client
	fromEmail string
}

func NewEmailService(apiKey, fromEmail string) EmailService {
	return &emailService{
		client:    resend.NewClient(apiKey),
		fromEmail: fromEmail,
	}
}

func (s *emailService) SendVerificationCode(to, code string) error {
	params := &resend.SendEmailRequest{
		From:    s.fromEmail,
		To:      []string{to},
		Subject: "FitMatch — Email Verification",
		Html: fmt.Sprintf(`
			<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
				<h2 style="color: #F97316;">Welcome to FitMatch! 🏃</h2>
				<p>Your verification code is:</p>
				<div style="background: #F4F4F4; padding: 20px; text-align: center; border-radius: 8px;">
					<h1 style="color: #F97316; letter-spacing: 8px; font-size: 36px;">%s</h1>
				</div>
				<p>This code expires in 15 minutes.</p>
				<p>If you did not register on FitMatch, please ignore this email.</p>
			</div>
		`, code),
	}

	_, err := s.client.Emails.Send(params)
	if err != nil {
		return fmt.Errorf("emailService.SendVerificationCode: %w", err)
	}
	return nil
}