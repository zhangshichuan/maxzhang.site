# Server Configuration as Code

Production is one Tencent Cloud Lighthouse instance (Ubuntu 22.04) running host Nginx in front of a Docker Compose stack. Host configuration that can take the site down lives in this repository under `deploy/`, is applied by the `deploy` job only when host configuration changes (manual dispatches apply it as part of a full deployment), and is covered by timestamped backups and automatic rollback. Application images and containers are updated incrementally for changed services only; unchanged services keep their running image tag.

## Managed in this repository

| Repository path                                        | Server path                                                                                      | Apply behavior                                                            |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| `deploy/nginx/nginx.conf`                              | `/etc/nginx/nginx.conf`                                                                          | `nginx -t`, reload; rollback on failure                                   |
| `deploy/nginx/sites/maxzhang.site`                     | `/etc/nginx/sites-available/maxzhang.site`, linked from `/etc/nginx/sites-enabled/maxzhang.site` | same, and disables the stock `default` site if present                    |
| `deploy/nginx/snippets/maxzhang-security-headers.conf` | `/etc/nginx/snippets/maxzhang-security-headers.conf`                                             | same                                                                      |
| `deploy/systemd/99-maxzhang.conf`                      | `/etc/systemd/journald.conf.d/99-maxzhang.conf`                                                  | restart journald, vacuum to 200M                                          |
| `deploy/ssh/99-maxzhang.conf`                          | `/etc/ssh/sshd_config.d/99-maxzhang.conf`                                                        | `sshd -t`, reload, verify effective `sshd -T` policy; rollback on failure |
| `deploy/docker/daemon.json`                            | `/etc/docker/daemon.json`                                                                        | file sync only; a changed daemon default needs a Docker restart           |
| `docker-compose.yml`                                   | `$DEPLOY_PATH/docker-compose.yml`                                                                | compose reconcile with preserved tags; only needed when Compose changes   |
| `deploy/server/apply-server-config.sh`                 | `$DEPLOY_PATH/deploy/server/apply-server-config.sh`                                              | run by `deploy-release.sh` only when host config changed                  |
| `deploy/server/deploy-release.sh`                      | `$DEPLOY_PATH/deploy/server/deploy-release.sh`                                                   | remote release script run by the deploy job                               |

Secrets stay out of the repository: the deploy job writes them into a mode-600 temporary file through a quoted heredoc, and `deploy-release.sh` merges them into `.env` (mode `600`, written atomically) while a `trap` removes the temporary file on exit. The config sync never touches `.env`. `.env` holds the five managed secrets plus per-service image tags; unrelated keys already present in `.env` are preserved, and the legacy `IMAGE_TAG` key is dropped after its value is used as a fallback.

## Change detection and incremental delivery

`scripts/ci-changes.mjs` runs in the `verify` job and exposes the deployment plan to `build-images` and `deploy`:

| Changed repository paths                                                                                                                                                                                          | Images built                                             | Runtime services updated       | Other deploy work                                                                                                            |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `apps/web/**` except `apps/web/tests/**`, `apps/web/vitest.config.ts`, `apps/web/Dockerfile.prisma`, `apps/web/.dockerignore`; plus root `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `.dockerignore` | `web`                                                    | `app`                          | pull and `up -d --no-deps app`                                                                                               |
| `apps/web/prisma/**`, `apps/web/prisma.config.ts`, `apps/web/package.json`, `apps/web/Dockerfile.prisma`, `apps/web/.dockerignore`                                                                                | `migrate` (plus `web` when the path is also a web input) | `app` if the web image changed | pull migrate, stop `app`, migrate, status check with rollback, then start the new or previous `app`                          |
| `apps/services/{chat,news,storage,tts}/**`                                                                                                                                                                        | that service                                             | that Compose service           | pull and `up -d --no-deps <service>`                                                                                         |
| `docker-compose.yml`                                                                                                                                                                                              | none                                                     | none unless images changed     | `docker compose up -d --remove-orphans` with preserved tags; Compose only recreates containers whose resolved config changed |
| `deploy/nginx/**`, `deploy/systemd/**`, `deploy/ssh/**`, `deploy/docker/**`, `deploy/server/apply-server-config.sh`                                                                                               | none                                                     | none                           | apply host config with backup and rollback                                                                                   |
| other `deploy/server/**` (for example `deploy-release.sh`)                                                                                                                                                        | none                                                     | none                           | SCP sync and `.env` refresh only                                                                                             |
| docs, `AGENTS.md`, `DESIGN.md`, `README.md`, `.github/**`, root `scripts/**`, `deploy/observability/**`                                                                                                           | none                                                     | none                           | verification only; no image build or deploy                                                                                  |

Fallback: `workflow_dispatch`, a missing or all-zero `github.event.before`, or a failed `git diff` produces the full plan: all six images, all five runtime services, migration, Compose reconcile, and host-config apply. Pull requests produce an empty plan and only run `verify` and the Go matrix.

## Deploy flow

1. The `verify` job runs change detection, `node --test scripts/ci-changes.test.mjs scripts/deploy-release.test.mjs`, `bash -n deploy/server/apply-server-config.sh`, `bash -n deploy/server/deploy-release.sh`, JSON validation of `deploy/docker/daemon.json`, and the pnpm install, lint, test, and build steps. The `go` matrix runs in parallel.
2. `build-images` runs only when the plan lists images; it builds and pushes only those multi-arch images to GHCR.
3. The `deploy` job runs only when `should_deploy` is true (images, Compose, host config, or deploy server scripts changed), `verify` and `go` succeeded, and `build-images` succeeded or was skipped. Config-only changes therefore deploy even when `build-images` is skipped. Pull requests and docs-only changes skip deploy.
4. The job SCPs `docker-compose.yml` and the `deploy/` directory to `$DEPLOY_PATH`, writes the managed secrets into a mode-600 temporary file, and runs `deploy/server/deploy-release.sh`.
5. `deploy-release.sh`:
   - Runs `sudo -n bash deploy/server/apply-server-config.sh` only when host configuration changed. The script copies existing files to `/var/backups/maxzhang/<UTC timestamp>-config/`, installs the managed files, and rolls back Nginx or sshd automatically when validation or reload fails. A failed apply aborts the deployment with the old containers still serving.
   - Rewrites `.env` atomically (mode 600) with the five managed secrets and the six per-service image tags. Unchanged services keep their previous tag; a missing per-service tag falls back to the legacy `IMAGE_TAG`, then `latest`. Unrelated `.env` keys are preserved and the legacy `IMAGE_TAG` key is dropped.
   - When images changed or Compose changed, logs in to GHCR with the ephemeral `GITHUB_TOKEN` in a temporary `DOCKER_CONFIG` directory that is logged out and removed via `trap`, then prunes Docker build cache and images older than seven days. Host-only and script-sync deploys skip all Docker work.
   - Pulls only the changed runtime images and, only when changed, the migrate image.
   - When the migrate image changed, stops `app`, runs `docker compose run --rm migrate` and `prisma migrate status`, and restores the previous `app` and previous `.env` on failure.
   - When `docker-compose.yml` changed, runs `docker compose up -d --remove-orphans` with the preserved tags; only services whose resolved config or image changed are recreated. Otherwise runs `docker compose up -d --no-deps <service>` for each changed service in `chat news storage tts app` order, and restarts `app` after a migrate-only run. Unchanged services are not pulled or restarted.
   - Restores the previous `.env` if a failure happens before runtime container updates; if a failure happens after runtime updates begin, keeps the new `.env` so a workflow rerun retries the same release inputs. Logs never include secret values.
6. IndexNow is notified for changed URLs.

Images are built only in CI, so the host never needs build cache; pruning before pulling keeps the 59 GB system disk healthy.

## Nginx behavior

- **TLS and HTTP/2:** apex and `www` listen on 443 with HTTP/2; port 80 serves ACME challenges from `/var/www/certbot` and redirects to `https://maxzhang.site`. `www` redirects to the apex. Certificates come from Let's Encrypt via snap certbot (`snap.certbot.renew.timer`); `ssl_protocols TLSv1.2 TLSv1.3` is set globally and by `/etc/letsencrypt/options-ssl-nginx.conf`.
- **Compression:** gzip level 5 for text, CSS, JavaScript, JSON, manifest, XML, RSS, and SVG, with `Vary: Accept-Encoding`.
- **Caching:** the app owns hashed `/assets/*` (`public, max-age=31536000, immutable`) and sitemap/RSS/llms cache headers. Nginx adds `no-cache` for HTML, `no-store` for `/_serverFn/`, and one day for `/media/`, `/sketches/`, icons, manifest, and robots.
- **Weak ETags:** gzip turns upstream ETags into `W/"..."`. A map strips the `W/` prefix from `If-None-Match` before proxying so conditional requests still return 304.
- **Security headers:** `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Strict-Transport-Security` (one year), and `Permissions-Policy` (camera, geolocation, microphone disabled), and `X-Permitted-Cross-Domain-Policies: none` (blocks legacy cross-domain policy files). `server_tokens off` hides the nginx version. CSP is intentionally omitted because the app uses inline boot and analytics scripts.
- **Upgrades:** `Connection: upgrade` is sent upstream only when the client asks for an upgrade.
- **Long-running take generation:** the HTTPS app `location /` sets `proxy_read_timeout 120s` and `proxy_send_timeout 120s` so article reading and two long guest takes (web timeout 90s) are not cut off at nginx's 60s default.

## Host settings outside the repository

These are either cloud-managed, package-managed, or need a maintenance window; they are documented here so a rebuild or audit has one checklist.

- **Firewall:** the Lighthouse security group is the perimeter. Host `ufw` is inactive; iptables INPUT delegates to the Tencent firewall chain (`YJ-FIREWALL-INPUT`). Do not enable ufw without first allowing 22/80/443 in the Lighthouse console.
- **OS updates:** `unattended-upgrades` is enabled and active for security updates; automatic reboot is off. Reboot during a maintenance window when `/var/run/reboot-required` exists.
- **Time sync:** the `ntp` service is active and enabled (`ntpq -p` shows low offset).
- **Certificates:** auto-renewed by snap certbot; inspect with `sudo snap run certbot certificates`.
- **Journald:** capped at 200M and 14 days by `deploy/systemd/99-maxzhang.conf`; check with `journalctl --disk-usage`.
- **SSH:** key-only for `ubuntu`, root login restricted to keys. The deploy key is stored in GitHub Actions secrets; operator shell access is through OrcaTerm.
- **Docker daemon:** `/etc/docker/daemon.json` sets json-file logging (100m x 3) for containers without per-service logging. Per-service logging in `docker-compose.yml` is stricter (10m x 3). If the repo file changes, restart Docker during a maintenance window (`sudo systemctl restart docker`) to activate it; the apply script only syncs the file to avoid surprise downtime.
- **TLS options file:** `/etc/letsencrypt/options-ssl-nginx.conf` is managed by certbot and is not copied from this repository.

## Docker Compose hardening

- `app` publishes `127.0.0.1:3000:3000` only, so Nginx is the only public entry point. Other services publish no ports.
- Every long-running service uses the shared `x-logging` anchor: `json-file`, `max-size: 10m`, `max-file: 3`.
- Every long-running service sets `no-new-privileges:true` and drops all Linux capabilities; all images already run as non-root users.
- Healthchecks and `restart: unless-stopped` remain on every service.
- Each service resolves its image from its own tag variable (`WEB_IMAGE_TAG`, `MIGRATE_IMAGE_TAG`, `CHAT_IMAGE_TAG`, `NEWS_IMAGE_TAG`, `STORAGE_IMAGE_TAG`, `TTS_IMAGE_TAG`; defaulting to `latest`), so preserving an unchanged service's tag leaves its container definition untouched during a partial deploy.

## Rollback

Each apply writes a timestamped backup under `/var/backups/maxzhang/`. To restore Nginx manually:

```bash
cd /var/backups/maxzhang
ls -1t | head
sudo cp <timestamp>-config/nginx/nginx.conf /etc/nginx/nginx.conf
sudo cp <timestamp>-config/nginx/maxzhang.site.available /etc/nginx/sites-available/maxzhang.site
sudo cp <timestamp>-config/nginx/maxzhang-security-headers.conf /etc/nginx/snippets/maxzhang-security-headers.conf
sudo nginx -t && sudo systemctl reload nginx
```

To roll back the application, revert the offending commit and push (or use manual dispatch to redeploy everything); unchanged services keep their tags and running containers. A failed deploy restores the previous `.env` when no runtime containers have been updated yet; if a failure occurs after runtime updates begin, rerun the workflow so the same release inputs finish the update.
