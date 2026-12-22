FROM golang:1.27-alpine AS builder

# 默认走官方代理；网络受限时可用 --build-arg GOPROXY=https://goproxy.cn,direct 覆盖
ARG GOPROXY=https://proxy.golang.org,direct
ENV GOPROXY=${GOPROXY}

WORKDIR /src

COPY go.mod go.sum ./
RUN go mod download

COPY . .

RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/tts .

FROM alpine:3.25

RUN apk add --no-cache ca-certificates \
  && addgroup -S app && adduser -S -G app app \
  && mkdir -p /data/tts \
  && chown -R app:app /data/tts

ENV TTS_CACHE_DIR=/data/tts

WORKDIR /app

COPY --from=builder /out/tts /app/tts
COPY --from=builder /src/THIRD_PARTY_NOTICES.md /app/THIRD_PARTY_NOTICES.md

USER app

EXPOSE 8001

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8001/healthz || exit 1

CMD ["/app/tts"]
