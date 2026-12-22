FROM golang:1.27-alpine AS builder

WORKDIR /src

COPY go.mod ./
COPY . .

RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/chat .

FROM alpine:3.25

RUN apk add --no-cache ca-certificates
RUN addgroup -S app && adduser -S -G app app

WORKDIR /app
COPY --from=builder /out/chat /app/chat
COPY --from=builder /src/THIRD_PARTY_NOTICES.md /app/THIRD_PARTY_NOTICES.md
RUN mkdir -p /app/data && chown -R app:app /app/data

USER app

EXPOSE 9000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:9000/healthz || exit 1

CMD ["/app/chat"]
