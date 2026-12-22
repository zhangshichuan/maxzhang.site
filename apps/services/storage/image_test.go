package main

import (
	"bytes"
	"encoding/binary"
	"fmt"
	"hash/crc32"
	"image"
	"image/color"
	"image/draw"
	"image/png"
	"strings"
	"testing"

	"github.com/disintegration/imaging"
	"github.com/gen2brain/webp"
	"github.com/rwcarlsen/goexif/exif"
)

func TestProcessPhotoFixtureOrientationAndExif(t *testing.T) {
	raw := readFixture(t)

	// Sanity check the stored (unrotated) fixture: 1200x800 quadrants
	// TL red, TR green, BL blue, BR yellow.
	stored, err := imaging.Decode(bytes.NewReader(raw))
	if err != nil {
		t.Fatalf("decode fixture: %v", err)
	}
	if b := stored.Bounds(); b.Dx() != 1200 || b.Dy() != 800 {
		t.Fatalf("fixture size = %dx%d, want 1200x800", b.Dx(), b.Dy())
	}
	checkQuadrants(t, stored, map[string]string{
		"top-left": "red", "top-right": "green", "bottom-left": "blue", "bottom-right": "yellow",
	})

	got, err := processPhoto(raw)
	if err != nil {
		t.Fatalf("processPhoto: %v", err)
	}

	// EXIF summary is read from the original bytes before re-encoding.
	assertStringPtr(t, "takenAt", got.Exif.TakenAt, "2024-05-18T14:32:10Z")
	assertStringPtr(t, "camera", got.Exif.Camera, "Fujifilm X-T5")
	assertStringPtr(t, "lens", got.Exif.Lens, "XF 23mm F2 R WR")
	assertStringPtr(t, "focal", got.Exif.Focal, "35mm")
	assertStringPtr(t, "aperture", got.Exif.Aperture, "f/2.8")
	assertStringPtr(t, "shutter", got.Exif.Shutter, "1/250s")
	assertStringPtr(t, "iso", got.Exif.ISO, "ISO 400")
	assertFloatPtrNear(t, "latitude", got.Exif.Latitude, 31.2304, 1e-4)
	assertFloatPtrNear(t, "longitude", got.Exif.Longitude, 121.4737033, 1e-4)

	// Orientation 6 (rotate 90 degrees clockwise): 1200x800 -> 800x1200.
	// Large stays 800x1200 (max edge 3000, no enlargement); thumb fits 800x800 -> 533x800.
	if got.Width != 800 || got.Height != 1200 {
		t.Errorf("reported size = %dx%d, want 800x1200", got.Width, got.Height)
	}
	large := decodeWebPImage(t, got.Large)
	if b := large.Bounds(); b.Dx() != 800 || b.Dy() != 1200 {
		t.Errorf("large size = %dx%d, want 800x1200", b.Dx(), b.Dy())
	}
	thumb := decodeWebPImage(t, got.Thumb)
	if b := thumb.Bounds(); b.Dx() != 533 || b.Dy() != 800 {
		t.Errorf("thumb size = %dx%d, want 533x800", b.Dx(), b.Dy())
	}

	// Rotating the stored quadrants 90 degrees clockwise moves
	// TL->TR, TR->BR, BR->BL, BL->TL.
	wantQuadrants := map[string]string{
		"top-left": "blue", "top-right": "red", "bottom-left": "yellow", "bottom-right": "green",
	}
	checkQuadrants(t, large, wantQuadrants)
	checkQuadrants(t, thumb, wantQuadrants)

	// Neither output may carry EXIF metadata.
	for name, out := range map[string][]byte{"large": got.Large, "thumb": got.Thumb} {
		if bytes.Contains(out, []byte("Exif")) || bytes.Contains(out, []byte("Fujifilm")) || bytes.Contains(out, []byte("X-T5")) {
			t.Errorf("%s output still contains EXIF strings", name)
		}
		if x, err := exif.Decode(bytes.NewReader(out)); err == nil {
			if _, getErr := x.Get(exif.Make); getErr == nil {
				t.Errorf("%s output still exposes EXIF Make", name)
			}
		}
		if _, err := webp.DecodeExif(bytes.NewReader(out)); err == nil {
			t.Errorf("%s output still carries a WebP EXIF chunk", name)
		}
	}
}

func TestProcessPhotoPNGWithoutExif(t *testing.T) {
	raw := makePNG(t, 420, 280, color.NRGBA{R: 90, G: 140, B: 200, A: 255})
	got, err := processPhoto(raw)
	if err != nil {
		t.Fatalf("processPhoto(png): %v", err)
	}
	assertExifAllNil(t, "png", got.Exif)
	if got.Width != 420 || got.Height != 280 {
		t.Errorf("reported size = %dx%d, want 420x280", got.Width, got.Height)
	}
	large := decodeWebPImage(t, got.Large)
	if b := large.Bounds(); b.Dx() != 420 || b.Dy() != 280 {
		t.Errorf("large size = %dx%d, want 420x280 (no enlargement)", b.Dx(), b.Dy())
	}
	thumb := decodeWebPImage(t, got.Thumb)
	if b := thumb.Bounds(); b.Dx() != 420 || b.Dy() != 280 {
		t.Errorf("thumb size = %dx%d, want 420x280 (no enlargement)", b.Dx(), b.Dy())
	}
}

func TestProcessPhotoResizeFitInsideNoEnlargement(t *testing.T) {
	// 1600x1000: large stays 1600x1000 (below the 3000 edge, no enlargement),
	// thumb is scaled down to fit 800x800 -> 800x500.
	raw := makePNG(t, 1600, 1000, color.NRGBA{R: 20, G: 160, B: 120, A: 255})
	got, err := processPhoto(raw)
	if err != nil {
		t.Fatalf("processPhoto(1600x1000): %v", err)
	}
	assertExifAllNil(t, "1600x1000 png", got.Exif)
	if got.Width != 1600 || got.Height != 1000 {
		t.Errorf("reported size = %dx%d, want 1600x1000", got.Width, got.Height)
	}
	if b := decodeWebPImage(t, got.Large).Bounds(); b.Dx() != 1600 || b.Dy() != 1000 {
		t.Errorf("large size = %dx%d, want 1600x1000", b.Dx(), b.Dy())
	}
	if b := decodeWebPImage(t, got.Thumb).Bounds(); b.Dx() != 800 || b.Dy() != 500 {
		t.Errorf("thumb size = %dx%d, want 800x500", b.Dx(), b.Dy())
	}

	// Strips longer than 3000 verify the large edge shrinks to exactly 3000 while
	// keeping the aspect ratio (fit inside, truncated like imaging.Fit).
	strips := []struct {
		name           string
		srcW, srcH     int
		largeW, largeH int
		thumbW, thumbH int
	}{
		{"landscape strip", 3010, 40, 3000, 39, 800, 10},
		{"portrait strip", 40, 3010, 39, 3000, 10, 800},
	}
	for _, tc := range strips {
		raw := makePNG(t, tc.srcW, tc.srcH, color.NRGBA{R: 180, G: 120, B: 40, A: 255})
		got, err := processPhoto(raw)
		if err != nil {
			t.Fatalf("%s: processPhoto: %v", tc.name, err)
		}
		if got.Width != tc.largeW || got.Height != tc.largeH {
			t.Errorf("%s: reported size = %dx%d, want %dx%d", tc.name, got.Width, got.Height, tc.largeW, tc.largeH)
		}
		if b := decodeWebPImage(t, got.Large).Bounds(); b.Dx() != tc.largeW || b.Dy() != tc.largeH {
			t.Errorf("%s: large size = %dx%d, want %dx%d", tc.name, b.Dx(), b.Dy(), tc.largeW, tc.largeH)
		}
		if b := decodeWebPImage(t, got.Thumb).Bounds(); b.Dx() != tc.thumbW || b.Dy() != tc.thumbH {
			t.Errorf("%s: thumb size = %dx%d, want %dx%d", tc.name, b.Dx(), b.Dy(), tc.thumbW, tc.thumbH)
		}
	}
}

func TestProcessPhotoCorruptExifStillSucceeds(t *testing.T) {
	raw := append([]byte(nil), readFixture(t)...)
	idx := bytes.Index(raw, []byte("Exif\x00\x00"))
	if idx < 0 || idx+10 >= len(raw) {
		t.Fatalf("fixture has no EXIF APP1 segment")
	}
	copy(raw[idx+6:], []byte{0x58, 0x58, 0x58, 0x58}) // break the TIFF magic

	got, err := processPhoto(raw)
	if err != nil {
		t.Fatalf("processPhoto(corrupt exif) failed: %v", err)
	}
	assertExifAllNil(t, "corrupt exif", got.Exif)
	// Orientation falls back to 1, so the stored 1200x800 is kept.
	if got.Width != 1200 || got.Height != 800 {
		t.Errorf("reported size = %dx%d, want 1200x800", got.Width, got.Height)
	}
	if b := decodeWebPImage(t, got.Large).Bounds(); b.Dx() != 1200 || b.Dy() != 800 {
		t.Errorf("large size = %dx%d, want 1200x800", b.Dx(), b.Dy())
	}
	if b := decodeWebPImage(t, got.Thumb).Bounds(); b.Dx() != 800 || b.Dy() != 533 {
		t.Errorf("thumb size = %dx%d, want 800x533", b.Dx(), b.Dy())
	}
}

func TestProcessPhotoAcceptsWebPInput(t *testing.T) {
	// WebP input is optional but supported through the registered decoder.
	src := image.NewNRGBA(image.Rect(0, 0, 64, 48))
	draw.Draw(src, src.Bounds(), &image.Uniform{C: color.NRGBA{R: 200, G: 80, B: 40, A: 255}}, image.Point{}, draw.Src)
	raw, err := encodeWebP(src, 80)
	if err != nil {
		t.Fatalf("encode source webp: %v", err)
	}
	got, err := processPhoto(raw)
	if err != nil {
		t.Fatalf("processPhoto(webp): %v", err)
	}
	assertExifAllNil(t, "webp", got.Exif)
	if got.Width != 64 || got.Height != 48 {
		t.Errorf("reported size = %dx%d, want 64x48", got.Width, got.Height)
	}
	decodeWebPImage(t, got.Large)
	decodeWebPImage(t, got.Thumb)
}

func TestProcessPhotoRejectsInvalidInput(t *testing.T) {
	for name, raw := range map[string][]byte{
		"empty":     nil,
		"garbage":   []byte("not an image at all"),
		"truncated": readFixture(t)[:300],
	} {
		if _, err := processPhoto(raw); err == nil {
			t.Errorf("%s: expected error, got nil", name)
		}
	}
}

func TestProcessPhotoRejectsTooManyPixels(t *testing.T) {
	// 20000x20000 = 400M pixels > maxDecodePixels; image.DecodeConfig only needs
	// the PNG signature and IHDR chunk to read the declared dimensions.
	_, err := processPhoto(pngHeaderWithSize(t, 20000, 20000))
	if err == nil || !strings.Contains(err.Error(), "too many pixels") {
		t.Fatalf("processPhoto error = %v, want too many pixels", err)
	}
}

func pngHeaderWithSize(t *testing.T, width, height uint32) []byte {
	t.Helper()
	var buf bytes.Buffer
	buf.Write([]byte{0x89, 'P', 'N', 'G', '\r', '\n', 0x1a, '\n'})
	ihdr := make([]byte, 13)
	binary.BigEndian.PutUint32(ihdr[0:4], width)
	binary.BigEndian.PutUint32(ihdr[4:8], height)
	ihdr[8] = 8 // bit depth
	ihdr[9] = 2 // color type: truecolor
	chunk := append([]byte("IHDR"), ihdr...)
	buf.Write(binary.BigEndian.AppendUint32(nil, uint32(len(ihdr))))
	buf.Write(chunk)
	buf.Write(binary.BigEndian.AppendUint32(nil, crc32.ChecksumIEEE(chunk)))
	return buf.Bytes()
}

func TestApplyOrientationAllValues(t *testing.T) {
	const w, h = 3, 2
	src := image.NewNRGBA(image.Rect(0, 0, w, h))
	id := func(x, y int) uint8 { return uint8(y*w + x + 1) }
	for y := 0; y < h; y++ {
		for x := 0; x < w; x++ {
			v := id(x, y)
			src.SetNRGBA(x, y, color.NRGBA{R: v, G: v, B: v, A: 255})
		}
	}

	// mapSrc maps a destination pixel back to its source pixel, i.e. the
	// transform a viewer applies for the given EXIF Orientation tag.
	cases := []struct {
		orientation int
		swap        bool
		mapSrc      func(x, y int) (int, int)
	}{
		{1, false, func(x, y int) (int, int) { return x, y }},
		{2, false, func(x, y int) (int, int) { return w - 1 - x, y }},
		{3, false, func(x, y int) (int, int) { return w - 1 - x, h - 1 - y }},
		{4, false, func(x, y int) (int, int) { return x, h - 1 - y }},
		{5, true, func(x, y int) (int, int) { return y, x }},
		{6, true, func(x, y int) (int, int) { return y, h - 1 - x }},
		{7, true, func(x, y int) (int, int) { return w - 1 - y, h - 1 - x }},
		{8, true, func(x, y int) (int, int) { return w - 1 - y, x }},
	}

	for _, tc := range cases {
		got := applyOrientation(src, tc.orientation)
		wantW, wantH := w, h
		if tc.swap {
			wantW, wantH = h, w
		}
		b := got.Bounds()
		if b.Dx() != wantW || b.Dy() != wantH {
			t.Errorf("orientation %d: size %dx%d, want %dx%d", tc.orientation, b.Dx(), b.Dy(), wantW, wantH)
			continue
		}
		for y := 0; y < wantH; y++ {
			for x := 0; x < wantW; x++ {
				sx, sy := tc.mapSrc(x, y)
				want := id(sx, sy)
				c := color.NRGBAModel.Convert(got.At(b.Min.X+x, b.Min.Y+y)).(color.NRGBA)
				if c.R != want || c.A != 255 {
					t.Errorf("orientation %d: dst(%d,%d) = %d, want src(%d,%d) = %d", tc.orientation, x, y, c.R, sx, sy, want)
				}
			}
		}
	}
}

func makePNG(t *testing.T, w, h int, c color.NRGBA) []byte {
	t.Helper()
	img := image.NewNRGBA(image.Rect(0, 0, w, h))
	draw.Draw(img, img.Bounds(), &image.Uniform{C: c}, image.Point{}, draw.Src)
	var buf bytes.Buffer
	if err := png.Encode(&buf, img); err != nil {
		t.Fatalf("encode png: %v", err)
	}
	return buf.Bytes()
}

func decodeWebPImage(t *testing.T, data []byte) image.Image {
	t.Helper()
	img, err := webp.Decode(bytes.NewReader(data))
	if err != nil {
		t.Fatalf("decode webp output: %v", err)
	}
	return img
}

func averageColor(img image.Image, cx, cy, radius int) (r, g, b float64) {
	var sr, sg, sb, n float64
	for y := cy - radius; y <= cy+radius; y++ {
		for x := cx - radius; x <= cx+radius; x++ {
			c := color.NRGBAModel.Convert(img.At(x, y)).(color.NRGBA)
			sr += float64(c.R)
			sg += float64(c.G)
			sb += float64(c.B)
			n++
		}
	}
	return sr / n, sg / n, sb / n
}

func classifyColor(r, g, b float64) string {
	switch {
	case r > 150 && g < 120 && b < 120:
		return "red"
	case g > 130 && r < 130 && b < 130:
		return "green"
	case b > 150 && r < 120 && g < 120:
		return "blue"
	case r > 150 && g > 150 && b < 130:
		return "yellow"
	default:
		return fmt.Sprintf("other(%.0f,%.0f,%.0f)", r, g, b)
	}
}

func checkQuadrants(t *testing.T, img image.Image, want map[string]string) {
	t.Helper()
	b := img.Bounds()
	w, h := b.Dx(), b.Dy()
	points := []struct {
		name   string
		fx, fy float64
	}{
		{"top-left", 0.25, 0.25},
		{"top-right", 0.75, 0.25},
		{"bottom-left", 0.25, 0.75},
		{"bottom-right", 0.75, 0.75},
	}
	for _, p := range points {
		r, g, bl := averageColor(img, b.Min.X+int(float64(w)*p.fx), b.Min.Y+int(float64(h)*p.fy), 8)
		if got := classifyColor(r, g, bl); got != want[p.name] {
			t.Errorf("quadrant %s: average color (%.0f,%.0f,%.0f) classified %q, want %q", p.name, r, g, bl, got, want[p.name])
		}
	}
}
