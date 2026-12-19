# apps/services/ — Microservices Directory

## Current Services

- `tts/` — Streaming text-to-speech service (FastAPI + edge-tts, dependencies managed with uv)
- `chat/` — Night Banquet chat service (Go standard library, forwards to DeepSeek, port 9000; persona prompts are in `chat/personas/`)
- `storage/` — Photography image processing and object storage service (NestJS + sharp, port 9001)
- `news/` — AI news crawling service (Go standard library, fetches public RSS/Atom feeds on a daily schedule and uses DeepSeek to translate titles and summaries, port 9002)

## Conventions

- One subdirectory per service, e.g. `tts/`, `chat/`
- Each service ships its own `Dockerfile` and does not share build logic with others
- Services communicate over HTTP/gRPC and do not share a database
- The root-level `docker-compose.yml` orchestrates all services
- Python services manage dependencies with uv (pyproject.toml + uv.lock); Go services use only the standard library (go.mod, no third-party dependencies)

## Service Template

```text
apps/services/<name>/
├── Dockerfile
├── pyproject.toml   # Python services manage dependencies with uv
├── uv.lock
└── app/
```
