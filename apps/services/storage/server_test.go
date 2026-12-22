package main

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"image/color"
	"io"
	"io/fs"
	"log"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"sync"
	"testing"
)

const testAPIKey = "test-storage-key"

var (
	keyPattern     = regexp.MustCompile(`^photos/([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})/([0-9]+)-(large|thumb)\.webp$`)
	anyLargeKeyPat = regexp.MustCompile(`^photos/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/[0-9]+-large\.webp$`)
)

type uploadFile struct {
	field    string
	filename string
	data     []byte
}

type testEnv struct {
	server   *Server
	http     *httptest.Server
	provider *LocalProvider
	dir      string
	cfg      Config
}

func newTestEnv(t *testing.T, mutate func(*Config)) *testEnv {
	t.Helper()
	dir := t.TempDir()
	cfg := Config{
		Port:             "0",
		APIKey:           testAPIKey,
		MaxPhotosPerWork: 10,
		MaxPhotoBytes:    50 * 1024 * 1024,
		Provider:         "local",
		PhotosDir:        dir,
		PublicBaseURL:    "http://localhost:9001/files",
	}
	if mutate != nil {
		mutate(&cfg)
	}
	provider, err := NewLocalProvider(cfg.PhotosDir, cfg.PublicBaseURL)
	if err != nil {
		t.Fatalf("NewLocalProvider: %v", err)
	}
	srv := NewServer(cfg, provider, log.New(io.Discard, "", 0))
	ts := httptest.NewServer(srv)
	t.Cleanup(ts.Close)
	return &testEnv{server: srv, http: ts, provider: provider, dir: cfg.PhotosDir, cfg: cfg}
}

func buildMultipart(t *testing.T, fields map[string]string, files []uploadFile) (body []byte, contentType string) {
	t.Helper()
	var buf bytes.Buffer
	w := multipart.NewWriter(&buf)
	for name, value := range fields {
		if err := w.WriteField(name, value); err != nil {
			t.Fatalf("write field: %v", err)
		}
	}
	for _, f := range files {
		field := f.field
		if field == "" {
			field = "files"
		}
		part, err := w.CreateFormFile(field, f.filename)
		if err != nil {
			t.Fatalf("create form file: %v", err)
		}
		if _, err := part.Write(f.data); err != nil {
			t.Fatalf("write form file: %v", err)
		}
	}
	if err := w.Close(); err != nil {
		t.Fatalf("close multipart writer: %v", err)
	}
	return buf.Bytes(), w.FormDataContentType()
}

func (e *testEnv) do(t *testing.T, method, path string, headers map[string]string, body []byte) (*http.Response, []byte) {
	t.Helper()
	var reader io.Reader
	if body != nil {
		reader = bytes.NewReader(body)
	}
	req, err := http.NewRequest(method, e.http.URL+path, reader)
	if err != nil {
		t.Fatalf("new request: %v", err)
	}
	for k, v := range headers {
		req.Header.Set(k, v)
	}
	resp, err := e.http.Client().Do(req)
	if err != nil {
		t.Fatalf("%s %s: %v", method, path, err)
	}
	defer resp.Body.Close()
	data, err := io.ReadAll(resp.Body)
	if err != nil {
		t.Fatalf("read response body: %v", err)
	}
	return resp, data
}

func authHeaders(apiKey string) map[string]string {
	return map[string]string{"x-storage-key": apiKey}
}

func (e *testEnv) upload(t *testing.T, files []uploadFile, fields map[string]string) (*http.Response, []byte) {
	t.Helper()
	body, ct := buildMultipart(t, fields, files)
	return e.do(t, http.MethodPost, "/uploads", map[string]string{
		"x-storage-key": e.cfg.APIKey,
		"Content-Type":  ct,
	}, body)
}

func listFiles(t *testing.T, root string) []string {
	t.Helper()
	var files []string
	err := filepath.WalkDir(root, func(path string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		if !d.IsDir() {
			files = append(files, path)
		}
		return nil
	})
	if err != nil {
		t.Fatalf("walk %s: %v", root, err)
	}
	return files
}

func assertErrorJSON(t *testing.T, resp *http.Response, body []byte, wantStatus int, wantContains string) {
	t.Helper()
	if resp.StatusCode != wantStatus {
		t.Errorf("%s %s: status = %d, want %d (body=%s)", resp.Request.Method, resp.Request.URL.Path, resp.StatusCode, wantStatus, body)
	}
	if ct := resp.Header.Get("Content-Type"); !strings.HasPrefix(ct, "application/json") {
		t.Errorf("error response Content-Type = %q, want application/json", ct)
	}
	var payload errorResponse
	if err := json.Unmarshal(body, &payload); err != nil {
		t.Errorf("error response is not JSON (%v): %s", err, body)
		return
	}
	if payload.Error == "" {
		t.Errorf("error response has an empty error message: %s", body)
	}
	if wantContains != "" && !strings.Contains(payload.Error, wantContains) {
		t.Errorf("error message = %q, want it to contain %q", payload.Error, wantContains)
	}
}

func TestHealthzIsPublic(t *testing.T) {
	env := newTestEnv(t, nil)
	resp, body := env.do(t, http.MethodGet, "/healthz", nil, nil)
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("GET /healthz status = %d, want 200 (body=%s)", resp.StatusCode, body)
	}
	if ct := resp.Header.Get("Content-Type"); !strings.HasPrefix(ct, "application/json") {
		t.Errorf("Content-Type = %q, want application/json", ct)
	}
	if strings.TrimSpace(string(body)) != `{"ok":true,"provider":"local"}` {
		t.Errorf("body = %s, want {\"ok\":true,\"provider\":\"local\"}", body)
	}
}

func TestProtectedRoutesRequireAPIKey(t *testing.T) {
	env := newTestEnv(t, nil)
	routes := []struct {
		name      string
		method    string
		path      string
		body      []byte
		ct        string
		wantAfter int
	}{
		{"upload", http.MethodPost, "/uploads", nil, "", http.StatusBadRequest},
		{"read file", http.MethodGet, "/files/photos/some-id/0-large.webp", nil, "", http.StatusNotFound},
		{"delete objects", http.MethodDelete, "/objects", []byte(`{"keys":[]}`), "application/json", http.StatusOK},
		{"unknown route", http.MethodGet, "/unknown", nil, "", http.StatusNotFound},
	}
	for _, rt := range routes {
		makeHeaders := func(key string) map[string]string {
			h := map[string]string{}
			if key != "" {
				h["x-storage-key"] = key
			}
			if rt.ct != "" {
				h["Content-Type"] = rt.ct
			}
			return h
		}

		resp, body := env.do(t, rt.method, rt.path, makeHeaders(""), rt.body)
		assertErrorJSON(t, resp, body, http.StatusUnauthorized, "invalid storage api key")

		resp, body = env.do(t, rt.method, rt.path, makeHeaders("wrong-key"), rt.body)
		assertErrorJSON(t, resp, body, http.StatusUnauthorized, "invalid storage api key")

		resp, body = env.do(t, rt.method, rt.path, makeHeaders(testAPIKey), rt.body)
		if resp.StatusCode != rt.wantAfter {
			t.Errorf("%s with valid key: status = %d, want %d (body=%s)", rt.name, resp.StatusCode, rt.wantAfter, body)
		}
	}

	// A header that is a prefix of the key must not pass.
	resp, body := env.do(t, http.MethodGet, "/files/photos/some-id/0-large.webp", authHeaders("test-storage"), nil)
	assertErrorJSON(t, resp, body, http.StatusUnauthorized, "")
}

func TestAuthFailsClosedWhenKeyUnset(t *testing.T) {
	env := newTestEnv(t, func(c *Config) { c.APIKey = "" })

	// Health check stays public and reports the provider.
	resp, body := env.do(t, http.MethodGet, "/healthz", nil, nil)
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("GET /healthz with empty STORAGE_API_KEY: status = %d, want 200", resp.StatusCode)
	}
	var health healthResponse
	if err := json.Unmarshal(body, &health); err != nil || !health.OK || health.Provider != "local" {
		t.Errorf("health body = %s, want ok=true provider=local", body)
	}

	smallPNG := makePNG(t, 16, 16, color.NRGBA{R: 1, G: 2, B: 3, A: 255})
	uploadBody, uploadCT := buildMultipart(t, nil, []uploadFile{{filename: "a.png", data: smallPNG}})

	protected := []struct {
		name   string
		method string
		path   string
		body   []byte
		ct     string
	}{
		{"upload", http.MethodPost, "/uploads", uploadBody, uploadCT},
		{"read file", http.MethodGet, "/files/photos/some-id/0-large.webp", nil, ""},
		{"delete objects", http.MethodDelete, "/objects", []byte(`{"keys":["photos/some-id/0-large.webp"]}`), "application/json"},
		{"unknown route", http.MethodGet, "/whatever", nil, ""},
	}
	for _, rt := range protected {
		for _, key := range []string{"", "anything", " "} {
			headers := map[string]string{}
			if key != "" {
				headers["x-storage-key"] = key
			}
			if rt.ct != "" {
				headers["Content-Type"] = rt.ct
			}
			resp, body := env.do(t, rt.method, rt.path, headers, rt.body)
			assertErrorJSON(t, resp, body, http.StatusServiceUnavailable, "not configured")
		}
	}
	if files := listFiles(t, env.dir); len(files) != 0 {
		t.Errorf("fail-closed upload wrote files: %v", files)
	}
}

func TestUploadReadDeleteFlow(t *testing.T) {
	env := newTestEnv(t, nil)
	fixture := readFixture(t)
	smallPNG := makePNG(t, 640, 480, color.NRGBA{R: 30, G: 120, B: 220, A: 255})

	resp, body := env.upload(t, []uploadFile{
		{filename: "oriented.jpg", data: fixture},
		{filename: "flat.png", data: smallPNG},
	}, map[string]string{"caption": "ignored text field"})
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("POST /uploads status = %d, want 200 (body=%s)", resp.StatusCode, body)
	}

	var out uploadResponse
	if err := json.Unmarshal(body, &out); err != nil {
		t.Fatalf("decode upload response: %v (body=%s)", err, body)
	}
	if out.Provider != "local" {
		t.Errorf("provider = %q, want local", out.Provider)
	}
	if len(out.Photos) != 2 {
		t.Fatalf("photos = %d, want 2 (body=%s)", len(out.Photos), body)
	}

	p0, p1 := out.Photos[0], out.Photos[1]
	id0 := uuidOfKey(t, p0.Large.Key)
	id1 := uuidOfKey(t, p1.Large.Key)
	if id0 != id1 {
		t.Errorf("photos should share one uuid prefix: %s vs %s", id0, id1)
	}
	wantKeys := []struct{ got, want string }{
		{p0.Large.Key, "photos/" + id0 + "/0-large.webp"},
		{p0.Thumb.Key, "photos/" + id0 + "/0-thumb.webp"},
		{p1.Large.Key, "photos/" + id0 + "/1-large.webp"},
		{p1.Thumb.Key, "photos/" + id0 + "/1-thumb.webp"},
	}
	for _, k := range wantKeys {
		if k.got != k.want {
			t.Errorf("object key = %q, want %q", k.got, k.want)
		}
	}

	// Every stored object reports url/size/contentType and exists on disk with matching bytes.
	objects := []StoredObject{p0.Large, p0.Thumb, p1.Large, p1.Thumb}
	diskBytes := map[string][]byte{}
	for _, obj := range objects {
		if want := "http://localhost:9001/files/" + obj.Key; obj.URL != want {
			t.Errorf("%s: url = %q, want %q", obj.Key, obj.URL, want)
		}
		if obj.ContentType != "image/webp" {
			t.Errorf("%s: contentType = %q, want image/webp", obj.Key, obj.ContentType)
		}
		if obj.Size <= 0 {
			t.Errorf("%s: size = %d, want > 0", obj.Key, obj.Size)
		}
		data, err := os.ReadFile(filepath.Join(env.dir, filepath.FromSlash(obj.Key)))
		if err != nil {
			t.Fatalf("%s: not written under PHOTOS_DIR: %v", obj.Key, err)
		}
		if len(data) != obj.Size {
			t.Errorf("%s: size = %d, on-disk bytes = %d", obj.Key, obj.Size, len(data))
		}
		diskBytes[obj.Key] = data
	}
	if files := listFiles(t, env.dir); len(files) != 4 {
		t.Errorf("PHOTOS_DIR holds %d files, want 4: %v", len(files), files)
	}

	// Photo 0 (orientation 6 fixture): 800x1200, full EXIF summary.
	if p0.Width != 800 || p0.Height != 1200 {
		t.Errorf("photo 0 size = %dx%d, want 800x1200", p0.Width, p0.Height)
	}
	assertStringPtr(t, "photo 0 takenAt", p0.Exif.TakenAt, "2024-05-18T14:32:10Z")
	assertStringPtr(t, "photo 0 camera", p0.Exif.Camera, "Fujifilm X-T5")
	assertStringPtr(t, "photo 0 lens", p0.Exif.Lens, "XF 23mm F2 R WR")
	assertStringPtr(t, "photo 0 focal", p0.Exif.Focal, "35mm")
	assertStringPtr(t, "photo 0 aperture", p0.Exif.Aperture, "f/2.8")
	assertStringPtr(t, "photo 0 shutter", p0.Exif.Shutter, "1/250s")
	assertStringPtr(t, "photo 0 iso", p0.Exif.ISO, "ISO 400")
	assertFloatPtrNear(t, "photo 0 latitude", p0.Exif.Latitude, 31.2304, 1e-4)
	assertFloatPtrNear(t, "photo 0 longitude", p0.Exif.Longitude, 121.4737033, 1e-4)

	// Photo 1 (PNG without EXIF): 640x480, every EXIF key present and null.
	if p1.Width != 640 || p1.Height != 480 {
		t.Errorf("photo 1 size = %dx%d, want 640x480", p1.Width, p1.Height)
	}
	assertExifAllNil(t, "photo 1", p1.Exif)
	var rawShape struct {
		Photos []struct {
			Exif map[string]any `json:"exif"`
		} `json:"photos"`
	}
	if err := json.Unmarshal(body, &rawShape); err != nil {
		t.Fatalf("decode raw response: %v", err)
	}
	exifKeys := []string{"takenAt", "latitude", "longitude", "camera", "lens", "focal", "aperture", "shutter", "iso"}
	for _, k := range exifKeys {
		v, ok := rawShape.Photos[1].Exif[k]
		if !ok {
			t.Errorf("PNG photo exif is missing key %q", k)
		} else if v != nil {
			t.Errorf("PNG photo exif[%q] = %v, want null", k, v)
		}
	}
	if v, ok := rawShape.Photos[0].Exif["camera"]; !ok || v != "Fujifilm X-T5" {
		t.Errorf("JPEG photo exif.camera = %v (present=%v), want Fujifilm X-T5", v, ok)
	}

	// GET /files/{key} serves the stored WebP bytes.
	wantDims := map[string][2]int{
		p0.Large.Key: {800, 1200},
		p0.Thumb.Key: {533, 800},
		p1.Large.Key: {640, 480},
		p1.Thumb.Key: {640, 480},
	}
	for key, dims := range wantDims {
		resp, body := env.do(t, http.MethodGet, "/files/"+key, authHeaders(testAPIKey), nil)
		if resp.StatusCode != http.StatusOK {
			t.Errorf("GET /files/%s status = %d, want 200 (body=%s)", key, resp.StatusCode, body)
			continue
		}
		if ct := resp.Header.Get("Content-Type"); ct != "image/webp" {
			t.Errorf("GET /files/%s Content-Type = %q, want image/webp", key, ct)
		}
		if !bytes.Equal(body, diskBytes[key]) {
			t.Errorf("GET /files/%s body differs from the file on disk", key)
		}
		if b := decodeWebPImage(t, body).Bounds(); b.Dx() != dims[0] || b.Dy() != dims[1] {
			t.Errorf("GET /files/%s decoded size = %dx%d, want %dx%d", key, b.Dx(), b.Dy(), dims[0], dims[1])
		}
	}

	// Bad keys and traversal attempts are 404.
	badPaths := []string{
		"/files/",
		"/files/photos/" + id0 + "/0-large.jpg",
		"/files/photos/" + id0 + "/0-large.webp.png",
		"/files/photos/" + id0 + "/x-large.webp",
		"/files/photos/" + id0 + "/0-large.webp/extra",
		"/files/photos/" + id0 + "/0-original.webp",
		"/files/photos/" + id0 + "/0-large.webp%00",
		"/files/photos/does-not-exist/0-large.webp",
		"/files/photos/%2e%2e%2f%2e%2e%2fsecret/0-large.webp",
		"/files/photos/..%2f" + id0 + "/0-large.webp",
		"/files/photos/" + id0 + "/../0-large.webp",
		"/files/etc/passwd",
		"/files/photos/abc/0-large.webp",
	}
	for _, p := range badPaths {
		resp, body := env.do(t, http.MethodGet, p, authHeaders(testAPIKey), nil)
		if resp.StatusCode != http.StatusNotFound {
			t.Errorf("GET %s status = %d, want 404 (body=%s)", p, resp.StatusCode, body)
		}
	}

	// DELETE /objects validation.
	for name, raw := range map[string]string{
		"malformed":        `{"keys":`,
		"wrong keys type":  `{"keys":"photos/x/0-large.webp"}`,
		"non-string key":   `{"keys":[1,2]}`,
		"top-level array":  `["photos/x/0-large.webp"]`,
		"trailing garbage": `{"keys":[]} trailing`,
		"empty body":       ``,
	} {
		resp, body := env.do(t, http.MethodDelete, "/objects", map[string]string{"x-storage-key": testAPIKey, "Content-Type": "application/json"}, []byte(raw))
		assertErrorJSON(t, resp, body, http.StatusBadRequest, "JSON")
		_ = name
	}

	// Too many keys (> 100) is rejected; exactly 100 is accepted.
	manyKeys := func(n int) []byte {
		keys := make([]string, n)
		for i := range keys {
			keys[i] = fmt.Sprintf("photos/missing/%d-large.webp", i)
		}
		payload, _ := json.Marshal(map[string][]string{"keys": keys})
		return payload
	}
	resp, body = env.do(t, http.MethodDelete, "/objects", map[string]string{"x-storage-key": testAPIKey, "Content-Type": "application/json"}, manyKeys(101))
	assertErrorJSON(t, resp, body, http.StatusBadRequest, "too many keys")
	resp, body = env.do(t, http.MethodDelete, "/objects", map[string]string{"x-storage-key": testAPIKey, "Content-Type": "application/json"}, manyKeys(100))
	if resp.StatusCode != http.StatusOK || strings.TrimSpace(string(body)) != `{"deleted":100}` {
		t.Errorf("DELETE 100 keys: status = %d body = %s, want 200 {\"deleted\":100}", resp.StatusCode, body)
	}
	for _, raw := range []string{`{"keys":[]}`, `{}`, `{"keys":null}`} {
		resp, body := env.do(t, http.MethodDelete, "/objects", map[string]string{"x-storage-key": testAPIKey, "Content-Type": "application/json"}, []byte(raw))
		if resp.StatusCode != http.StatusOK || strings.TrimSpace(string(body)) != `{"deleted":0}` {
			t.Errorf("DELETE %s: status = %d body = %s, want 200 {\"deleted\":0}", raw, resp.StatusCode, body)
		}
	}

	// DELETE /objects removes the real objects and counts every key.
	delKeys := append([]string{}, p0.Large.Key, p0.Thumb.Key, p1.Large.Key, p1.Thumb.Key)
	delKeys = append(delKeys, "photos/missing-id/0-large.webp")
	delPayload, _ := json.Marshal(map[string][]string{"keys": delKeys})
	resp, body = env.do(t, http.MethodDelete, "/objects", map[string]string{"x-storage-key": testAPIKey, "Content-Type": "application/json"}, delPayload)
	if resp.StatusCode != http.StatusOK || strings.TrimSpace(string(body)) != `{"deleted":5}` {
		t.Fatalf("DELETE /objects: status = %d body = %s, want 200 {\"deleted\":5}", resp.StatusCode, body)
	}
	if files := listFiles(t, env.dir); len(files) != 0 {
		t.Errorf("files remain after DELETE /objects: %v", files)
	}
	resp, body = env.do(t, http.MethodGet, "/files/"+p0.Large.Key, authHeaders(testAPIKey), nil)
	assertErrorJSON(t, resp, body, http.StatusNotFound, "object not found")
}

func uuidOfKey(t *testing.T, key string) string {
	t.Helper()
	m := keyPattern.FindStringSubmatch(key)
	if m == nil {
		t.Fatalf("key %q does not match photos/{uuid}/{index}-{large|thumb}.webp", key)
	}
	return m[1]
}

func TestUploadInputErrors(t *testing.T) {
	env := newTestEnv(t, nil)
	smallPNG := makePNG(t, 24, 24, color.NRGBA{R: 200, G: 100, B: 50, A: 255})

	jsonHeaders := map[string]string{"x-storage-key": testAPIKey, "Content-Type": "application/json"}
	resp, body := env.do(t, http.MethodPost, "/uploads", jsonHeaders, []byte(`{}`))
	assertErrorJSON(t, resp, body, http.StatusBadRequest, "multipart")

	resp, body = env.do(t, http.MethodPost, "/uploads", authHeaders(testAPIKey), nil)
	assertErrorJSON(t, resp, body, http.StatusBadRequest, "multipart")

	cases := []struct {
		name   string
		fields map[string]string
		files  []uploadFile
		want   string
	}{
		{"empty multipart", nil, nil, "no files uploaded"},
		{"only text fields", map[string]string{"caption": "hello", "files": "just text"}, nil, "no files uploaded"},
		{"file under wrong field", nil, []uploadFile{{field: "file", filename: "a.png", data: smallPNG}}, "no files uploaded"},
		{"zero-length filename", nil, []uploadFile{{field: "files", filename: "", data: smallPNG}}, "no files uploaded"},
	}
	for _, tc := range cases {
		resp, body := env.upload(t, tc.files, tc.fields)
		assertErrorJSON(t, resp, body, http.StatusBadRequest, tc.want)
		if files := listFiles(t, env.dir); len(files) != 0 {
			t.Errorf("%s: wrote files %v", tc.name, files)
		}
	}

	// A file that is not a decodable image fails mid-upload with 500 and leaves nothing behind.
	resp, body = env.upload(t, []uploadFile{{filename: "broken.jpg", data: []byte("this is not an image")}}, nil)
	assertErrorJSON(t, resp, body, http.StatusInternalServerError, "decode image")
	if files := listFiles(t, env.dir); len(files) != 0 {
		t.Errorf("corrupt upload left files behind: %v", files)
	}

	// Bad multipart syntax is a 400.
	resp, body = env.do(t, http.MethodPost, "/uploads", map[string]string{
		"x-storage-key": testAPIKey,
		"Content-Type":  "multipart/form-data; boundary=xyz",
	}, []byte("--xyz\r\nthis is not a valid part"))
	assertErrorJSON(t, resp, body, http.StatusBadRequest, "")
}

func TestUploadLimits(t *testing.T) {
	// Too many files: the 3rd file exceeds MAX_PHOTOS_PER_WORK=2 and the first two
	// processed photos are rolled back.
	env := newTestEnv(t, func(c *Config) { c.MaxPhotosPerWork = 2 })
	three := []uploadFile{
		{filename: "a.png", data: makePNG(t, 32, 32, color.NRGBA{R: 255, A: 255})},
		{filename: "b.png", data: makePNG(t, 32, 32, color.NRGBA{G: 255, A: 255})},
		{filename: "c.png", data: makePNG(t, 32, 32, color.NRGBA{B: 255, A: 255})},
	}
	resp, body := env.upload(t, three, nil)
	assertErrorJSON(t, resp, body, http.StatusBadRequest, "too many files")
	if files := listFiles(t, env.dir); len(files) != 0 {
		t.Errorf("too-many-files upload did not roll back written objects: %v", files)
	}

	// Exactly the limit succeeds.
	resp, body = env.upload(t, three[:2], nil)
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("upload at limit: status = %d, want 200 (body=%s)", resp.StatusCode, body)
	}
	var okOut uploadResponse
	if err := json.Unmarshal(body, &okOut); err != nil || len(okOut.Photos) != 2 {
		t.Fatalf("upload at limit: photos = %d, err = %v", len(okOut.Photos), err)
	}

	// Oversized single file.
	pngBytes := makePNG(t, 32, 32, color.NRGBA{R: 10, G: 200, B: 10, A: 255})
	fixture := readFixture(t)
	if len(pngBytes) >= 1024 || len(fixture) <= 1024 {
		t.Fatalf("test assumptions broken: png=%d bytes, fixture=%d bytes", len(pngBytes), len(fixture))
	}
	envSmall := newTestEnv(t, func(c *Config) { c.MaxPhotoBytes = 1024 })
	resp, body = envSmall.upload(t, []uploadFile{{filename: "big.jpg", data: fixture}}, nil)
	assertErrorJSON(t, resp, body, http.StatusBadRequest, "file too large")
	if files := listFiles(t, envSmall.dir); len(files) != 0 {
		t.Errorf("oversized upload wrote files: %v", files)
	}

	// Valid file first, oversized second: the 400 must still roll back the first photo's objects.
	resp, body = envSmall.upload(t, []uploadFile{
		{filename: "ok.png", data: pngBytes},
		{filename: "big.jpg", data: fixture},
	}, nil)
	assertErrorJSON(t, resp, body, http.StatusBadRequest, "file too large")
	if files := listFiles(t, envSmall.dir); len(files) != 0 {
		t.Errorf("mixed valid/oversized upload did not roll back: %v", files)
	}

	// Boundary: a file exactly at MAX_PHOTO_BYTES is accepted, one byte over is rejected.
	envExact := newTestEnv(t, func(c *Config) { c.MaxPhotoBytes = int64(len(pngBytes)) })
	resp, body = envExact.upload(t, []uploadFile{{filename: "exact.png", data: pngBytes}}, nil)
	if resp.StatusCode != http.StatusOK {
		t.Errorf("upload exactly at MAX_PHOTO_BYTES: status = %d, want 200 (body=%s)", resp.StatusCode, body)
	}
	envOver := newTestEnv(t, func(c *Config) { c.MaxPhotoBytes = int64(len(pngBytes)) - 1 })
	resp, body = envOver.upload(t, []uploadFile{{filename: "over.png", data: pngBytes}}, nil)
	assertErrorJSON(t, resp, body, http.StatusBadRequest, "file too large")

	// The whole-body MaxBytesReader cap stops a huge form field that is not a photo.
	envBody := newTestEnv(t, func(c *Config) {
		c.MaxPhotosPerWork = 1
		c.MaxPhotoBytes = 1024
	})
	hugeField := strings.Repeat("A", 2<<20)
	hugeBody, hugeCT := buildMultipart(t, map[string]string{"notes": hugeField}, nil)
	resp, body = envBody.do(t, http.MethodPost, "/uploads", map[string]string{
		"x-storage-key": testAPIKey,
		"Content-Type":  hugeCT,
	}, hugeBody)
	assertErrorJSON(t, resp, body, http.StatusBadRequest, "too large")
}

func TestUploadCleanupOnProviderFailure(t *testing.T) {
	cases := []struct {
		name        string
		files       int
		failPutAt   int
		deleteErr   error
		wantStored  int
		wantDeleted int
	}{
		{name: "first put fails", files: 1, failPutAt: 1, wantStored: 0, wantDeleted: 1},
		{name: "second put (thumb) fails", files: 1, failPutAt: 2, wantStored: 0, wantDeleted: 2},
		{name: "third put (second file large) fails", files: 2, failPutAt: 3, wantStored: 0, wantDeleted: 3},
		{name: "rollback delete failures are best effort", files: 1, failPutAt: 2, deleteErr: errors.New("delete boom"), wantStored: 1, wantDeleted: 2},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			fake := newFakeProvider(tc.failPutAt)
			fake.deleteErr = tc.deleteErr
			cfg := Config{
				APIKey:           testAPIKey,
				MaxPhotosPerWork: 10,
				MaxPhotoBytes:    50 << 20,
				Provider:         "fake",
				PhotosDir:        t.TempDir(),
				PublicBaseURL:    "http://localhost:9001/files",
			}
			srv := NewServer(cfg, fake, log.New(io.Discard, "", 0))
			ts := httptest.NewServer(srv)
			defer ts.Close()
			env := &testEnv{server: srv, http: ts, cfg: cfg}

			files := make([]uploadFile, tc.files)
			for i := range files {
				files[i] = uploadFile{filename: fmt.Sprintf("f%d.png", i), data: makePNG(t, 16, 16, color.NRGBA{R: uint8(40 * (i + 1)), G: 80, B: 160, A: 255})}
			}
			resp, body := env.upload(t, files, nil)
			assertErrorJSON(t, resp, body, http.StatusInternalServerError, fmt.Sprintf("injected put failure #%d", tc.failPutAt))

			if got := fake.storedCount(); got != tc.wantStored {
				t.Errorf("stored objects after failure = %d, want %d", got, tc.wantStored)
			}
			deleted := fake.deletedKeys()
			if len(deleted) < tc.wantDeleted {
				t.Errorf("rollback DeleteObject calls = %v, want at least %d", deleted, tc.wantDeleted)
			}
			hasLarge := false
			for _, k := range deleted {
				if anyLargeKeyPat.MatchString(k) {
					hasLarge = true
				}
			}
			if !hasLarge {
				t.Errorf("rollback never tried to delete a large key: %v", deleted)
			}
		})
	}
}

func TestUploadPanicRollsBackWrittenObjects(t *testing.T) {
	fake := newFakeProvider(0)
	cfg := Config{APIKey: testAPIKey, MaxPhotosPerWork: 4, MaxPhotoBytes: 1 << 20, Provider: "fake", PhotosDir: t.TempDir(), PublicBaseURL: "http://localhost:9001/files"}
	srv := NewServer(cfg, fake, log.New(io.Discard, "", 0))
	calls := 0
	srv.process = func([]byte) (ProcessedPhoto, error) {
		calls++
		if calls == 2 {
			panic("injected processing panic")
		}
		return ProcessedPhoto{Large: []byte("L"), Thumb: []byte("T"), Width: 16, Height: 16}, nil
	}
	ts := httptest.NewServer(srv)
	defer ts.Close()
	env := &testEnv{server: srv, http: ts, cfg: cfg}

	files := []uploadFile{
		{filename: "a.png", data: []byte("a")},
		{filename: "b.png", data: []byte("b")},
	}
	resp, body := env.upload(t, files, nil)
	assertErrorJSON(t, resp, body, http.StatusInternalServerError, "injected processing panic")
	if got := fake.storedCount(); got != 0 {
		t.Errorf("stored objects after panic = %d, want 0", got)
	}
	if deleted := fake.deletedKeys(); len(deleted) != 2 {
		t.Errorf("rollback deletes = %v, want 2 keys", deleted)
	}
}

func TestUploadUsesConfiguredProvider(t *testing.T) {
	fake := newFakeProvider(0)
	cfg := Config{APIKey: testAPIKey, MaxPhotosPerWork: 4, MaxPhotoBytes: 1 << 20, Provider: "fake", PhotosDir: t.TempDir(), PublicBaseURL: "http://localhost:9001/files"}
	srv := NewServer(cfg, fake, log.New(io.Discard, "", 0))
	ts := httptest.NewServer(srv)
	defer ts.Close()
	env := &testEnv{server: srv, http: ts, cfg: cfg}

	smallPNG := makePNG(t, 20, 20, color.NRGBA{R: 5, G: 6, B: 7, A: 255})
	resp, body := env.upload(t, []uploadFile{{filename: "a.png", data: smallPNG}}, nil)
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("upload status = %d, want 200 (body=%s)", resp.StatusCode, body)
	}
	var out uploadResponse
	if err := json.Unmarshal(body, &out); err != nil {
		t.Fatalf("decode response: %v", err)
	}
	if out.Provider != "fake" {
		t.Errorf("provider = %q, want fake", out.Provider)
	}
	if len(out.Photos) != 1 || out.Photos[0].Width != 20 || out.Photos[0].Height != 20 {
		t.Errorf("unexpected photos: %+v", out.Photos)
	}
	wantPrefix := "https://fake.example/photos/"
	if !strings.HasPrefix(out.Photos[0].Large.URL, wantPrefix) || !strings.HasPrefix(out.Photos[0].Thumb.URL, wantPrefix) {
		t.Errorf("urls should come from the provider: %q, %q", out.Photos[0].Large.URL, out.Photos[0].Thumb.URL)
	}
	if fake.storedCount() != 2 {
		t.Errorf("stored objects = %d, want 2", fake.storedCount())
	}
}

func TestBestEffortDeleteAndReadFailureWithFakeProvider(t *testing.T) {
	fake := newFakeProvider(0)
	fake.deleteErr = errors.New("delete boom")
	fake.readErr = errors.New("read boom")
	cfg := Config{APIKey: testAPIKey, MaxPhotosPerWork: 2, MaxPhotoBytes: 1 << 20, Provider: "fake", PhotosDir: t.TempDir()}
	srv := NewServer(cfg, fake, log.New(io.Discard, "", 0))
	ts := httptest.NewServer(srv)
	defer ts.Close()
	env := &testEnv{server: srv, http: ts, cfg: cfg}

	// DELETE still answers {"deleted": len(keys)} when every provider delete fails.
	resp, body := env.do(t, http.MethodDelete, "/objects", map[string]string{"x-storage-key": testAPIKey, "Content-Type": "application/json"},
		[]byte(`{"keys":["photos/aaa/0-large.webp","photos/aaa/0-thumb.webp"]}`))
	if resp.StatusCode != http.StatusOK || strings.TrimSpace(string(body)) != `{"deleted":2}` {
		t.Errorf("DELETE with failing provider: status = %d body = %s, want 200 {\"deleted\":2}", resp.StatusCode, body)
	}
	if len(fake.deletedKeys()) != 2 {
		t.Errorf("provider delete calls = %v, want 2", fake.deletedKeys())
	}

	// A provider read error maps to 404 for a whitelisted key.
	resp, body = env.do(t, http.MethodGet, "/files/photos/aaa/0-large.webp", authHeaders(testAPIKey), nil)
	assertErrorJSON(t, resp, body, http.StatusNotFound, "object not found")

	// /healthz reports the provider name.
	resp, body = env.do(t, http.MethodGet, "/healthz", nil, nil)
	if resp.StatusCode != http.StatusOK || strings.TrimSpace(string(body)) != `{"ok":true,"provider":"fake"}` {
		t.Errorf("health = %d %s, want 200 {\"ok\":true,\"provider\":\"fake\"}", resp.StatusCode, body)
	}
}

// fakeProvider is an in-memory provider with injectable failures.
type fakeProvider struct {
	name      string
	mu        sync.Mutex
	objects   map[string][]byte
	putCalls  int
	failPutAt int
	deleted   []string
	readErr   error
	deleteErr error
}

func newFakeProvider(failPutAt int) *fakeProvider {
	return &fakeProvider{name: "fake", objects: map[string][]byte{}, failPutAt: failPutAt}
}

func (f *fakeProvider) Name() string                   { return f.name }
func (f *fakeProvider) GetPublicURL(key string) string { return "https://fake.example/" + key }

func (f *fakeProvider) PutObject(_ context.Context, key string, data []byte, contentType string) (StoredObject, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.putCalls++
	if f.failPutAt > 0 && f.putCalls == f.failPutAt {
		return StoredObject{}, fmt.Errorf("injected put failure #%d for %s", f.putCalls, key)
	}
	f.objects[key] = append([]byte(nil), data...)
	return StoredObject{Key: key, URL: f.GetPublicURL(key), Size: len(data), ContentType: contentType}, nil
}

func (f *fakeProvider) ReadObject(_ context.Context, key string) (ReadObjectResult, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	if f.readErr != nil {
		return ReadObjectResult{}, f.readErr
	}
	data, ok := f.objects[key]
	if !ok {
		return ReadObjectResult{}, fs.ErrNotExist
	}
	return ReadObjectResult{Data: data, ContentType: "image/webp"}, nil
}

func (f *fakeProvider) DeleteObject(_ context.Context, key string) error {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.deleted = append(f.deleted, key)
	if f.deleteErr != nil {
		return f.deleteErr
	}
	delete(f.objects, key)
	return nil
}

func (f *fakeProvider) storedCount() int {
	f.mu.Lock()
	defer f.mu.Unlock()
	return len(f.objects)
}

func (f *fakeProvider) deletedKeys() []string {
	f.mu.Lock()
	defer f.mu.Unlock()
	return append([]string(nil), f.deleted...)
}
