package main

import (
	"bytes"
	"encoding/binary"
	"image"
	"image/color"
	"image/jpeg"
	"math"
	"os"
	"sort"
	"testing"
)

const fixturePath = "testdata/exif-orientation-6.jpg"

func readFixture(t *testing.T) []byte {
	t.Helper()
	data, err := os.ReadFile(fixturePath)
	if err != nil {
		t.Fatalf("read fixture %s: %v", fixturePath, err)
	}
	return data
}

func TestExtractExifFixture(t *testing.T) {
	info, orientation := extractExif(readFixture(t))
	if orientation != 6 {
		t.Fatalf("orientation = %d, want 6", orientation)
	}
	assertStringPtr(t, "takenAt", info.TakenAt, "2024-05-18T14:32:10Z")
	assertStringPtr(t, "camera", info.Camera, "Fujifilm X-T5")
	assertStringPtr(t, "lens", info.Lens, "XF 23mm F2 R WR")
	// FocalLengthIn35mmFilm (35) must win over the physical FocalLength (23).
	assertStringPtr(t, "focal", info.Focal, "35mm")
	assertStringPtr(t, "aperture", info.Aperture, "f/2.8")
	assertStringPtr(t, "shutter", info.Shutter, "1/250s")
	assertStringPtr(t, "iso", info.ISO, "ISO 400")
	assertFloatPtrNear(t, "latitude", info.Latitude, 31.2304, 1e-4)
	assertFloatPtrNear(t, "longitude", info.Longitude, 121.4737033, 1e-4)
}

func TestExtractExifFocalLengthFallbackAndFormats(t *testing.T) {
	raw := jpegWithExif(t,
		[]testExifEntry{testASCII(0x0110, "ILCE-7M4")}, // Model only, no Make
		[]testExifEntry{
			testRational(0x829A, [2]uint32{2, 1}),   // ExposureTime 2s
			testRational(0x829D, [2]uint32{4, 1}),   // FNumber 4 -> "f/4"
			testRational(0x8827, [2]uint32{200, 1}), // ISO stored as rational
			testRational(0x920A, [2]uint32{50, 1}),  // FocalLength 50mm, no 35mm equivalent
		},
		nil,
	)
	info, orientation := extractExif(raw)
	if orientation != 1 {
		t.Errorf("orientation = %d, want default 1", orientation)
	}
	assertStringPtr(t, "camera", info.Camera, "ILCE-7M4")
	assertStringPtr(t, "focal", info.Focal, "50mm")
	assertStringPtr(t, "aperture", info.Aperture, "f/4")
	assertStringPtr(t, "shutter", info.Shutter, "2s")
	assertStringPtr(t, "iso", info.ISO, "ISO 200")
	if info.Lens != nil {
		t.Errorf("lens = %q, want nil", *info.Lens)
	}
	if info.TakenAt != nil || info.Latitude != nil || info.Longitude != nil {
		t.Errorf("expected nil takenAt/latitude/longitude, got %+v", info)
	}
}

func TestExtractExifNumericFormatting(t *testing.T) {
	raw := jpegWithExif(t,
		[]testExifEntry{testASCII(0x010F, "Canon "), testASCII(0x0110, " EOS R5 ")},
		[]testExifEntry{
			testRational(0x829A, [2]uint32{3, 10}),   // 0.3s -> 1/3s
			testRational(0x829D, [2]uint32{14, 10}),  // f/1.4
			testShort(0x8827, 100),                   // ISO 100
			testRational(0x920A, [2]uint32{234, 10}), // 23.4mm -> rounds to 23mm
			testShort(0xA405, 35),                    // 35mm equivalent wins -> 35mm
		},
		nil,
	)
	info, _ := extractExif(raw)
	assertStringPtr(t, "camera", info.Camera, "Canon EOS R5")
	assertStringPtr(t, "focal", info.Focal, "35mm")
	assertStringPtr(t, "aperture", info.Aperture, "f/1.4")
	assertStringPtr(t, "shutter", info.Shutter, "1/3s")
	assertStringPtr(t, "iso", info.ISO, "ISO 100")

	raw = jpegWithExif(t,
		[]testExifEntry{testASCII(0x0110, "Solo Model")},
		[]testExifEntry{
			testRational(0x829A, [2]uint32{13, 10}), // 1.3s
			testShort(0xA405, 24),
		},
		nil,
	)
	info, _ = extractExif(raw)
	assertStringPtr(t, "camera", info.Camera, "Solo Model")
	assertStringPtr(t, "shutter", info.Shutter, "1.3s")
	assertStringPtr(t, "focal", info.Focal, "24mm")
}

func TestExtractExifMissingOrCorruptNeverFails(t *testing.T) {
	plainJPEG := jpegWithExif(t, nil, nil, nil)
	pngBytes := makePNG(t, 16, 16, color.NRGBA{R: 10, G: 20, B: 30, A: 255})

	for name, data := range map[string][]byte{
		"nil":          nil,
		"empty":        {},
		"garbage":      []byte("definitely not an image"),
		"png":          pngBytes,
		"jpeg-no-exif": plainJPEG,
	} {
		info, orientation := extractExif(data)
		if orientation != 1 {
			t.Errorf("%s: orientation = %d, want 1", name, orientation)
		}
		assertExifAllNil(t, name, info)
	}

	// Corrupt the TIFF magic inside the APP1 segment of the real fixture.
	fixture := readFixture(t)
	corrupt := append([]byte(nil), fixture...)
	idx := bytes.Index(corrupt, []byte("Exif\x00\x00"))
	if idx < 0 || idx+10 >= len(corrupt) {
		t.Fatalf("fixture has no EXIF APP1 segment")
	}
	copy(corrupt[idx+6:], []byte{0x58, 0x58, 0x58, 0x58}) // break "MM\x00\x2a"
	info, orientation := extractExif(corrupt)
	if orientation != 1 {
		t.Errorf("corrupt exif: orientation = %d, want 1", orientation)
	}
	assertExifAllNil(t, "corrupt-exif", info)
}

func TestExtractExifInvalidOrientationFallsBack(t *testing.T) {
	raw := jpegWithExif(t,
		[]testExifEntry{testShort(0x0112, 9), testASCII(0x010F, "Leica")},
		nil,
		nil,
	)
	info, orientation := extractExif(raw)
	if orientation != 1 {
		t.Errorf("orientation = %d, want 1 for out-of-range value", orientation)
	}
	assertStringPtr(t, "camera", info.Camera, "Leica")
}

func TestFormatExifNumber(t *testing.T) {
	cases := []struct {
		value float64
		want  string
	}{
		{2.8, "2.8"},
		{2, "2"},
		{5.6, "5.6"},
		{1.4, "1.4"},
		{11, "11"},
		{0.5, "0.5"},
		{1.3, "1.3"},
		{0.3333333333, "0.3333333333"},
	}
	for _, tc := range cases {
		if got := formatExifNumber(tc.value); got != tc.want {
			t.Errorf("formatExifNumber(%v) = %q, want %q", tc.value, got, tc.want)
		}
	}
}

func assertExifAllNil(t *testing.T, label string, info PhotoExif) {
	t.Helper()
	if info.TakenAt != nil || info.Latitude != nil || info.Longitude != nil || info.Camera != nil ||
		info.Lens != nil || info.Focal != nil || info.Aperture != nil || info.Shutter != nil || info.ISO != nil {
		t.Errorf("%s: expected all EXIF fields nil, got %+v", label, info)
	}
}

func assertStringPtr(t *testing.T, name string, got *string, want string) {
	t.Helper()
	if got == nil {
		t.Errorf("%s = nil, want %q", name, want)
		return
	}
	if *got != want {
		t.Errorf("%s = %q, want %q", name, *got, want)
	}
}

func assertFloatPtrNear(t *testing.T, name string, got *float64, want, tolerance float64) {
	t.Helper()
	if got == nil {
		t.Errorf("%s = nil, want %v", name, want)
		return
	}
	if math.Abs(*got-want) > tolerance {
		t.Errorf("%s = %v, want %v (+/- %v)", name, *got, want, tolerance)
	}
}

// --- minimal EXIF/JPEG builder for synthetic edge-case tests ---

type testExifEntry struct {
	tag   uint16
	typ   uint16
	count uint32
	data  []byte
}

func testASCII(tag uint16, s string) testExifEntry {
	data := append([]byte(s), 0)
	return testExifEntry{tag: tag, typ: 2, count: uint32(len(data)), data: data}
}

func testShort(tag uint16, v uint16) testExifEntry {
	data := make([]byte, 2)
	binary.BigEndian.PutUint16(data, v)
	return testExifEntry{tag: tag, typ: 3, count: 1, data: data}
}

func testRational(tag uint16, pairs ...[2]uint32) testExifEntry {
	data := make([]byte, 0, len(pairs)*8)
	for _, p := range pairs {
		data = binary.BigEndian.AppendUint32(data, p[0])
		data = binary.BigEndian.AppendUint32(data, p[1])
	}
	return testExifEntry{tag: tag, typ: 5, count: uint32(len(pairs)), data: data}
}

func testIFDSize(entries int) uint32 {
	if entries == 0 {
		return 0
	}
	return 2 + 12*uint32(entries) + 4
}

func encodeTestIFD(entries []testExifEntry, dataBase uint32, data *bytes.Buffer) []byte {
	sorted := append([]testExifEntry(nil), entries...)
	sort.Slice(sorted, func(i, j int) bool { return sorted[i].tag < sorted[j].tag })
	var buf bytes.Buffer
	_ = binary.Write(&buf, binary.BigEndian, uint16(len(sorted)))
	for _, e := range sorted {
		_ = binary.Write(&buf, binary.BigEndian, e.tag)
		_ = binary.Write(&buf, binary.BigEndian, e.typ)
		_ = binary.Write(&buf, binary.BigEndian, e.count)
		if len(e.data) <= 4 {
			pad := make([]byte, 4)
			copy(pad, e.data)
			buf.Write(pad)
			continue
		}
		_ = binary.Write(&buf, binary.BigEndian, dataBase+uint32(data.Len()))
		data.Write(e.data)
	}
	_ = binary.Write(&buf, binary.BigEndian, uint32(0))
	return buf.Bytes()
}

func buildTestTIFF(ifd0, exifIFD, gpsIFD []testExifEntry) []byte {
	n0 := len(ifd0)
	if len(exifIFD) > 0 {
		n0++
	}
	if len(gpsIFD) > 0 {
		n0++
	}
	ifd0Offset := uint32(8)
	exifOffset := ifd0Offset + testIFDSize(n0)
	gpsOffset := exifOffset + testIFDSize(len(exifIFD))
	dataBase := gpsOffset + testIFDSize(len(gpsIFD))

	entries0 := append([]testExifEntry(nil), ifd0...)
	if len(exifIFD) > 0 {
		val := make([]byte, 4)
		binary.BigEndian.PutUint32(val, exifOffset)
		entries0 = append(entries0, testExifEntry{tag: 0x8769, typ: 4, count: 1, data: val})
	}
	if len(gpsIFD) > 0 {
		val := make([]byte, 4)
		binary.BigEndian.PutUint32(val, gpsOffset)
		entries0 = append(entries0, testExifEntry{tag: 0x8825, typ: 4, count: 1, data: val})
	}

	var data bytes.Buffer
	var tiff bytes.Buffer
	tiff.WriteString("MM\x00\x2a")
	_ = binary.Write(&tiff, binary.BigEndian, uint32(8))
	tiff.Write(encodeTestIFD(entries0, dataBase, &data))
	if len(exifIFD) > 0 {
		tiff.Write(encodeTestIFD(exifIFD, dataBase, &data))
	}
	if len(gpsIFD) > 0 {
		tiff.Write(encodeTestIFD(gpsIFD, dataBase, &data))
	}
	tiff.Write(data.Bytes())
	return tiff.Bytes()
}

// jpegWithExif encodes a tiny JPEG and, when any IFD is non-empty, prepends an
// EXIF APP1 segment built from the supplied entries.
func jpegWithExif(t *testing.T, ifd0, exifIFD, gpsIFD []testExifEntry) []byte {
	t.Helper()
	img := image.NewRGBA(image.Rect(0, 0, 16, 16))
	for i := range img.Pix {
		img.Pix[i] = 0x80
	}
	var plain bytes.Buffer
	if err := jpeg.Encode(&plain, img, &jpeg.Options{Quality: 80}); err != nil {
		t.Fatalf("encode jpeg: %v", err)
	}
	if len(ifd0) == 0 && len(exifIFD) == 0 && len(gpsIFD) == 0 {
		return plain.Bytes()
	}

	payload := append([]byte("Exif\x00\x00"), buildTestTIFF(ifd0, exifIFD, gpsIFD)...)
	var out bytes.Buffer
	out.Write(plain.Bytes()[:2])
	out.Write([]byte{0xFF, 0xE1})
	_ = binary.Write(&out, binary.BigEndian, uint16(len(payload)+2))
	out.Write(payload)
	out.Write(plain.Bytes()[2:])
	return out.Bytes()
}
