# Server Configuration as Code

Production is one Tencent Cloud Lighthouse instance (Ubuntu 22.04) running host Nginx in front of a Docker Compose stack. Host configuration that can take the site down lives in this repository under `deploy/`, is applied by the `deploy` job on every push to `main`, and is covered by timestamped backups and automatic rollback.

## Managed in this repository

| Repository path                                        | Server path                                                                                      | Apply behavior                                                            |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| `deploy/nginx/nginx.conf`                              | `/etc/nginx/nginx.conf`                                                                          | `nginx -t`, reload; rollback on failure                                   |
| `deploy/nginx/sites/maxzhang.site`                     | `/etc/nginx/sites-available/maxzhang.site`, linked from `/etc/nginx/sites-enabled/maxzhang.site` | same, and disables the stock `default` site if present                    |
| `deploy/nginx/snippets/maxzhang-security-headers.conf` | `/etc/nginx/snippets/maxzhang-security-headers.conf`                                             | same                                                                      |
| `deploy/systemd/99-maxzhang.conf`                      | `/etc/systemd/journald.conf.d/99-maxzhang.conf`                                                  | restart journald, vacuum to 200M                                          |
| `deploy/ssh/99-maxzhang.conf`                          | `/etc/ssh/sshd_config.d/99-maxzhang.conf`                                                        | `sshd -t`, reload, verify effective `sshd -T` policy; rollback on failure |
| `deploy/docker/daemon.json`                            | `/etc/docker/daemon.json`                                                                        | file sync only; a changed daemon default needs a Docker restart           |
| `docker-compose.yml`                                   | `$DEPLOY_PATH/docker-compose.yml`                                                                | pull, migrate with rollback, `up -d --remove-orphans`                     |
| `deploy/server/apply-server-config.sh`                 | `$DEPLOY_PATH/deploy/server/apply-server-config.sh`                                              | run by the deploy job with `sudo -n bash`                                 |

Secrets stay out of the repository: the deploy job writes `.env` from GitHub Actions secrets, restricts it to mode `600`, and the config sync never touches it.

## Deploy flow

1. The `verify` job runs `bash -n deploy/server/apply-server-config.sh` and parses `deploy/docker/daemon.json` as JSON.
2. `build-images` builds and pushes multi-arch images to GHCR.
3. The `deploy` job SCPs `docker-compose.yml` and the `deploy/` directory to `$DEPLOY_PATH`.
4. `sudo -n bash deploy/server/apply-server-config.sh` runs before any application container changes. It copies existing files to `/var/backups/maxzhang/<UTC timestamp>-config/`, installs the files above, and rolls back Nginx or sshd automatically when validation or reload fails. A failed apply aborts the deployment with the old containers still serving.
5. The job writes `.env` (secrets plus `IMAGE_TAG=sha-<commit>`), logs in to GHCR with a temporary `DOCKER_CONFIG`, prunes Docker build cache and images older than seven days, pulls images, stops `app`, runs migrations with `docker compose start app` rollback, and runs `docker compose up -d --remove-orphans`.
6. IndexNow is notified for changed URLs.

Images are built only in CI, so the host never needs build cache; pruning before pulling keeps the 59 GB system disk healthy.

## Nginx behavior

- **TLS and HTTP/2:** apex and `www` listen on 443 with HTTP/2; port 80 serves ACME challenges from `/var/www/certbot` and redirects to `https://maxzhang.site`. `www` redirects to the apex. Certificates come from Let's Encrypt via snap certbot (`snap.certbot.renew.timer`); `ssl_protocols TLSv1.2 TLSv1.3` is set globally and by `/etc/letsencrypt/options-ssl-nginx.conf`.
- **Compression:** gzip level 5 for text, CSS, JavaScript, JSON, manifest, XML, RSS, and SVG, with `Vary: Accept-Encoding`.
- **Caching:** the app owns hashed `/assets/*` (`public, max-age=31536000, immutable`) and sitemap/RSS/llms cache headers. Nginx adds `no-cache` for HTML, `no-store` for `/_serverFn/`, and one day for `/media/`, `/sketches/`, icons, manifest, and robots.
- **Weak ETags:** gzip turns upstream ETags into `W/"..."`. A map strips the `W/` prefix from `If-None-Match` before proxying so conditional requests still return 304.
- **Security headers:** `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Strict-Transport-Security` (one year), and `Permissions-Policy` (camera, geolocation, microphone disabled), and `X-Permitted-Cross-Domain-Policies: none` (blocks legacy cross-domain policy files). `server_tokens off` hides the nginx version. CSP is intentionally omitted because the app uses inline boot and analytics scripts.
- **Upgrades:** `Connection: upgrade` is sent upstream only when the client asks for an upgrade.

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

To roll back the application only, check out the previous commit and let the pipeline deploy its `sha-<commit>` image.
