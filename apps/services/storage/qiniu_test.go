package main

import (
	"context"
	"crypto/hmac"
	"crypto/sha1"
	"encoding/base64"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync/atomic"
	"testing"
	"time"
)

func hmacSHA1Base64(data, secret string) string {
	mac := hmac.New(sha1.New, []byte(secret))
	_, _ = mac.Write([]byte(data))
	return base64.RawURLEncoding.EncodeToString(mac.Sum(nil))
}

type uploadCapture struct {
	method   string
	path     string
	token    string
	key      string
	file     []byte
	fileType string
	fileDisp string
}

func TestQiniuProviderPutObject(t *testing.T) {
	const (
		accessKey = "test-access-key"
		secretKey = "test-secret-key"
		bucket    = "photos-bucket"
		maxBytes  = int64(52_428_800)
	)
	captured := make(chan uploadCapture, 4)
	uploadSrv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		cap := uploadCapture{method: r.Method, path: r.URL.Path}
		if err := r.ParseMultipartForm(32 << 20); err != nil {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		cap.token = r.FormValue("token")
		cap.key = r.FormValue("key")
		file, header, err := r.FormFile("file")
		if err != nil {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		cap.file, _ = io.ReadAll(file)
		cap.fileType = header.Header.Get("Content-Type")
		// FileHeader.Filename is passed through filepath.Base by the multipart
		// reader, so inspect the raw header to verify the wire format.
		cap.fileDisp = header.Header.Get("Content-Disposition")
		captured <- cap
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{"key":"ok","hash":"test-hash"}`))
	}))
	defer uploadSrv.Close()

	fixedNow := time.Unix(1_700_000_000, 0)
	q := NewQiniuProvider(QiniuConfig{
		AccessKey:  accessKey,
		SecretKey:  secretKey,
		Bucket:     bucket,
		Domain:     "https://img.example.com/",
		UploadHost: uploadSrv.URL + "/", // trailing slash must be normalised
		RSHost:     "https://rs.example.com",
	}, maxBytes, uploadSrv.Client())
	q.now = func() time.Time { return fixedNow }

	key := "photos/1234/0-large.webp"
	data := []byte("RIFF....WEBPVP8 fake-webp-bytes")
	obj, err := q.PutObject(context.Background(), key, data, imageWebPContentType)
	if err != nil {
		t.Fatalf("PutObject: %v", err)
	}
	if obj.Key != key || obj.URL != "https://img.example.com/"+key || obj.Size != len(data) || obj.ContentType != imageWebPContentType {
		t.Errorf("PutObject result = %+v", obj)
	}

	got := <-captured
	if got.method != http.MethodPost || got.path != "/" {
		t.Errorf("request = %s %s, want POST /", got.method, got.path)
	}
	if got.key != key {
		t.Errorf("form key = %q, want %q", got.key, key)
	}
	if string(got.file) != string(data) {
		t.Errorf("form file = %q, want %q", got.file, data)
	}
	if got.fileType != imageWebPContentType {
		t.Errorf("file part Content-Type = %q, want %q", got.fileType, imageWebPContentType)
	}
	if !strings.Contains(got.fileDisp, `name="file"`) || !strings.Contains(got.fileDisp, `filename="`+key+`"`) {
		t.Errorf("file part Content-Disposition = %q, want name=\"file\" and filename=%q", got.fileDisp, key)
	}

	// uptoken = accessKey:base64url(HMAC-SHA1(base64url(policy), secretKey)):base64url(policy)
	parts := strings.Split(got.token, ":")
	if len(parts) != 3 {
		t.Fatalf("token %q does not have 3 colon-separated parts", got.token)
	}
	if parts[0] != accessKey {
		t.Errorf("token access key = %q, want %q", parts[0], accessKey)
	}
	if wantSign := hmacSHA1Base64(parts[2], secretKey); parts[1] != wantSign {
		t.Errorf("token sign = %q, want %q", parts[1], wantSign)
	}
	if strings.ContainsAny(parts[1]+parts[2], "+/=") {
		t.Errorf("token parts must be unpadded base64url: %q", got.token)
	}
	policyBytes, err := base64.RawURLEncoding.DecodeString(parts[2])
	if err != nil {
		t.Fatalf("decode policy: %v", err)
	}
	var rawPolicy map[string]any
	if err := json.Unmarshal(policyBytes, &rawPolicy); err != nil {
		t.Fatalf("policy JSON: %v", err)
	}
	if rawPolicy["scope"] != bucket+":"+key {
		t.Errorf("policy scope = %v, want %q", rawPolicy["scope"], bucket+":"+key)
	}
	if rawPolicy["deadline"] != float64(fixedNow.Unix()+3600) {
		t.Errorf("policy deadline = %v, want %d", rawPolicy["deadline"], fixedNow.Unix()+3600)
	}
	if rawPolicy["fsizeLimit"] != float64(maxBytes) {
		t.Errorf("policy fsizeLimit = %v, want %d", rawPolicy["fsizeLimit"], maxBytes)
	}
	if len(rawPolicy) != 3 {
		t.Errorf("policy has %d fields, want exactly scope/deadline/fsizeLimit: %s", len(rawPolicy), policyBytes)
	}

	// Upstream errors surface status and body.
	failingSrv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		http.Error(w, "bad token", http.StatusUnauthorized)
	}))
	defer failingSrv.Close()
	failing := NewQiniuProvider(QiniuConfig{AccessKey: accessKey, SecretKey: secretKey, Bucket: bucket, Domain: "https://img.example.com", UploadHost: failingSrv.URL}, maxBytes, failingSrv.Client())
	_, err = failing.PutObject(context.Background(), key, data, imageWebPContentType)
	if err == nil || !strings.Contains(err.Error(), "qiniu upload failed: 401") || !strings.Contains(err.Error(), "bad token") {
		t.Errorf("PutObject error = %v, want status 401 and upstream body", err)
	}
}

type deleteCapture struct {
	method string
	path   string
	auth   string
}

func TestQiniuProviderDeleteObject(t *testing.T) {
	const (
		accessKey = "test-access-key"
		secretKey = "test-secret-key"
		bucket    = "photos-bucket"
	)
	requests := make(chan deleteCapture, 8)
	var status atomic.Int32
	status.Store(http.StatusOK)
	rsSrv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		requests <- deleteCapture{method: r.Method, path: r.URL.Path, auth: r.Header.Get("Authorization")}
		code := int(status.Load())
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(code)
		_, _ = w.Write([]byte(`{"error":"qiniu rs response"}`))
	}))
	defer rsSrv.Close()

	q := NewQiniuProvider(QiniuConfig{
		AccessKey:  accessKey,
		SecretKey:  secretKey,
		Bucket:     bucket,
		Domain:     "https://img.example.com",
		UploadHost: "https://upload.example.com",
		RSHost:     rsSrv.URL + "/",
	}, 1<<20, rsSrv.Client())

	key := "photos/1234/0-large.webp"
	entry := base64.RawURLEncoding.EncodeToString([]byte(bucket + ":" + key))
	wantPath := "/delete/" + entry
	wantAuth := "QBox " + accessKey + ":" + hmacSHA1Base64(wantPath, secretKey)

	checkRequest := func(label string) {
		t.Helper()
		got := <-requests
		if got.method != http.MethodDelete {
			t.Errorf("%s: method = %q, want DELETE", label, got.method)
		}
		if got.path != wantPath {
			t.Errorf("%s: path = %q, want %q", label, got.path, wantPath)
		}
		if got.auth != wantAuth {
			t.Errorf("%s: Authorization = %q, want %q", label, got.auth, wantAuth)
		}
	}

	// 200: success.
	if err := q.DeleteObject(context.Background(), key); err != nil {
		t.Fatalf("DeleteObject(200): %v", err)
	}
	checkRequest("200")

	// 612: file does not exist, treated as success.
	status.Store(612)
	if err := q.DeleteObject(context.Background(), key); err != nil {
		t.Fatalf("DeleteObject(612): %v", err)
	}
	checkRequest("612")

	// Any other non-2xx status is an error.
	status.Store(631)
	err := q.DeleteObject(context.Background(), key)
	if err == nil || !strings.Contains(err.Error(), "qiniu delete failed: 631") || !strings.Contains(err.Error(), "qiniu rs response") {
		t.Errorf("DeleteObject(631) error = %v, want status 631 and upstream body", err)
	}
	checkRequest("631")
}

func TestQiniuProviderReadObjectAndPublicURL(t *testing.T) {
	requests := make(chan string, 4)
	domainSrv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		requests <- r.URL.Path
		if strings.Contains(r.URL.Path, "missing") {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Content-Type", "image/webp")
		_, _ = w.Write([]byte("webp-bytes"))
	}))
	defer domainSrv.Close()

	q := NewQiniuProvider(QiniuConfig{
		AccessKey:  "ak",
		SecretKey:  "sk",
		Bucket:     "bkt",
		Domain:     domainSrv.URL + "/", // trailing slash trimmed
		UploadHost: "https://upload.example.com",
		RSHost:     "https://rs.example.com",
	}, 1<<20, domainSrv.Client())

	key := "photos/abc/0-large.webp"
	if got, want := q.GetPublicURL(key), domainSrv.URL+"/"+key; got != want {
		t.Errorf("GetPublicURL = %q, want %q", got, want)
	}

	got, err := q.ReadObject(context.Background(), key)
	if err != nil {
		t.Fatalf("ReadObject: %v", err)
	}
	if string(got.Data) != "webp-bytes" || got.ContentType != "image/webp" {
		t.Errorf("ReadObject = %q / %q", got.Data, got.ContentType)
	}
	if path := <-requests; path != "/"+key {
		t.Errorf("read request path = %q, want %q", path, "/"+key)
	}

	if _, err := q.ReadObject(context.Background(), "photos/missing/0-large.webp"); err == nil || !strings.Contains(err.Error(), "qiniu read failed: 404") {
		t.Errorf("ReadObject(missing) error = %v, want 404 failure", err)
	}
	<-requests
}
