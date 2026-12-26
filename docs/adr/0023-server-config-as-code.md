# ADR-0023: Server Configuration as Code

Status: accepted

Date: 2026-12-26

## Context

The production host is a single Ubuntu 22.04 Lighthouse instance with host Nginx in front of the Docker Compose stack. Nginx hardening (HTTP/2, gzip, cache policy, security headers, history location cleanup) was first applied by hand. Manual edits leave no review history, drift silently from the repository, and make a rebuild guesswork. The Compose stack also published port 3000 on all interfaces and relied on daemon defaults for log rotation.

## Decision

- Keep host-applied configuration under `deploy/`: `deploy/nginx/nginx.conf`, `deploy/nginx/sites/maxzhang.site`, `deploy/nginx/snippets/maxzhang-security-headers.conf`, `deploy/systemd/99-maxzhang.conf`, `deploy/ssh/99-maxzhang.conf`, and `deploy/docker/daemon.json`.
- Add `deploy/server/apply-server-config.sh` to install those files, back up the previous versions to `/var/backups/maxzhang/<UTC timestamp>-config/`, validate with `nginx -t` and `sshd -t`, reload the services, and restore the backup if validation or reload fails.
- The `verify` job syntax-checks the apply script and parses the Docker JSON; the `deploy` job SCPs `docker-compose.yml` plus `deploy/` and runs the apply script with `sudo -n bash` before changing application containers.
- Harden `docker-compose.yml`: bind `app` to `127.0.0.1:3000:3000`, add a shared `x-logging` anchor (json-file, 10m x 3), set `no-new-privileges:true`, and drop all capabilities on long-running services.
- Prune Docker build cache and images older than seven days before pulling new images in the deploy job; images are built only in CI, so the host carries no build cache.
- Document cloud- or package-managed settings (Lighthouse security group, certbot renewal, unattended-upgrades, NTP, journald limits) and rollback steps in `docs/server-config.md`. Keep `.env` out of the repository and untouched by the config sync.

## Consequences

- A push to `main` updates Nginx and host policy together with the application, with a reviewable diff and an automatic rollback path.
- The server needs passwordless sudo for the deploy user; the deploy job fails closed before touching containers when a config validation fails.
- Nginx and sshd reloads are the only immediate host changes; `daemon.json` is synced but a changed Docker daemon default still requires a maintenance restart.
- The production host keeps no build cache and caps its container logs and journal, so the 59 GB disk stays healthy.
- Host firewall and certificate lifecycle remain cloud/package concerns rather than repository files.

## Considered Options

- **Keep editing the server by hand:** rejected — drift, no history, no rollback.
- **Adopt Ansible, Salt, or a config-management service:** rejected — an extra control plane and dependency for one host; a reviewed Bash script plus CI secrets is enough.
- **Bake host config into the app image:** rejected — the container would need host root and Nginx access, violating the non-root container model.
- **Auto-restart Docker whenever `daemon.json` changes:** rejected — a daemon restart interrupts all containers; the rare changes belong in a maintenance window.
