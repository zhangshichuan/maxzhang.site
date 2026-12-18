FROM golang:1.22-alpine AS builder

WORKDIR /src

COPY go.mod ./
COPY . .

RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/news .

FROM alpine:3.20

RUN addgroup -S app && adduser -S -G app app

WORKDIR /app
COPY --from=builder /out/news /app/news
RUN mkdir -p /app/data && chown -R app:app /app/data

USER app

EXPOSE 9002

CMD ["/app/news"]
