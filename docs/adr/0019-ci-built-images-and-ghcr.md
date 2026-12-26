# ADR-0019: CI-Built Images and GHCR Deployment

Status: accepted

Date: 2026-12-22

## Context

The previous `.github/workflows/deploy.yml` deployed by building on the production host. It ran only on pushes to `main` and `workflow_dispatch`, and its checks covered Vitest, the web build, and news Go tests, but not `pnpm lint`, chat tests, storage/TTS tests, or pull requests at all.

Deployment packaged the source tree into a tarball, SCP'd it to the server, and ran `docker compose build` there. That was slow on the production host, non-reproducible (the build depended on the host's Docker state and source checkout), and required the full Node and Go toolchains plus the repository source on the server. Images were single-arch native builds. Dependency updates were manual.

## Decision

- **Workflow triggers:** `.github/workflows/deploy.yml` runs on `pull_request`, push to `main`, and `workflow_dispatch`.
- **`verify` job (all triggers):** Node 24 with pnpm cache; `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm test`, `pnpm build`.
- **`go` job matrix (all triggers), services `[chat, news, storage, tts]`:** Go 1.27 with module cache; `go vet ./...`, `go test -race ./...`, `go build ./...`.
- **`build-images` job (only push to `main` and manual dispatch):** Buildx builds multi-arch Docker images (`linux/amd64`, `linux/arm64`) and pushes them to GHCR: `ghcr.io/zhangshichuan/maxzhang-site-{web,migrate,chat,news,storage,tts}`, tagged `sha-<full commit sha>` and `latest`, with provenance (`mode=max`), SBOM, and GitHub Actions cache (`type=gha`).
- **`deploy` job (same condition):** copies `docker-compose.yml` and `deploy/` to the server via SCP, applies host configuration (Nginx, journald, sshd, Docker defaults) with backup and rollback (ADR-0023); logs in to GHCR with the ephemeral `GITHUB_TOKEN` in a temporary `DOCKER_CONFIG` directory that is logged out and removed via `trap`; writes `.env` (secrets + `IMAGE_TAG=sha-<sha>`); runs `docker compose --profile migrate pull`; stops `app`; runs `docker compose run --rm migrate` with rollback (`docker compose start app`) on failure; verifies `prisma migrate status`; runs `docker compose up -d --remove-orphans`; prunes unused images older than 7 days; then triggers IndexNow.
- **Dependabot:** `.github/dependabot.yml` updates GitHub Actions, npm, Go modules per service, and Docker weekly.
- No source tarball is shipped to the server, and images are no longer built on the production host.

## Consequences

- PRs cannot merge (or at least cannot be trusted) without passing `verify` and the Go matrix; only `main` pushes and manual dispatches build, push, and deploy.
- Images are immutable by commit: the deploy pulls the exact `sha-<commit>` tag via `IMAGE_TAG`; `latest` is a convenience tag only.
- The production host only needs Docker, Compose, and network access to GHCR; no source checkout, Node, or Go toolchain is needed for deploys.
- Deploy secrets are never echoed. The GHCR login uses the ephemeral `GITHUB_TOKEN` inside the temporary `DOCKER_CONFIG` and is logged out and removed via `trap`.
- A failed migration restarts the previous `app` container instead of leaving the site down.
- GHCR package visibility can be public or private; the deploy login with `GITHUB_TOKEN` works either way.
- Actions minutes are free on public repositories; multi-arch builds are slower than a single native build, but they run in CI off the production host.
- **Risk:** the production host must be able to pull from GHCR. If pulls become unreliable, switch to a registry mirror or an alternative registry, with an ADR.

## Considered Options

- **Keep building images on the production server:** rejected — slow, non-reproducible, and requires the full toolchain and source on the host.
- **Build single-arch images only:** rejected — multi-arch images keep the stack deployable on both amd64 and arm64 hosts.
- **Use Docker Hub instead of GHCR:** rejected — GHCR is repo-scoped and authenticates with the workflow's built-in `GITHUB_TOKEN`, so no extra registry account or long-lived token is needed.
