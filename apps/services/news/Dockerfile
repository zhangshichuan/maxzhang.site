FROM golang:1.27-alpine AS builder

WORKDIR /src

COPY go.mod ./
COPY . .

RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/news .

FROM alpine:3.25

RUN apk add --no-cache ca-certificates
RUN addgroup -S app && adduser -S -G app app

WORKDIR /app
COPY --from=builder /out/news /app/news
RUN mkdir -p /app/data && chown -R app:app /app/data

USER app

EXPOSE 9002

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:9002/healthz || exit 1

CMD ["/app/news"]
