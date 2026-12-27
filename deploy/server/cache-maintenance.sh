#!/usr/bin/env bash
# Unified host-side cache and temporary-data maintenance for maxzhang.site.
# Installed to /usr/local/sbin/maxzhang-cache-maintenance by apply-server-config.sh
# and scheduled daily by maxzhang-cache-maintenance.timer.
set -euo pipefail
umask 022

BACKUP_ROOT="${BACKUP_ROOT:-/var/backups/maxzhang}"
BACKUP_KEEP="${BACKUP_KEEP:-14}"
IMAGE_MAX_AGE="${IMAGE_MAX_AGE:-168h}"
CONTAINER_MAX_AGE="${CONTAINER_MAX_AGE:-168h}"
JOURNAL_MAX_SIZE="${JOURNAL_MAX_SIZE:-200M}"

log() {
    printf '[cache-maintenance] %s\n' "$*"
}

have() {
    command -v "$1" >/dev/null 2>&1
}

case "$BACKUP_KEEP" in
    ''|*[!0-9]*)
        log "invalid BACKUP_KEEP value; using 14"
        BACKUP_KEEP=14
        ;;
esac
if [ "$BACKUP_KEEP" -lt 1 ]; then
    log "invalid BACKUP_KEEP value; using 14"
    BACKUP_KEEP=14
fi

log "starting cache maintenance"

# --- Docker artifacts -------------------------------------------------------
# Docker builds happen in CI, never on this host. Keep only what running
# containers reference, and expire unused images/containers after seven days.
if have docker; then
    if docker builder prune -af >/dev/null 2>&1; then
        log "pruned docker build cache"
    else
        log "docker build cache prune failed or unavailable"
    fi
    if docker image prune -af --filter "until=$IMAGE_MAX_AGE" >/dev/null 2>&1; then
        log "pruned unused docker images older than $IMAGE_MAX_AGE"
    else
        log "docker image prune failed or unavailable"
    fi
    if docker container prune -f --filter "until=$CONTAINER_MAX_AGE" >/dev/null 2>&1; then
        log "pruned stopped containers older than $CONTAINER_MAX_AGE"
    else
        log "docker container prune failed or unavailable"
    fi

    # The pre-Go TTS cache volume (tts_data) is discarded cache; remove any
    # matching retired volume only when no container references it. Named
    # user-data volumes (sqlite_data, photos_data, chat_data, news_data,
    # tts_cache) and generic volume pruning are intentionally never touched.
    if volumes="$(docker volume ls --format '{{.Name}}' 2>/dev/null)"; then
        while IFS= read -r volume; do
            [ -n "$volume" ] || continue
            case "$volume" in
                tts_data|*_tts_data) ;;
                *) continue ;;
            esac
            if [ -z "$(docker ps -aq --filter "volume=$volume" 2>/dev/null || true)" ]; then
                if docker volume rm "$volume" >/dev/null 2>&1; then
                    log "removed retired TTS cache volume: $volume"
                else
                    log "failed to remove retired TTS cache volume: $volume"
                fi
            else
                log "keeping in-use retired TTS cache volume: $volume"
            fi
        done <<< "$volumes"
    fi

    docker system df 2>/dev/null || true
fi

# --- Host configuration backups --------------------------------------------
# apply-server-config.sh writes one timestamped *-config directory per host
# config apply. Keep only the newest BACKUP_KEEP snapshots.
if [ -n "$BACKUP_ROOT" ] && [ "$BACKUP_ROOT" != "/" ] && [ -d "$BACKUP_ROOT" ]; then
    shopt -s nullglob
    backups=("$BACKUP_ROOT"/*-config)
    shopt -u nullglob
    total=${#backups[@]}
    if [ "$total" -gt "$BACKUP_KEEP" ]; then
        remove_count=$((total - BACKUP_KEEP))
        IFS=$'\n'
        for target in $(printf '%s\n' "${backups[@]}" | sort | head -n "$remove_count"); do
            log "pruning old config backup: $target"
            rm -rf -- "$target"
        done
        unset IFS
    fi
fi

# --- journald --------------------------------------------------------------
if have journalctl; then
    if journalctl --vacuum-size="$JOURNAL_MAX_SIZE" >/dev/null 2>&1; then
        log "vacuumed journald to $JOURNAL_MAX_SIZE"
    else
        log "journald vacuum failed or unavailable"
    fi
fi

# --- Observability ---------------------------------------------------------
if have df; then
    disk_usage="$(df -h / | awk 'NR==2 {print $3 " used of " $2 " (" $5 ")"}')"
    log "root filesystem: ${disk_usage:-unknown}"
fi

log "done"
