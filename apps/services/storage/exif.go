package main

import (
	"bytes"
	"math"
	"strconv"
	"strings"
	"time"

	"github.com/rwcarlsen/goexif/exif"
	"github.com/rwcarlsen/goexif/tiff"
)

// PhotoExif is the EXIF summary returned to the web app. Every field stays in
// the JSON output (as null when absent) because PNG/WebP uploads and photos
// without EXIF are accepted as-is.
type PhotoExif struct {
	TakenAt   *string  `json:"takenAt"`
	Latitude  *float64 `json:"latitude"`
	Longitude *float64 `json:"longitude"`
	Camera    *string  `json:"camera"`
	Lens      *string  `json:"lens"`
	Focal     *string  `json:"focal"`
	Aperture  *string  `json:"aperture"`
	Shutter   *string  `json:"shutter"`
	ISO       *string  `json:"iso"`
}

// extractExif reads the EXIF summary and the EXIF orientation (1..8, default 1)
// from the original bytes before any re-encoding. Missing, unsupported
// (PNG/WebP) or corrupt EXIF never fails: it yields empty EXIF and orientation 1.
func extractExif(data []byte) (info PhotoExif, orientation int) {
	orientation = 1
	defer func() {
		// goexif parses untrusted binary structures; never let a malformed file
		// take down the upload.
		if recover() != nil {
			info = PhotoExif{}
			orientation = 1
		}
	}()

	x := decodeExifSafe(data)
	if x == nil {
		return info, orientation
	}

	if value, ok := exifNumber(x, exif.Orientation); ok && value >= 1 && value <= 8 {
		orientation = int(value)
	}

	info.TakenAt = exifTakenAt(x)
	info.Camera = exifCamera(x)
	info.Lens = exifString(x, exif.LensModel)
	info.Focal = exifFocal(x)
	info.Aperture = exifAperture(x)
	info.Shutter = exifShutter(x)
	info.ISO = exifISO(x)
	if lat, lon, err := x.LatLong(); err == nil && !math.IsNaN(lat) && !math.IsNaN(lon) {
		info.Latitude, info.Longitude = &lat, &lon
	}
	return info, orientation
}

// decodeExifSafe returns a usable *exif.Exif or nil. goexif can return a
// partially populated object alongside a non-critical error; such objects are
// still queried so files with minor EXIF quirks keep most of their metadata.
func decodeExifSafe(data []byte) (x *exif.Exif) {
	defer func() {
		if recover() != nil {
			x = nil
		}
	}()
	parsed, _ := exif.Decode(bytes.NewReader(data))
	return parsed
}

func exifTag(x *exif.Exif, name exif.FieldName) (tag *tiff.Tag, ok bool) {
	defer func() {
		if recover() != nil {
			tag, ok = nil, false
		}
	}()
	tag, err := x.Get(name)
	if err != nil || tag == nil {
		return nil, false
	}
	return tag, true
}

// exifString returns a trimmed ASCII tag value, or nil when absent/empty.
func exifString(x *exif.Exif, name exif.FieldName) *string {
	tag, ok := exifTag(x, name)
	if !ok || tag.Format() != tiff.StringVal {
		return nil
	}
	raw, err := tag.StringVal()
	if err != nil {
		return nil
	}
	value := strings.TrimSpace(strings.Trim(raw, "\x00"))
	if value == "" {
		return nil
	}
	return &value
}

// exifNumber reads a numeric tag regardless of whether the camera stored it as
// an integer (SHORT/LONG), a rational, or a float.
func exifNumber(x *exif.Exif, name exif.FieldName) (float64, bool) {
	tag, ok := exifTag(x, name)
	if !ok || tag.Count < 1 {
		return 0, false
	}
	var value float64
	switch tag.Format() {
	case tiff.IntVal:
		n, err := tag.Int64(0)
		if err != nil {
			return 0, false
		}
		value = float64(n)
	case tiff.RatVal:
		num, den, err := tag.Rat2(0)
		if err != nil || den == 0 {
			return 0, false
		}
		value = float64(num) / float64(den)
	case tiff.FloatVal:
		f, err := tag.Float(0)
		if err != nil {
			return 0, false
		}
		value = f
	default:
		return 0, false
	}
	if math.IsNaN(value) || math.IsInf(value, 0) {
		return 0, false
	}
	return value, true
}

func exifStringValue(value string) *string {
	value = strings.TrimSpace(strings.Trim(value, "\x00"))
	if value == "" {
		return nil
	}
	return &value
}

var exifTimeLayouts = []string{
	"2006:01:02 15:04:05",
	"2006-01-02 15:04:05",
}

// exifTakenAt converts DateTimeOriginal ("YYYY:MM:DD HH:MM:SS", no timezone in
// EXIF) to an ISO-8601 UTC string, matching what exifr + Date#toISOString gave.
func exifTakenAt(x *exif.Exif) *string {
	raw := exifString(x, exif.DateTimeOriginal)
	if raw == nil {
		return nil
	}
	for _, layout := range exifTimeLayouts {
		if parsed, err := time.ParseInLocation(layout, *raw, time.UTC); err == nil {
			value := parsed.UTC().Format(time.RFC3339)
			return &value
		}
	}
	return nil
}

// exifCamera combines Make and Model exactly like the old adapter:
// [Make, Model].filter(Boolean).join(' ').trim() || null.
func exifCamera(x *exif.Exif) *string {
	var parts []string
	if make := exifString(x, exif.Make); make != nil {
		parts = append(parts, *make)
	}
	if model := exifString(x, exif.Model); model != nil {
		parts = append(parts, *model)
	}
	return exifStringValue(strings.Join(parts, " "))
}

// exifFocal prefers FocalLengthIn35mmFilm over the physical FocalLength and
// renders whole millimeters ("35mm"), matching Math.round in the old adapter.
func exifFocal(x *exif.Exif) *string {
	value, ok := exifNumber(x, exif.FocalLengthIn35mmFilm)
	if !ok {
		value, ok = exifNumber(x, exif.FocalLength)
	}
	if !ok || value <= 0 {
		return nil
	}
	formatted := strconv.FormatInt(int64(math.Round(value)), 10) + "mm"
	return &formatted
}

func exifAperture(x *exif.Exif) *string {
	value, ok := exifNumber(x, exif.FNumber)
	if !ok || value <= 0 {
		return nil
	}
	formatted := "f/" + formatExifNumber(value)
	return &formatted
}

func exifShutter(x *exif.Exif) *string {
	exposure, ok := exifNumber(x, exif.ExposureTime)
	if !ok || exposure <= 0 {
		return nil
	}
	var formatted string
	if exposure < 1 {
		formatted = "1/" + strconv.FormatInt(int64(math.Round(1/exposure)), 10) + "s"
	} else {
		formatted = formatExifNumber(exposure) + "s"
	}
	return &formatted
}

func exifISO(x *exif.Exif) *string {
	value, ok := exifNumber(x, exif.ISOSpeedRatings)
	if !ok || value <= 0 {
		return nil
	}
	formatted := "ISO " + formatExifNumber(value)
	return &formatted
}

// formatExifNumber prints the shortest exact decimal without scientific notation
// (2.8 -> "2.8", 2.0 -> "2", 0.5 -> "0.5").
func formatExifNumber(value float64) string {
	return strconv.FormatFloat(value, 'f', -1, 64)
}
