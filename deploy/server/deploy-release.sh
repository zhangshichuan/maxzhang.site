#!/usr/bin/env bash
# Deploy changed services on the production server.
# Runs from the deployment directory ($DEPLOY_PATH) after CI copies
# docker-compose.yml and deploy/. Environment inputs:
#   IMAGE_TAG            new immutable image tag (sha-<commit>)
#   SERVICES             space-separated runtime services to recreate
#   MIGRATE_CHANGED      true when the migrate image changed
#   COMPOSE_CHANGED      true when docker-compose.yml changed
#   HOST_CONFIG_CHANGED  true when deploy host configuration changed
#   SECRETS_FILE         path to the mode-600 file with managed secrets
#   GHCR_TOKEN, GITHUB_ACTOR  registry credentials for changed images
set -euo pipefail
umask 077

IMAGE_TAG="${IMAGE_TAG:-}"
SERVICES="${SERVICES:-}"
MIGRATE_CHANGED="${MIGRATE_CHANGED:-false}"
COMPOSE_CHANGED="${COMPOSE_CHANGED:-false}"
HOST_CONFIG_CHANGED="${HOST_CONFIG_CHANGED:-false}"
SECRETS_FILE="${SECRETS_FILE:-}"
GHCR_TOKEN="${GHCR_TOKEN:-}"
GITHUB_ACTOR="${GITHUB_ACTOR:-}"

RUNTIME_ORDER="chat news storage tts app"
ALL_SERVICES="app chat news storage tts"

ENV_BACKUP=""
ENV_TMP=""
ENV_EXISTED=false
ENV_WRITTEN=false
RUNTIME_UPDATED=false
APP_STOPPED=false
DEPLOY_OK=false
DOCKER_CONFIG_DIR=""

log() { printf '[deploy] %s\n' "$*"; }
fail() { printf '[deploy] %s\n' "$*" >&2; exit 1; }

case "$MIGRATE_CHANGED" in true|false) ;; *) fail "invalid MIGRATE_CHANGED value" ;; esac
case "$COMPOSE_CHANGED" in true|false) ;; *) fail "invalid COMPOSE_CHANGED value" ;; esac
case "$HOST_CONFIG_CHANGED" in true|false) ;; *) fail "invalid HOST_CONFIG_CHANGED value" ;; esac
[ -n "$IMAGE_TAG" ] || fail "IMAGE_TAG is required"
[ -n "$SECRETS_FILE" ] || fail "SECRETS_FILE is required"
[ -f "$SECRETS_FILE" ] || fail "SECRETS_FILE does not exist"
[ -f docker-compose.yml ] || fail "docker-compose.yml not found in $(pwd)"

contains_service() {
  case " ${SERVICES} " in
    *" $1 "*) return 0 ;;
  esac
  return 1
}

for service in $SERVICES; do
  case " $ALL_SERVICES " in
    *" $service "*) ;;
    *) fail "unknown service in SERVICES: $service" ;;
  esac
done

tag_var_for_service() {
  case "$1" in
    app) printf 'WEB_IMAGE_TAG' ;;
    migrate) printf 'MIGRATE_IMAGE_TAG' ;;
    chat) printf 'CHAT_IMAGE_TAG' ;;
    news) printf 'NEWS_IMAGE_TAG' ;;
    storage) printf 'STORAGE_IMAGE_TAG' ;;
    tts) printf 'TTS_IMAGE_TAG' ;;
    *) fail "unknown service: $1" ;;
  esac
}

old_env_value() {
  local key="$1" line=""
  if [ -f .env ]; then
    line="$(grep -m1 "^${key}=" .env 2>/dev/null || true)"
  fi
  printf '%s' "${line#*=}"
}

restore_old_env() {
  if [ "$ENV_EXISTED" = true ] && [ -n "$ENV_BACKUP" ] && [ -f "$ENV_BACKUP" ]; then
    mv -f "$ENV_BACKUP" .env
    chmod 600 .env
    ENV_BACKUP=""
  else
    rm -f .env
  fi
  ENV_WRITTEN=false
}

cleanup() {
  local status=$?
  set +e
  if [ "$DEPLOY_OK" != true ] && [ "$ENV_WRITTEN" = true ] && [ "$RUNTIME_UPDATED" != true ]; then
    log "deployment failed before runtime updates; restoring previous .env"
    restore_old_env
  fi
  if [ -n "$DOCKER_CONFIG_DIR" ]; then
    DOCKER_CONFIG="$DOCKER_CONFIG_DIR" docker logout ghcr.io >/dev/null 2>&1 || true
    rm -rf "$DOCKER_CONFIG_DIR"
  fi
  if [ -n "$ENV_BACKUP" ]; then rm -f "$ENV_BACKUP"; fi
  if [ -n "$ENV_TMP" ]; then rm -f "$ENV_TMP"; fi
  exit "$status"
}
trap cleanup EXIT

LEGACY_TAG="$(old_env_value IMAGE_TAG)"
[ -n "$LEGACY_TAG" ] || LEGACY_TAG="latest"

compute_new_tag() {
  local service="$1" var old changed=false
  var="$(tag_var_for_service "$service")"
  old="$(old_env_value "$var")"
  [ -n "$old" ] || old="$LEGACY_TAG"
  case "$service" in
    migrate)
      if [ "$MIGRATE_CHANGED" = true ]; then changed=true; fi
      ;;
    *)
      if contains_service "$service"; then changed=true; fi
      ;;
  esac
  if [ "$changed" = true ]; then printf '%s' "$IMAGE_TAG"; else printf '%s' "$old"; fi
}

WEB_TAG="$(compute_new_tag app)"
MIGRATE_TAG="$(compute_new_tag migrate)"
CHAT_TAG="$(compute_new_tag chat)"
NEWS_TAG="$(compute_new_tag news)"
STORAGE_TAG="$(compute_new_tag storage)"
TTS_TAG="$(compute_new_tag tts)"

write_env() {
  if [ -f .env ]; then
    ENV_EXISTED=true
    ENV_BACKUP="$(mktemp "${PWD}/.env.rollback.XXXXXX")"
    cp .env "$ENV_BACKUP"
    chmod 600 "$ENV_BACKUP"
  fi
  ENV_TMP="$(mktemp "${PWD}/.env.new.XXXXXX")"
  chmod 600 "$ENV_TMP"

  if [ -f .env ]; then
    grep -v -E '^(DATABASE_URL|DEEPSEEK_API_KEY|DEEPSEEK_BASE_URL|STORAGE_API_KEY|ADMIN_PASSWORD|NEWS_REFRESH_TOKEN|IMAGE_TAG|WEB_IMAGE_TAG|MIGRATE_IMAGE_TAG|CHAT_IMAGE_TAG|NEWS_IMAGE_TAG|STORAGE_IMAGE_TAG|TTS_IMAGE_TAG)=' .env > "$ENV_TMP" || true
  fi

  local line seen_database=0 seen_deepseek=0 seen_deepseek_base_url=0 seen_storage=0 seen_admin=0 seen_news=0
  while IFS= read -r line || [ -n "$line" ]; do
    case "$line" in
      DATABASE_URL=*) seen_database=$((seen_database + 1)); printf '%s\n' "$line" >> "$ENV_TMP" ;;
      DEEPSEEK_API_KEY=*) seen_deepseek=$((seen_deepseek + 1)); printf '%s\n' "$line" >> "$ENV_TMP" ;;
      DEEPSEEK_BASE_URL=*) seen_deepseek_base_url=$((seen_deepseek_base_url + 1)); printf '%s\n' "$line" >> "$ENV_TMP" ;;
      STORAGE_API_KEY=*) seen_storage=$((seen_storage + 1)); printf '%s\n' "$line" >> "$ENV_TMP" ;;
      ADMIN_PASSWORD=*) seen_admin=$((seen_admin + 1)); printf '%s\n' "$line" >> "$ENV_TMP" ;;
      NEWS_REFRESH_TOKEN=*) seen_news=$((seen_news + 1)); printf '%s\n' "$line" >> "$ENV_TMP" ;;
      '') ;;
      *)
        rm -f "$ENV_TMP"
        ENV_TMP=""
        fail "secrets file contains an unexpected line"
        ;;
    esac
  done < "$SECRETS_FILE"

  if [ "$seen_database" -ne 1 ] || [ "$seen_deepseek" -ne 1 ] || [ "$seen_deepseek_base_url" -ne 1 ] || [ "$seen_storage" -ne 1 ] ||
    [ "$seen_admin" -ne 1 ] || [ "$seen_news" -ne 1 ]; then
    rm -f "$ENV_TMP"
    ENV_TMP=""
    fail "secrets file must contain each managed key exactly once"
  fi

  {
    printf 'WEB_IMAGE_TAG=%s\n' "$WEB_TAG"
    printf 'MIGRATE_IMAGE_TAG=%s\n' "$MIGRATE_TAG"
    printf 'CHAT_IMAGE_TAG=%s\n' "$CHAT_TAG"
    printf 'NEWS_IMAGE_TAG=%s\n' "$NEWS_TAG"
    printf 'STORAGE_IMAGE_TAG=%s\n' "$STORAGE_TAG"
    printf 'TTS_IMAGE_TAG=%s\n' "$TTS_TAG"
  } >> "$ENV_TMP"

  chmod 600 "$ENV_TMP"
  mv -f "$ENV_TMP" .env
  ENV_TMP=""
  chmod 600 .env
  ENV_WRITTEN=true
}

abort_deploy() {
  printf '[deploy] %s\n' "$1" >&2
  if [ "$APP_STOPPED" = true ]; then
    log "restarting previous app container"
    docker compose start app 2>/dev/null || true
  fi
  exit 1
}

CHANGED_RUNTIME=""
for service in $RUNTIME_ORDER; do
  if contains_service "$service"; then
    CHANGED_RUNTIME="${CHANGED_RUNTIME:+${CHANGED_RUNTIME} }${service}"
  fi
done

NEEDS_DOCKER=false
if [ -n "$CHANGED_RUNTIME" ] || [ "$MIGRATE_CHANGED" = true ] || [ "$COMPOSE_CHANGED" = true ]; then
  NEEDS_DOCKER=true
fi

if [ "$HOST_CONFIG_CHANGED" = true ]; then
  log "host configuration changed; applying deploy/server/apply-server-config.sh"
  sudo -n bash deploy/server/apply-server-config.sh
else
  log "host configuration unchanged; skipping apply-server-config.sh"
fi

write_env
log "updated .env (tag $IMAGE_TAG)"

if [ "$NEEDS_DOCKER" = true ]; then
  NEWS_HEALTH=""
  if docker compose ps --status running --services 2>/dev/null | grep -qx news; then
    NEWS_HEALTH="$(docker compose exec -T news wget -qO- http://127.0.0.1:9002/healthz 2>/dev/null || true)"
  fi
  log "news health before deploy: ${NEWS_HEALTH:-unavailable}"
  [ -n "$GHCR_TOKEN" ] || fail "GHCR_TOKEN is required for container updates"
  [ -n "$GITHUB_ACTOR" ] || fail "GITHUB_ACTOR is required for container updates"
  DOCKER_CONFIG_DIR="$(mktemp -d)"
  export DOCKER_CONFIG="$DOCKER_CONFIG_DIR"
  if ! printf '%s' "$GHCR_TOKEN" | docker login ghcr.io -u "$GITHUB_ACTOR" --password-stdin >/dev/null; then
    fail "GHCR login failed"
  fi

  docker builder prune -af >/dev/null 2>&1 || true
  docker image prune -af --filter "until=168h" >/dev/null 2>&1 || true

  if [ -n "$CHANGED_RUNTIME" ]; then
    log "pulling changed runtime images: $CHANGED_RUNTIME"
    if ! docker compose pull $CHANGED_RUNTIME; then
      fail "failed to pull changed runtime images"
    fi
  fi
  if [ "$MIGRATE_CHANGED" = true ]; then
    log "pulling migrate image"
    if ! docker compose --profile migrate pull migrate; then
      fail "failed to pull migrate image"
    fi
  fi
fi

if [ "$MIGRATE_CHANGED" = true ]; then
  log "migrate image changed; stopping app for database migration"
  docker compose stop app 2>/dev/null || true
  APP_STOPPED=true
  if ! docker compose run --rm migrate; then
    abort_deploy "database migration failed"
  fi
  if ! docker compose run --rm migrate ./node_modules/.bin/prisma migrate status; then
    abort_deploy "migration status check failed"
  fi
fi

if [ "$COMPOSE_CHANGED" = true ]; then
  RUNTIME_UPDATED=true
  log "compose changed; reconciling stack"
  if ! docker compose up -d --remove-orphans; then
    abort_deploy "compose reconcile failed"
  fi
  APP_STOPPED=false
else
  if [ -n "$CHANGED_RUNTIME" ]; then
    RUNTIME_UPDATED=true
    for service in $RUNTIME_ORDER; do
      if contains_service "$service"; then
        log "updating service: $service"
        if ! docker compose up -d --no-deps "$service"; then
          abort_deploy "failed to start service: $service"
        fi
        if [ "$service" = app ]; then APP_STOPPED=false; fi
      fi
    done
  fi
  if [ "$MIGRATE_CHANGED" = true ] && ! contains_service app; then
    RUNTIME_UPDATED=true
    log "restarting app after migration"
    if ! docker compose start app; then
      abort_deploy "failed to restart app after migration"
    fi
    APP_STOPPED=false
  fi
fi

DEPLOY_OK=true
log "deployment complete"
