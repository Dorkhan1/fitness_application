package service

import (
	"context"
	"fmt"
	"mime/multipart"

	"github.com/cloudinary/cloudinary-go/v2"
	"github.com/cloudinary/cloudinary-go/v2/api/uploader"
)

type CloudinaryService interface {
	UploadAvatar(ctx context.Context, file multipart.File, fileName string) (string, error)
}

type cloudinaryService struct {
	cld          *cloudinary.Cloudinary
	uploadFolder string
}

func NewCloudinaryService(cloudName, apiKey, apiSecret string, uploadFolder string) (CloudinaryService, error) {
	cld, err := cloudinary.NewFromParams(cloudName, apiKey, apiSecret)
	if err != nil {
		return nil, fmt.Errorf("cloudinary init error: %w", err)
	}
	return &cloudinaryService{
		cld: cld,
		uploadFolder: uploadFolder,
		}, nil
}

func (s *cloudinaryService) UploadAvatar(ctx context.Context, file multipart.File, fileName string) (string, error) {
	uploadResult, err := s.cld.Upload.Upload(ctx, file, uploader.UploadParams{
		Folder:         s.uploadFolder,
		PublicID:       fileName,
		Transformation: "w_400,h_400,c_fill,g_face",
	})
	if err != nil {
		return "", fmt.Errorf("cloudinary upload error: %w", err)
	}

	return uploadResult.SecureURL, nil
}
