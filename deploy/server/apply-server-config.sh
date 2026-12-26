#!/usr/bin/env bash
# Apply host-level configuration from deploy/ to the production server.
# Usage (from the deployment directory): sudo -n bash deploy/server/apply-server-config.sh
set -euo pipefail
umask 022

DEPLOY_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKUP_ROOT="/var/backups/maxzhang"
BACKUP_DIR="$BACKUP_ROOT/$(date -u +%Y%m%dT%H%M%SZ)-config"
NGINX_AVAILABLE="/etc/nginx/sites-available/maxzhang.site"
NGINX_ENABLED="/etc/nginx/sites-enabled/maxzhang.site"
JOURNALD_DROPIN="/etc/systemd/journald.conf.d/99-maxzhang.conf"
SSHD_DROPIN="/etc/ssh/sshd_config.d/99-maxzhang.conf"
DOCKER_DAEMON_JSON="/etc/docker/daemon.json"

log() {
    printf '[apply-config] %s\n' "$*"
}

if [ "$(id -u)" -ne 0 ]; then
    echo "apply-server-config.sh must run as root (use sudo -n)" >&2
    exit 1
fi

for file in \
    "$DEPLOY_ROOT/nginx/nginx.conf" \
    "$DEPLOY_ROOT/nginx/sites/maxzhang.site" \
    "$DEPLOY_ROOT/nginx/snippets/maxzhang-security-headers.conf" \
    "$DEPLOY_ROOT/systemd/99-maxzhang.conf" \
    "$DEPLOY_ROOT/ssh/99-maxzhang.conf" \
    "$DEPLOY_ROOT/docker/daemon.json"; do
    if [ ! -f "$file" ]; then
        echo "missing deploy file: $file" >&2
        exit 1
    fi
done

mkdir -p "$BACKUP_DIR/nginx" "$BACKUP_DIR/systemd" "$BACKUP_DIR/ssh" "$BACKUP_DIR/docker"
chmod 700 "$BACKUP_DIR"

backup_file() {
    local src="$1"
    local dest="$2"
    if [ -e "$src" ] || [ -L "$src" ]; then
        cp -a "$src" "$dest"
    fi
}

# --- nginx ----------------------------------------------------------------
backup_file /etc/nginx/nginx.conf "$BACKUP_DIR/nginx/nginx.conf"
backup_file "$NGINX_AVAILABLE" "$BACKUP_DIR/nginx/maxzhang.site.available"
backup_file /etc/nginx/snippets/maxzhang-security-headers.conf "$BACKUP_DIR/nginx/maxzhang-security-headers.conf"
if [ -L "$NGINX_ENABLED" ]; then
    readlink "$NGINX_ENABLED" > "$BACKUP_DIR/nginx/enabled.symlink-target"
    cp -a "$NGINX_ENABLED" "$BACKUP_DIR/nginx/maxzhang.site.enabled"
elif [ -e "$NGINX_ENABLED" ]; then
    cp -a "$NGINX_ENABLED" "$BACKUP_DIR/nginx/maxzhang.site.enabled"
fi
if [ -e /etc/nginx/sites-enabled/default ] || [ -L /etc/nginx/sites-enabled/default ]; then
    cp -a /etc/nginx/sites-enabled/default "$BACKUP_DIR/nginx/default.enabled"
fi

restore_nginx() {
    set +e
    log "restoring previous nginx configuration"
    if [ -f "$BACKUP_DIR/nginx/nginx.conf" ]; then
        install -m 0644 -o root -g root "$BACKUP_DIR/nginx/nginx.conf" /etc/nginx/nginx.conf
    fi
    if [ -f "$BACKUP_DIR/nginx/maxzhang.site.available" ]; then
        install -m 0644 -o root -g root "$BACKUP_DIR/nginx/maxzhang.site.available" "$NGINX_AVAILABLE"
    fi
    if [ -f "$BACKUP_DIR/nginx/maxzhang-security-headers.conf" ]; then
        install -m 0644 -o root -g root "$BACKUP_DIR/nginx/maxzhang-security-headers.conf" /etc/nginx/snippets/maxzhang-security-headers.conf
    fi
    if [ -f "$BACKUP_DIR/nginx/enabled.symlink-target" ]; then
        ln -sfn "$(cat "$BACKUP_DIR/nginx/enabled.symlink-target")" "$NGINX_ENABLED"
    elif [ -f "$BACKUP_DIR/nginx/maxzhang.site.enabled" ]; then
        rm -f "$NGINX_ENABLED"
        install -m 0644 -o root -g root "$BACKUP_DIR/nginx/maxzhang.site.enabled" "$NGINX_ENABLED"
    fi
    if [ -f "$BACKUP_DIR/nginx/default.enabled" ]; then
        cp -a "$BACKUP_DIR/nginx/default.enabled" /etc/nginx/sites-enabled/default
    fi
    nginx -t && systemctl reload nginx
    set -e
}

log "installing nginx configuration"
install -m 0644 -o root -g root "$DEPLOY_ROOT/nginx/nginx.conf" /etc/nginx/nginx.conf
install -m 0644 -o root -g root "$DEPLOY_ROOT/nginx/snippets/maxzhang-security-headers.conf" /etc/nginx/snippets/maxzhang-security-headers.conf
install -m 0644 -o root -g root "$DEPLOY_ROOT/nginx/sites/maxzhang.site" "$NGINX_AVAILABLE"
if [ -L "$NGINX_ENABLED" ] && [ "$(readlink "$NGINX_ENABLED")" = "../sites-available/maxzhang.site" ]; then
    :
else
    rm -f "$NGINX_ENABLED"
    ln -s ../sites-available/maxzhang.site "$NGINX_ENABLED"
fi
if [ -e /etc/nginx/sites-enabled/default ] || [ -L /etc/nginx/sites-enabled/default ]; then
    log "disabling stock default nginx site"
    rm -f /etc/nginx/sites-enabled/default
fi
if ! nginx -t; then
    restore_nginx
    echo "nginx configuration test failed; previous configuration restored" >&2
    exit 1
fi
if ! systemctl reload nginx; then
    restore_nginx
    echo "nginx reload failed; previous configuration restored" >&2
    exit 1
fi
log "nginx configuration reloaded"

# --- journald -------------------------------------------------------------
backup_file /etc/systemd/journald.conf "$BACKUP_DIR/systemd/journald.conf"
backup_file "$JOURNALD_DROPIN" "$BACKUP_DIR/systemd/99-maxzhang.conf"
mkdir -p /etc/systemd/journald.conf.d
log "installing journald limits"
install -m 0644 -o root -g root "$DEPLOY_ROOT/systemd/99-maxzhang.conf" "$JOURNALD_DROPIN"
if ! systemctl restart systemd-journald; then
    set +e
    if [ -f "$BACKUP_DIR/systemd/99-maxzhang.conf" ]; then
        install -m 0644 -o root -g root "$BACKUP_DIR/systemd/99-maxzhang.conf" "$JOURNALD_DROPIN"
    else
        rm -f "$JOURNALD_DROPIN"
    fi
    systemctl restart systemd-journald
    set -e
    echo "journald restart failed; previous configuration restored" >&2
    exit 1
fi
journalctl --vacuum-size=200M > /dev/null || true

# --- sshd -----------------------------------------------------------------
backup_file "$SSHD_DROPIN" "$BACKUP_DIR/ssh/99-maxzhang.conf"
mkdir -p /etc/ssh/sshd_config.d

restore_sshd() {
    set +e
    log "restoring previous sshd configuration"
    if [ -f "$BACKUP_DIR/ssh/99-maxzhang.conf" ]; then
        install -m 0644 -o root -g root "$BACKUP_DIR/ssh/99-maxzhang.conf" "$SSHD_DROPIN"
    else
        rm -f "$SSHD_DROPIN"
    fi
    sshd -t && systemctl reload ssh
    set -e
}

if ! cmp -s "$DEPLOY_ROOT/ssh/99-maxzhang.conf" "$SSHD_DROPIN" 2>/dev/null; then
    log "installing sshd hardening"
    install -m 0644 -o root -g root "$DEPLOY_ROOT/ssh/99-maxzhang.conf" "$SSHD_DROPIN"
    if ! sshd -t; then
        restore_sshd
        echo "sshd configuration test failed; previous configuration restored" >&2
        exit 1
    fi
    if ! systemctl reload ssh; then
        restore_sshd
        echo "sshd reload failed; previous configuration restored" >&2
        exit 1
    fi
    if ! effective="$(sshd -T)"; then
        restore_sshd
        echo "sshd effective configuration check failed; previous configuration restored" >&2
        exit 1
    fi
    sshd_ok=1
    for expected in "passwordauthentication no" "pubkeyauthentication yes"; do
        if ! grep -qx "$expected" <<< "$effective"; then
            sshd_ok=0
        fi
    done
    # OpenSSH normalizes PermitRootLogin prohibit-password to without-password in sshd -T.
    if ! grep -qE '^permitrootlogin (prohibit-password|without-password)$' <<< "$effective"; then
        sshd_ok=0
    fi
    if [ "$sshd_ok" -ne 1 ]; then
        restore_sshd
        echo "sshd effective configuration mismatch; previous configuration restored" >&2
        exit 1
    fi
else
    log "sshd configuration already in sync"
fi

# --- docker daemon defaults ----------------------------------------------
backup_file "$DOCKER_DAEMON_JSON" "$BACKUP_DIR/docker/daemon.json"
mkdir -p /etc/docker
if ! cmp -s "$DEPLOY_ROOT/docker/daemon.json" "$DOCKER_DAEMON_JSON" 2>/dev/null; then
    log "updating docker daemon defaults"
    install -m 0644 -o root -g root "$DEPLOY_ROOT/docker/daemon.json" "$DOCKER_DAEMON_JSON"
    log "docker daemon.json changed; restart Docker during a maintenance window to activate it"
else
    log "docker daemon.json already in sync"
fi

log "done; backup at $BACKUP_DIR"
