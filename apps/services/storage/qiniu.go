package main

import (
	"bytes"
	"context"
	"crypto/hmac"
	"crypto/sha1"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"net/textproto"
	"strings"
	"time"
)

const (
	qiniuTokenTTLSeconds = 3600
	qiniuDefaultTimeout  = 60 * time.Second
	qiniuErrorBodyLimit  = 300
	qiniuStatusNotFound  = 612 // Qiniu RS: "no such file or directory", treated as delete success
)

// QiniuProvider talks to Qiniu Kodo directly over its REST API (form upload and
// RS delete) without the official SDK, keeping the provider interface minimal.
type QiniuProvider struct {
	cfg      QiniuConfig
	maxBytes int64
	client   *http.Client
	now      func() time.Time
}

// NewQiniuProvider builds a Kodo provider. A nil client uses a default client
// with a 60s timeout so a stuck upstream cannot pin a request forever.
func NewQiniuProvider(cfg QiniuConfig, maxPhotoBytes int64, client *http.Client) *QiniuProvider {
	cfg.UploadHost = strings.TrimRight(cfg.UploadHost, "/")
	cfg.RSHost = strings.TrimRight(cfg.RSHost, "/")
	cfg.Domain = strings.TrimRight(cfg.Domain, "/")
	if client == nil {
		client = &http.Client{Timeout: qiniuDefaultTimeout}
	}
	return &QiniuProvider{cfg: cfg, maxBytes: maxPhotoBytes, client: client, now: time.Now}
}

func (q *QiniuProvider) Name() string { return "qiniu" }

func (q *QiniuProvider) GetPublicURL(key string) string {
	return q.cfg.Domain + "/" + key
}

// uploadPolicy mirrors the policy JSON the NestJS adapter sent to Qiniu.
type uploadPolicy struct {
	Scope      string `json:"scope"`
	Deadline   int64  `json:"deadline"`
	FsizeLimit int64  `json:"fsizeLimit"`
}

func (q *QiniuProvider) PutObject(ctx context.Context, key string, data []byte, contentType string) (StoredObject, error) {
	policyJSON, err := json.Marshal(uploadPolicy{
		Scope:      q.cfg.Bucket + ":" + key,
		Deadline:   q.now().Unix() + qiniuTokenTTLSeconds,
		FsizeLimit: q.maxBytes,
	})
	if err != nil {
		return StoredObject{}, fmt.Errorf("qiniu upload: encode policy: %w", err)
	}

	var body bytes.Buffer
	form := multipart.NewWriter(&body)
	if err := form.WriteField("token", q.uploadToken(string(policyJSON))); err != nil {
		return StoredObject{}, fmt.Errorf("qiniu upload: build form: %w", err)
	}
	if err := form.WriteField("key", key); err != nil {
		return StoredObject{}, fmt.Errorf("qiniu upload: build form: %w", err)
	}
	header := make(textproto.MIMEHeader)
	header.Set("Content-Disposition", fmt.Sprintf(`form-data; name="file"; filename="%s"`, escapeFormQuotes(key)))
	header.Set("Content-Type", contentType)
	part, err := form.CreatePart(header)
	if err != nil {
		return StoredObject{}, fmt.Errorf("qiniu upload: build form: %w", err)
	}
	if _, err := part.Write(data); err != nil {
		return StoredObject{}, fmt.Errorf("qiniu upload: build form: %w", err)
	}
	if err := form.Close(); err != nil {
		return StoredObject{}, fmt.Errorf("qiniu upload: build form: %w", err)
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, q.cfg.UploadHost+"/", &body)
	if err != nil {
		return StoredObject{}, fmt.Errorf("qiniu upload: %w", err)
	}
	req.Header.Set("Content-Type", form.FormDataContentType())

	resp, err := q.client.Do(req)
	if err != nil {
		return StoredObject{}, fmt.Errorf("qiniu upload failed: %w", err)
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return StoredObject{}, fmt.Errorf("qiniu upload failed: %d %s", resp.StatusCode, readErrorBody(resp.Body))
	}
	_, _ = io.Copy(io.Discard, io.LimitReader(resp.Body, 4096))

	return StoredObject{
		Key:         key,
		URL:         q.GetPublicURL(key),
		Size:        len(data),
		ContentType: contentType,
	}, nil
}

func (q *QiniuProvider) DeleteObject(ctx context.Context, key string) error {
	entry := base64.RawURLEncoding.EncodeToString([]byte(q.cfg.Bucket + ":" + key))
	urlPath := "/delete/" + entry
	sign := qiniuSign(urlPath, q.cfg.SecretKey)

	req, err := http.NewRequestWithContext(ctx, http.MethodDelete, q.cfg.RSHost+urlPath, nil)
	if err != nil {
		return fmt.Errorf("qiniu delete: %w", err)
	}
	req.Header.Set("Authorization", "QBox "+q.cfg.AccessKey+":"+sign)

	resp, err := q.client.Do(req)
	if err != nil {
		return fmt.Errorf("qiniu delete failed: %w", err)
	}
	defer resp.Body.Close()
	// 612 means the object does not exist; deleting twice is not an error.
	if (resp.StatusCode >= 200 && resp.StatusCode < 300) || resp.StatusCode == qiniuStatusNotFound {
		_, _ = io.Copy(io.Discard, io.LimitReader(resp.Body, 4096))
		return nil
	}
	return fmt.Errorf("qiniu delete failed: %d %s", resp.StatusCode, readErrorBody(resp.Body))
}

func (q *QiniuProvider) ReadObject(ctx context.Context, key string) (ReadObjectResult, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, q.GetPublicURL(key), nil)
	if err != nil {
		return ReadObjectResult{}, fmt.Errorf("qiniu read: %w", err)
	}
	resp, err := q.client.Do(req)
	if err != nil {
		return ReadObjectResult{}, fmt.Errorf("qiniu read failed: %w", err)
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		_, _ = io.Copy(io.Discard, io.LimitReader(resp.Body, 4096))
		return ReadObjectResult{}, fmt.Errorf("qiniu read failed: %d", resp.StatusCode)
	}
	data, err := io.ReadAll(resp.Body)
	if err != nil {
		return ReadObjectResult{}, fmt.Errorf("qiniu read failed: %w", err)
	}
	contentType := resp.Header.Get("Content-Type")
	if contentType == "" {
		contentType = "application/octet-stream"
	}
	return ReadObjectResult{Data: data, ContentType: contentType}, nil
}

// uploadToken builds the Qiniu uptoken:
//
//	accessKey:base64url(HMAC-SHA1(base64url(policyJSON), secretKey)):base64url(policyJSON)
func (q *QiniuProvider) uploadToken(policyJSON string) string {
	encodedPolicy := base64.RawURLEncoding.EncodeToString([]byte(policyJSON))
	return q.cfg.AccessKey + ":" + qiniuSign(encodedPolicy, q.cfg.SecretKey) + ":" + encodedPolicy
}

// qiniuSign returns base64url(HMAC-SHA1(data, secretKey)) without padding, the
// same encoding the previous Node adapter produced via its urlsafeBase64 helper.
func qiniuSign(data, secretKey string) string {
	mac := hmac.New(sha1.New, []byte(secretKey))
	_, _ = mac.Write([]byte(data))
	return base64.RawURLEncoding.EncodeToString(mac.Sum(nil))
}

func readErrorBody(r io.Reader) string {
	body, _ := io.ReadAll(io.LimitReader(r, qiniuErrorBodyLimit))
	return strings.TrimSpace(string(body))
}

func escapeFormQuotes(s string) string {
	return strings.NewReplacer("\\", "\\\\", `"`, `\"`).Replace(s)
}
