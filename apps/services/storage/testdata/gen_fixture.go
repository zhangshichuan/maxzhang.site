//go:build ignore

// gen_fixture generates testdata/exif-orientation-6.jpg: a 1200x800 JPEG made of
// four colored quadrants plus a hand-built EXIF APP1 segment (camera, lens,
// exposure, ISO, GPS and Orientation=6). It only uses the standard library.
//
// Run from apps/services/storage: go run testdata/gen_fixture.go
package main

import (
	"bytes"
	"encoding/binary"
	"fmt"
	"image"
	"image/color"
	"image/jpeg"
	"os"
	"path/filepath"
	"sort"
)

const (
	fixtureWidth  = 1200
	fixtureHeight = 800
)

// TIFF data types used below.
const (
	typeByte     = 1
	typeASCII    = 2
	typeShort    = 3
	typeLong     = 4
	typeRational = 5
)

type ifdEntry struct {
	tag   uint16
	typ   uint16
	count uint32
	data  []byte
}

func ascii(s string) []byte { return append([]byte(s), 0) }

func short(v uint16) []byte {
	b := make([]byte, 2)
	binary.BigEndian.PutUint16(b, v)
	return b
}

func long(v uint32) []byte {
	b := make([]byte, 4)
	binary.BigEndian.PutUint32(b, v)
	return b
}

func rationals(pairs ...[2]uint32) []byte {
	b := make([]byte, 0, len(pairs)*8)
	for _, p := range pairs {
		b = binary.BigEndian.AppendUint32(b, p[0])
		b = binary.BigEndian.AppendUint32(b, p[1])
	}
	return b
}

func ifdSize(entries int) uint32 {
	return 2 + 12*uint32(entries) + 4
}

// buildIFD serialises one big-endian IFD. Values longer than four bytes are
// appended to data; dataBase is the absolute TIFF offset where data starts.
func buildIFD(entries []ifdEntry, dataBase uint32, data *bytes.Buffer) []byte {
	sort.Slice(entries, func(i, j int) bool { return entries[i].tag < entries[j].tag })
	var buf bytes.Buffer
	_ = binary.Write(&buf, binary.BigEndian, uint16(len(entries)))
	for _, e := range entries {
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
	_ = binary.Write(&buf, binary.BigEndian, uint32(0)) // no next IFD
	return buf.Bytes()
}

func buildTIFF() []byte {
	const (
		ifd0Entries = 5
		exifEntries = 7
		gpsEntries  = 5
	)
	ifd0Offset := uint32(8)
	exifOffset := ifd0Offset + ifdSize(ifd0Entries)
	gpsOffset := exifOffset + ifdSize(exifEntries)
	dataBase := gpsOffset + ifdSize(gpsEntries)

	var data bytes.Buffer

	ifd0 := buildIFD([]ifdEntry{
		{0x010F, typeASCII, uint32(len(ascii("Fujifilm"))), ascii("Fujifilm")},
		{0x0110, typeASCII, uint32(len(ascii("X-T5"))), ascii("X-T5")},
		{0x0112, typeShort, 1, short(6)}, // Orientation: rotate 90 CW to display
		{0x8769, typeLong, 1, long(exifOffset)},
		{0x8825, typeLong, 1, long(gpsOffset)},
	}, dataBase, &data)

	exifIFD := buildIFD([]ifdEntry{
		{0x829A, typeRational, 1, rationals([2]uint32{1, 250})}, // ExposureTime 1/250
		{0x829D, typeRational, 1, rationals([2]uint32{28, 10})}, // FNumber 2.8
		{0x8827, typeShort, 1, short(400)},                      // ISOSpeedRatings 400
		{0x9003, typeASCII, uint32(len(ascii("2024:05:18 14:32:10"))), ascii("2024:05:18 14:32:10")},
		{0x920A, typeRational, 1, rationals([2]uint32{23, 1})}, // FocalLength 23mm
		{0xA405, typeShort, 1, short(35)},                      // FocalLengthIn35mmFilm 35
		{0xA434, typeASCII, uint32(len(ascii("XF 23mm F2 R WR"))), ascii("XF 23mm F2 R WR")},
	}, dataBase, &data)

	gpsIFD := buildIFD([]ifdEntry{
		{0x0000, typeByte, 4, []byte{2, 3, 0, 0}},                                                       // GPSVersionID
		{0x0001, typeASCII, uint32(len(ascii("N"))), ascii("N")},                                        // GPSLatitudeRef
		{0x0002, typeRational, 3, rationals([2]uint32{31, 1}, [2]uint32{13, 1}, [2]uint32{4944, 100})},  // 31.2304
		{0x0003, typeASCII, uint32(len(ascii("E"))), ascii("E")},                                        // GPSLongitudeRef
		{0x0004, typeRational, 3, rationals([2]uint32{121, 1}, [2]uint32{28, 1}, [2]uint32{2533, 100})}, // 121.4737033
	}, dataBase, &data)

	var tiff bytes.Buffer
	tiff.WriteString("MM\x00\x2a") // big-endian TIFF magic
	_ = binary.Write(&tiff, binary.BigEndian, uint32(8))
	tiff.Write(ifd0)
	tiff.Write(exifIFD)
	tiff.Write(gpsIFD)
	tiff.Write(data.Bytes())

	if got, want := uint32(tiff.Len()), dataBase+uint32(data.Len()); got != want {
		panic(fmt.Sprintf("TIFF layout mismatch: got %d bytes, want %d", got, want))
	}
	return tiff.Bytes()
}

func buildImage() image.Image {
	img := image.NewRGBA(image.Rect(0, 0, fixtureWidth, fixtureHeight))
	quadrants := [4]color.RGBA{
		{220, 40, 40, 255},  // top-left: red
		{40, 190, 60, 255},  // top-right: green
		{40, 70, 210, 255},  // bottom-left: blue
		{235, 215, 40, 255}, // bottom-right: yellow
	}
	for y := 0; y < fixtureHeight; y++ {
		for x := 0; x < fixtureWidth; x++ {
			q := 0
			if x >= fixtureWidth/2 {
				q = 1
			}
			if y >= fixtureHeight/2 {
				q += 2
			}
			img.SetRGBA(x, y, quadrants[q])
		}
	}
	return img
}

func main() {
	var jpg bytes.Buffer
	if err := jpeg.Encode(&jpg, buildImage(), &jpeg.Options{Quality: 90}); err != nil {
		panic(err)
	}
	plain := jpg.Bytes()

	tiff := buildTIFF()
	payload := append([]byte("Exif\x00\x00"), tiff...)
	if len(payload)+2 > 0xFFFF {
		panic("EXIF payload too large for one APP1 segment")
	}

	var app1 bytes.Buffer
	app1.Write([]byte{0xFF, 0xE1})
	_ = binary.Write(&app1, binary.BigEndian, uint16(len(payload)+2))
	app1.Write(payload)

	var out bytes.Buffer
	out.Write(plain[:2]) // SOI
	out.Write(app1.Bytes())
	out.Write(plain[2:])

	target := filepath.Join("testdata", "exif-orientation-6.jpg")
	if err := os.MkdirAll("testdata", 0o755); err != nil {
		panic(err)
	}
	if err := os.WriteFile(target, out.Bytes(), 0o644); err != nil {
		panic(err)
	}
	fmt.Printf("wrote %s (%d bytes, JPEG %d bytes, EXIF payload %d bytes)\n", target, out.Len(), len(plain), len(payload))
}
