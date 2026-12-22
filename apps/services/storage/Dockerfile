# syntax=docker/dockerfile:1

FROM golang:1.27-alpine AS builder

# 默认走官方代理；网络受限时可用 --build-arg GOPROXY=https://goproxy.cn,direct 覆盖
ARG GOPROXY=https://proxy.golang.org,direct
ENV GOPROXY=${GOPROXY}

WORKDIR /src

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/storage .

FROM alpine:3.25

# ca-certificates for the Qiniu HTTPS endpoints; the WebP codec is pure Go, so no
# libwebp runtime package and no cgo are needed.
# UID/GID 1001 与 web 运行用户（nodejs）一致：photos_data 卷同时挂载给 web 与 storage，
# 无论哪个容器先初始化卷，storage 都必须能写入。
RUN apk add --no-cache ca-certificates \
  && addgroup -g 1001 -S app && adduser -u 1001 -S -G app app \
  && mkdir -p /data/photos && chown -R 1001:1001 /data/photos

WORKDIR /app
COPY --from=builder /out/storage /app/storage
COPY --from=builder /src/THIRD_PARTY_NOTICES.md /app/THIRD_PARTY_NOTICES.md

ENV PORT=9001 \
    PHOTOS_DIR=/data/photos

USER app

EXPOSE 9001

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:9001/healthz || exit 1

CMD ["/app/storage"]
