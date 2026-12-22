package main

import (
	"bytes"
	"fmt"
	"image"

	"github.com/disintegration/imaging"
	"github.com/gen2brain/webp"
)

const (
	// largeEdge / largeQuality and thumbEdge / thumbQuality mirror the sharp
	// pipeline: fit inside the box without enlargement, WebP q95 and q85.
	largeEdge    = 3000
	largeQuality = 95
	thumbEdge    = 800
	thumbQuality = 85

	// maxDecodePixels 与旧 sharp 默认的 limitInputPixels 一致（268402689），
	// 在完整解码前拦住解压炸弹，避免单张图片耗尽内存。
	maxDecodePixels = 268_402_689
)

// ProcessedPhoto is the result of running one original through the pipeline.
type ProcessedPhoto struct {
	Large  []byte
	Thumb  []byte
	Width  int
	Height int
	Exif   PhotoExif
}

// processPhoto reproduces the old sharp pipeline: read EXIF from the original
// bytes, decode once, auto-rotate by EXIF orientation, then produce two WebP
// variants (large + thumbnail) fitted inside their max edge without enlargement.
// Encoding from pixels leaves no EXIF in either output.
func processPhoto(data []byte) (ProcessedPhoto, error) {
	if len(data) == 0 {
		return ProcessedPhoto{}, fmt.Errorf("decode image: empty input")
	}

	if err := checkImagePixels(data); err != nil {
		return ProcessedPhoto{}, err
	}

	exifInfo, orientation := extractExif(data)

	img, err := imaging.Decode(bytes.NewReader(data))
	if err != nil {
		return ProcessedPhoto{}, fmt.Errorf("decode image: %w", err)
	}
	img = applyOrientation(img, orientation)

	largeImg := imaging.Fit(img, largeEdge, largeEdge, imaging.Lanczos)
	large, err := encodeWebP(largeImg, largeQuality)
	if err != nil {
		return ProcessedPhoto{}, fmt.Errorf("encode large webp: %w", err)
	}

	thumbImg := imaging.Fit(img, thumbEdge, thumbEdge, imaging.Lanczos)
	thumb, err := encodeWebP(thumbImg, thumbQuality)
	if err != nil {
		return ProcessedPhoto{}, fmt.Errorf("encode thumb webp: %w", err)
	}

	return ProcessedPhoto{
		Large:  large,
		Thumb:  thumb,
		Width:  largeImg.Bounds().Dx(),
		Height: largeImg.Bounds().Dy(),
		Exif:   exifInfo,
	}, nil
}

// checkImagePixels reads only the image header and rejects images whose pixel
// count exceeds maxDecodePixels. Header parse errors are ignored here so the
// full decode reports the original, more specific error.
func checkImagePixels(data []byte) error {
	cfg, _, err := image.DecodeConfig(bytes.NewReader(data))
	if err != nil || cfg.Width <= 0 || cfg.Height <= 0 {
		return nil
	}
	if int64(cfg.Width)*int64(cfg.Height) > maxDecodePixels {
		return fmt.Errorf("decode image: too many pixels: %dx%d exceeds %d", cfg.Width, cfg.Height, maxDecodePixels)
	}
	return nil
}

// applyOrientation transforms stored pixels so the result displays correctly
// for EXIF Orientation 1..8 (the same auto-rotate sharp().rotate() performed).
func applyOrientation(img image.Image, orientation int) image.Image {
	switch orientation {
	case 2:
		return imaging.FlipH(img)
	case 3:
		return imaging.Rotate180(img)
	case 4:
		return imaging.FlipV(img)
	case 5:
		return imaging.Transpose(img)
	case 6:
		return imaging.Rotate270(img) // 90 degrees clockwise
	case 7:
		return imaging.Transverse(img)
	case 8:
		return imaging.Rotate90(img) // 90 degrees counter-clockwise
	default:
		return img
	}
}

// encodeWebP encodes pixels with the CGO-free libwebp port. Quality is clamped
// by the encoder itself; the fixed values here are always in 1..100.
func encodeWebP(img image.Image, quality int) ([]byte, error) {
	var buf bytes.Buffer
	if err := webp.Encode(&buf, img, webp.Options{Quality: quality}); err != nil {
		return nil, err
	}
	return buf.Bytes(), nil
}
