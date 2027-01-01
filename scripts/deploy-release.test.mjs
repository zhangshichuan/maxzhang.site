import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DEPLOY_SCRIPT = path.join(ROOT, 'deploy', 'server', 'deploy-release.sh')
const COMPOSE_FILE = path.join(ROOT, 'docker-compose.yml')

const SECRETS = [
  'DATABASE_URL=file:./fake-prod.db',
  'DEEPSEEK_API_KEY=test-deepseek-key',
  'DEEPSEEK_BASE_URL=https://gateway.example.test/v1',
  'STORAGE_API_KEY=test-storage-key',
  'ADMIN_PASSWORD=test-admin-password',
  'NEWS_REFRESH_TOKEN=test-news-token',
]
const SECRET_VALUES = [
  'file:./fake-prod.db',
  'test-deepseek-key',
  'https://gateway.example.test/v1',
  'test-storage-key',
  'test-admin-password',
  'test-news-token',
  'ghcr-fake-token',
]

const BASE_ENV =
  [
    'DATABASE_URL=old-db',
    'DEEPSEEK_API_KEY=old-deepseek',
    'DEEPSEEK_BASE_URL=https://old-gateway.example.test/v1',
    'STORAGE_API_KEY=old-storage',
    'ADMIN_PASSWORD=old-admin',
    'NEWS_REFRESH_TOKEN=old-news',
    'WEB_IMAGE_TAG=sha-web-old',
    'MIGRATE_IMAGE_TAG=sha-migrate-old',
    'CHAT_IMAGE_TAG=sha-chat-old',
    'NEWS_IMAGE_TAG=sha-news-old',
    'STORAGE_IMAGE_TAG=sha-storage-old',
    'TTS_IMAGE_TAG=sha-tts-old',
    'NEWS_MAX_ITEMS=50',
  ].join('\n') + '\n'

function writeExecutable(file, content) {
  writeFileSync(file, content)
  chmodSync(file, 0o755)
}

function setup() {
  const dir = mkdtempSync(path.join(tmpdir(), 'deploy-release-'))
  const binDir = path.join(dir, 'bin')
  const serverDir = path.join(dir, 'deploy', 'server')
  mkdirSync(binDir, { recursive: true })
  mkdirSync(serverDir, { recursive: true })
  writeFileSync(path.join(dir, 'docker-compose.yml'), readFileSync(COMPOSE_FILE))
  writeFileSync(path.join(serverDir, 'deploy-release.sh'), readFileSync(DEPLOY_SCRIPT))
  writeFileSync(path.join(serverDir, 'apply-server-config.sh'), '#!/usr/bin/env bash\nexit 0\n')

  const fakeDocker = [
    '#!/usr/bin/env bash',
    'set -euo pipefail',
    'printf "docker config=%s args=%s\\n" "${DOCKER_CONFIG:-}" "$*" >> "${DOCKER_LOG:?}"',
    'if [ "${1:-}" = "login" ]; then',
    '  cat >/dev/null || true',
    'fi',
    'if [ -n "${FAIL_ON:-}" ] && printf "%s\\n" "$*" | grep -Eq "${FAIL_ON}"; then',
    '  printf "fake docker failure for: %s\\n" "$*" >&2',
    '  exit 1',
    'fi',
    'exit 0',
  ].join('\n')
  writeExecutable(path.join(binDir, 'docker'), fakeDocker)

  const fakeSudo = [
    '#!/usr/bin/env bash',
    'set -euo pipefail',
    'printf "sudo %s\\n" "$*" >> "${SUDO_LOG:?}"',
    'exit 0',
  ].join('\n')
  writeExecutable(path.join(binDir, 'sudo'), fakeSudo)

  return { dir, binDir, dockerLog: path.join(dir, 'docker.log'), sudoLog: path.join(dir, 'sudo.log') }
}

function readLines(file) {
  if (!existsSync(file)) return []
  return readFileSync(file, 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

function dockerArgs(lines) {
  return lines.map((line) => line.slice(line.indexOf(' args=') + 6))
}

function runDeploy(fixture, { envFile, env = {}, secrets = SECRETS }) {
  const { dir, binDir, dockerLog, sudoLog } = fixture
  writeFileSync(dockerLog, '')
  writeFileSync(sudoLog, '')
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.env.')) rmSync(path.join(dir, name), { force: true })
  }
  const envPath = path.join(dir, '.env')
  if (envFile === null) rmSync(envPath, { force: true })
  else {
    writeFileSync(envPath, envFile)
    chmodSync(envPath, 0o600)
  }

  const secretsFile = path.join(dir, 'secrets.env')
  writeFileSync(secretsFile, secrets.join('\n') + '\n')
  chmodSync(secretsFile, 0o600)

  const result = spawnSync('bash', ['deploy/server/deploy-release.sh'], {
    cwd: dir,
    encoding: 'utf8',
    env: {
      ...process.env,
      PATH: `${binDir}:${process.env.PATH}`,
      DOCKER_LOG: dockerLog,
      SUDO_LOG: sudoLog,
      DOCKER_CONFIG: '',
      IMAGE_TAG: 'sha-new',
      SERVICES: '',
      MIGRATE_CHANGED: 'false',
      COMPOSE_CHANGED: 'false',
      HOST_CONFIG_CHANGED: 'false',
      GHCR_TOKEN: 'ghcr-fake-token',
      GITHUB_ACTOR: 'fake-actor',
      SECRETS_FILE: secretsFile,
      ...env,
    },
  })

  const dockerLines = readLines(dockerLog)
  const sudoLines = readLines(sudoLog)
  const envExists = existsSync(envPath)
  const envContent = envExists ? readFileSync(envPath, 'utf8') : ''
  const envMode = envExists ? (statSync(envPath).mode & 0o777).toString(8) : null
  const leftovers = readdirSync(dir).filter((name) => name.startsWith('.env.'))
  rmSync(secretsFile, { force: true })
  return {
    status: result.status,
    stdout: result.stdout,
    stderr: result.stderr,
    dockerLines,
    dockerArgs: dockerArgs(dockerLines),
    sudoLines,
    envExists,
    envContent,
    envMode,
    leftovers,
  }
}

function assertNoSecretLeaks(result) {
  const combined = [result.stdout, result.stderr, result.dockerLines.join('\n'), result.sudoLines.join('\n')].join('\n')
  for (const value of SECRET_VALUES) {
    assert.equal(combined.includes(value), false, `secret leaked: ${value}`)
  }
}

function assertEnvTag(env, key, value) {
  assert.match(env, new RegExp(`^${key}=${value}$`, 'm'))
}

test('news-only release pulls and starts only news while preserving other tags and extra env keys', () => {
  const fixture = setup()
  try {
    const result = runDeploy(fixture, {
      envFile: BASE_ENV,
      env: { SERVICES: 'news', IMAGE_TAG: 'sha-news-new' },
    })
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.leftovers.length, 0)
    assert.equal(result.envMode, '600')
    assert.deepEqual(result.sudoLines, [])
    assertNoSecretLeaks(result)

    const env = result.envContent
    assertEnvTag(env, 'NEWS_IMAGE_TAG', 'sha-news-new')
    for (const [key, value] of [
      ['WEB_IMAGE_TAG', 'sha-web-old'],
      ['MIGRATE_IMAGE_TAG', 'sha-migrate-old'],
      ['CHAT_IMAGE_TAG', 'sha-chat-old'],
      ['STORAGE_IMAGE_TAG', 'sha-storage-old'],
      ['TTS_IMAGE_TAG', 'sha-tts-old'],
    ]) {
      assertEnvTag(env, key, value)
    }
    assert.match(env, /^NEWS_MAX_ITEMS=50$/m)
    assert.match(env, /^DATABASE_URL=file:\.\/fake-prod\.db$/m)
    assert.doesNotMatch(env, /old-deepseek/)
    assert.ok(env.split('\n').includes('DEEPSEEK_BASE_URL=https://gateway.example.test/v1'))
    assert.doesNotMatch(env, /old-gateway/)
    assert.doesNotMatch(env, /^IMAGE_TAG=/m)

    const args = result.dockerArgs
    assert.ok(args.includes('login ghcr.io -u fake-actor --password-stdin'))
    assert.ok(args.includes('compose pull news'))
    assert.equal(args.filter((line) => line.startsWith('compose pull ')).length, 1)
    assert.ok(!args.some((line) => line.includes('--profile migrate')))
    assert.ok(!args.some((line) => line.includes('stop app')))
    assert.ok(!args.some((line) => line.includes('run --rm migrate')))
    assert.ok(args.includes('compose up -d --no-deps news'))
    assert.ok(!args.some((line) => line.includes('--no-deps app')))
    assert.ok(!args.some((line) => line.includes('--remove-orphans')))
    assert.ok(args.includes('builder prune -af'))
    assert.ok(args.includes('image prune -af --filter until=168h'))

    const pullIndex = args.indexOf('compose pull news')
    const upIndex = args.indexOf('compose up -d --no-deps news')
    assert.ok(pullIndex < upIndex)
    assert.ok(args.lastIndexOf('logout ghcr.io') > upIndex)

    const loginLine = result.dockerLines.find((line) => line.includes(' args=login '))
    const configDir = /^docker config=(.*?) args=/.exec(loginLine)[1]
    assert.ok(configDir.length > 0)
    assert.equal(existsSync(configDir), false)
  } finally {
    rmSync(fixture.dir, { recursive: true, force: true })
  }
})

test('legacy .env IMAGE_TAG migrates to per-service tags and keeps custom keys', () => {
  const fixture = setup()
  try {
    const legacyEnv =
      [
        'DATABASE_URL=old-db',
        'DEEPSEEK_API_KEY=old-deepseek',
        'STORAGE_API_KEY=old-storage',
        'ADMIN_PASSWORD=old-admin',
        'NEWS_REFRESH_TOKEN=old-news',
        'IMAGE_TAG=sha-legacy',
        'CUSTOM_FLAG=keep-me',
      ].join('\n') + '\n'
    const result = runDeploy(fixture, {
      envFile: legacyEnv,
      env: { SERVICES: 'news', IMAGE_TAG: 'sha-news-new' },
    })
    assert.equal(result.status, 0, result.stderr)
    assertNoSecretLeaks(result)
    assertEnvTag(result.envContent, 'NEWS_IMAGE_TAG', 'sha-news-new')
    for (const key of ['WEB_IMAGE_TAG', 'MIGRATE_IMAGE_TAG', 'CHAT_IMAGE_TAG', 'STORAGE_IMAGE_TAG', 'TTS_IMAGE_TAG']) {
      assertEnvTag(result.envContent, key, 'sha-legacy')
    }
    assert.match(result.envContent, /^CUSTOM_FLAG=keep-me$/m)
    assert.doesNotMatch(result.envContent, /^IMAGE_TAG=/m)
  } finally {
    rmSync(fixture.dir, { recursive: true, force: true })
  }
})

test('migrate-only release pulls migrate, restarts app, and does not pull runtime images', () => {
  const fixture = setup()
  try {
    const result = runDeploy(fixture, {
      envFile: BASE_ENV,
      env: { MIGRATE_CHANGED: 'true', IMAGE_TAG: 'sha-migrate-new' },
    })
    assert.equal(result.status, 0, result.stderr)
    assertNoSecretLeaks(result)
    assertEnvTag(result.envContent, 'MIGRATE_IMAGE_TAG', 'sha-migrate-new')
    assertEnvTag(result.envContent, 'WEB_IMAGE_TAG', 'sha-web-old')
    assertEnvTag(result.envContent, 'NEWS_IMAGE_TAG', 'sha-news-old')

    const args = result.dockerArgs
    assert.ok(args.includes('compose --profile migrate pull migrate'))
    assert.ok(!args.some((line) => /^compose pull /.test(line)))
    assert.ok(args.includes('compose stop app'))
    assert.ok(args.includes('compose run --rm migrate'))
    assert.ok(args.includes('compose run --rm migrate ./node_modules/.bin/prisma migrate status'))
    assert.ok(args.includes('compose start app'))
    assert.ok(!args.some((line) => line.includes('up -d')))
    assert.ok(!args.some((line) => line.includes('--no-deps')))

    const order = [
      args.indexOf('compose --profile migrate pull migrate'),
      args.indexOf('compose stop app'),
      args.indexOf('compose run --rm migrate'),
      args.indexOf('compose run --rm migrate ./node_modules/.bin/prisma migrate status'),
      args.indexOf('compose start app'),
    ]
    for (let i = 1; i < order.length; i += 1) assert.ok(order[i - 1] < order[i], `order failed at ${i}`)
  } finally {
    rmSync(fixture.dir, { recursive: true, force: true })
  }
})

test('web and prisma release pulls app and migrate then runs migration before starting the new app', () => {
  const fixture = setup()
  try {
    const result = runDeploy(fixture, {
      envFile: BASE_ENV,
      env: { SERVICES: 'app', MIGRATE_CHANGED: 'true', IMAGE_TAG: 'sha-web-new' },
    })
    assert.equal(result.status, 0, result.stderr)
    assertNoSecretLeaks(result)
    assertEnvTag(result.envContent, 'WEB_IMAGE_TAG', 'sha-web-new')
    assertEnvTag(result.envContent, 'MIGRATE_IMAGE_TAG', 'sha-web-new')
    assertEnvTag(result.envContent, 'NEWS_IMAGE_TAG', 'sha-news-old')

    const args = result.dockerArgs
    assert.ok(args.includes('compose pull app'))
    assert.ok(args.includes('compose --profile migrate pull migrate'))
    assert.ok(args.includes('compose stop app'))
    assert.ok(args.includes('compose run --rm migrate'))
    assert.ok(args.includes('compose run --rm migrate ./node_modules/.bin/prisma migrate status'))
    assert.ok(args.includes('compose up -d --no-deps app'))
    assert.ok(!args.includes('compose start app'))
    assert.ok(!args.some((line) => line.includes('--remove-orphans')))

    const stop = args.indexOf('compose stop app')
    const migrate = args.indexOf('compose run --rm migrate')
    const status = args.indexOf('compose run --rm migrate ./node_modules/.bin/prisma migrate status')
    const up = args.indexOf('compose up -d --no-deps app')
    assert.ok(stop < migrate && migrate < status && status < up)
  } finally {
    rmSync(fixture.dir, { recursive: true, force: true })
  }
})

test('migration failure restores the previous .env and restarts the previous app', () => {
  const fixture = setup()
  try {
    const result = runDeploy(fixture, {
      envFile: BASE_ENV,
      env: { SERVICES: 'app', MIGRATE_CHANGED: 'true', FAIL_ON: 'compose run --rm migrate$' },
    })
    assert.equal(result.status, 1)
    assert.match(result.stderr, /database migration failed/)
    assertNoSecretLeaks(result)
    assert.equal(result.envContent, BASE_ENV)
    assert.equal(result.envMode, '600')
    assert.equal(result.leftovers.length, 0)

    const args = result.dockerArgs
    assert.ok(args.includes('compose stop app'))
    assert.ok(args.includes('compose run --rm migrate'))
    assert.ok(!args.some((line) => line.includes('migrate status')))
    assert.ok(!args.some((line) => line.includes('up -d')))
    assert.ok(args.includes('compose start app'))
    assert.ok(args.lastIndexOf('logout ghcr.io') > args.indexOf('compose start app'))
  } finally {
    rmSync(fixture.dir, { recursive: true, force: true })
  }
})

test('migration status failure also rolls back', () => {
  const fixture = setup()
  try {
    const result = runDeploy(fixture, {
      envFile: BASE_ENV,
      env: { MIGRATE_CHANGED: 'true', FAIL_ON: 'migrate status' },
    })
    assert.equal(result.status, 1)
    assert.match(result.stderr, /migration status check failed/)
    assert.equal(result.envContent, BASE_ENV)
    const args = result.dockerArgs
    assert.ok(args.includes('compose run --rm migrate ./node_modules/.bin/prisma migrate status'))
    assert.ok(args.includes('compose start app'))
    assert.ok(!args.some((line) => line.includes('up -d')))
  } finally {
    rmSync(fixture.dir, { recursive: true, force: true })
  }
})

test('compose-only change reconciles without pulling, migrating, or changing tags', () => {
  const fixture = setup()
  try {
    const result = runDeploy(fixture, {
      envFile: BASE_ENV,
      env: { COMPOSE_CHANGED: 'true', IMAGE_TAG: 'sha-unused-new' },
    })
    assert.equal(result.status, 0, result.stderr)
    assertNoSecretLeaks(result)
    assertEnvTag(result.envContent, 'WEB_IMAGE_TAG', 'sha-web-old')
    assertEnvTag(result.envContent, 'NEWS_IMAGE_TAG', 'sha-news-old')
    assertEnvTag(result.envContent, 'MIGRATE_IMAGE_TAG', 'sha-migrate-old')
    assert.match(result.envContent, /^NEWS_MAX_ITEMS=50$/m)

    const args = result.dockerArgs
    assert.ok(args.includes('compose up -d --remove-orphans'))
    assert.ok(!args.some((line) => line.startsWith('compose pull')))
    assert.ok(!args.some((line) => line.includes('--profile migrate')))
    assert.ok(!args.some((line) => line.includes('stop app')))
    assert.ok(!args.some((line) => line.includes('run --rm migrate')))
    assert.ok(!args.some((line) => line.includes('--no-deps')))
    assert.ok(args.includes('login ghcr.io -u fake-actor --password-stdin'))
  } finally {
    rmSync(fixture.dir, { recursive: true, force: true })
  }
})

test('host-config-only change applies host config and never touches Docker', () => {
  const fixture = setup()
  try {
    const result = runDeploy(fixture, {
      envFile: BASE_ENV,
      env: { HOST_CONFIG_CHANGED: 'true', IMAGE_TAG: 'sha-unused-new' },
    })
    assert.equal(result.status, 0, result.stderr)
    assertNoSecretLeaks(result)
    assert.deepEqual(result.sudoLines, ['sudo -n bash deploy/server/apply-server-config.sh'])
    assert.deepEqual(result.dockerLines, [])
    assertEnvTag(result.envContent, 'WEB_IMAGE_TAG', 'sha-web-old')
    assertEnvTag(result.envContent, 'NEWS_IMAGE_TAG', 'sha-news-old')
    assert.match(result.envContent, /^NEWS_MAX_ITEMS=50$/m)
  } finally {
    rmSync(fixture.dir, { recursive: true, force: true })
  }
})

test('deploy script sync with no runtime or compose changes is a container no-op', () => {
  const fixture = setup()
  try {
    const result = runDeploy(fixture, {
      envFile: BASE_ENV,
      env: { IMAGE_TAG: 'sha-unused-new' },
    })
    assert.equal(result.status, 0, result.stderr)
    assertNoSecretLeaks(result)
    assert.deepEqual(result.sudoLines, [])
    assert.deepEqual(result.dockerLines, [])
    assertEnvTag(result.envContent, 'NEWS_IMAGE_TAG', 'sha-news-old')
    assert.match(result.envContent, /^NEWS_MAX_ITEMS=50$/m)
  } finally {
    rmSync(fixture.dir, { recursive: true, force: true })
  }
})

test('multi-service release updates backends before app and pulls only those services', () => {
  const fixture = setup()
  try {
    const result = runDeploy(fixture, {
      envFile: BASE_ENV,
      env: { SERVICES: 'app news', IMAGE_TAG: 'sha-multi-new' },
    })
    assert.equal(result.status, 0, result.stderr)
    assertNoSecretLeaks(result)
    assertEnvTag(result.envContent, 'WEB_IMAGE_TAG', 'sha-multi-new')
    assertEnvTag(result.envContent, 'NEWS_IMAGE_TAG', 'sha-multi-new')
    assertEnvTag(result.envContent, 'TTS_IMAGE_TAG', 'sha-tts-old')

    const args = result.dockerArgs
    assert.ok(args.includes('compose pull news app'))
    assert.ok(args.includes('compose up -d --no-deps news'))
    assert.ok(args.includes('compose up -d --no-deps app'))
    assert.ok(!args.some((line) => line.includes('--no-deps tts')))
    const newsUp = args.indexOf('compose up -d --no-deps news')
    const appUp = args.indexOf('compose up -d --no-deps app')
    assert.ok(newsUp < appUp)
  } finally {
    rmSync(fixture.dir, { recursive: true, force: true })
  }
})

test('runtime start failure keeps the new .env for a rerun and cleans temporary credentials', () => {
  const fixture = setup()
  try {
    const result = runDeploy(fixture, {
      envFile: BASE_ENV,
      env: { SERVICES: 'news', IMAGE_TAG: 'sha-news-new', FAIL_ON: 'up -d --no-deps news' },
    })
    assert.equal(result.status, 1)
    assert.match(result.stderr, /failed to start service: news/)
    assertNoSecretLeaks(result)
    assertEnvTag(result.envContent, 'NEWS_IMAGE_TAG', 'sha-news-new')
    assert.equal(result.leftovers.length, 0)
    assert.ok(result.dockerArgs.some((line) => line.includes('logout ghcr.io')))
  } finally {
    rmSync(fixture.dir, { recursive: true, force: true })
  }
})

test('image pull failure restores the previous .env before runtime changes', () => {
  const fixture = setup()
  try {
    const result = runDeploy(fixture, {
      envFile: BASE_ENV,
      env: { SERVICES: 'news', IMAGE_TAG: 'sha-news-new', FAIL_ON: 'compose pull news' },
    })
    assert.equal(result.status, 1)
    assert.match(result.stderr, /failed to pull changed runtime images/)
    assert.equal(result.envContent, BASE_ENV)
    assert.equal(result.leftovers.length, 0)
  } finally {
    rmSync(fixture.dir, { recursive: true, force: true })
  }
})

test('invalid service names, invalid flags, and malformed secrets fail closed', () => {
  const fixture = setup()
  try {
    const badService = runDeploy(fixture, {
      envFile: BASE_ENV,
      env: { SERVICES: 'news;bad', IMAGE_TAG: 'sha-new' },
    })
    assert.equal(badService.status, 1)
    assert.match(badService.stderr, /unknown service in SERVICES/)
    assert.equal(badService.envContent, BASE_ENV)
    assert.deepEqual(badService.dockerLines, [])

    const badFlag = runDeploy(fixture, {
      envFile: BASE_ENV,
      env: { COMPOSE_CHANGED: 'yes' },
    })
    assert.equal(badFlag.status, 1)
    assert.match(badFlag.stderr, /invalid COMPOSE_CHANGED/)
    assert.equal(badFlag.envContent, BASE_ENV)

    const badSecrets = runDeploy(fixture, {
      envFile: BASE_ENV,
      env: { SERVICES: 'news' },
      secrets: [...SECRETS, 'EXTRA_SECRET=do-not-print-this'],
    })
    assert.equal(badSecrets.status, 1)
    assert.match(badSecrets.stderr, /unexpected line/)
    assert.equal(badSecrets.stderr.includes('do-not-print-this'), false)
    assert.equal(badSecrets.envContent, BASE_ENV)
    assert.equal(badSecrets.leftovers.length, 0)
    assert.deepEqual(badSecrets.dockerLines, [])

    const missingGateway = runDeploy(fixture, {
      envFile: BASE_ENV,
      env: { SERVICES: 'news' },
      secrets: SECRETS.filter((line) => !line.startsWith('DEEPSEEK_BASE_URL=')),
    })
    assert.equal(missingGateway.status, 1)
    assert.match(missingGateway.stderr, /must contain each managed key exactly once/)
    assert.equal(missingGateway.envContent, BASE_ENV)
    assert.equal(missingGateway.leftovers.length, 0)
    assert.deepEqual(missingGateway.dockerLines, [])
  } finally {
    rmSync(fixture.dir, { recursive: true, force: true })
  }
})

test('empty DEEPSEEK_BASE_URL secret is accepted and persisted so Compose falls back to the default', () => {
  const fixture = setup()
  try {
    const result = runDeploy(fixture, {
      envFile: BASE_ENV,
      env: { SERVICES: 'news', IMAGE_TAG: 'sha-news-new' },
      secrets: SECRETS.map((line) => (line.startsWith('DEEPSEEK_BASE_URL=') ? 'DEEPSEEK_BASE_URL=' : line)),
    })
    assert.equal(result.status, 0, result.stderr)
    assertNoSecretLeaks(result)
    assert.ok(result.envContent.split('\n').includes('DEEPSEEK_BASE_URL='))
    assert.doesNotMatch(result.envContent, /old-gateway/)
  } finally {
    rmSync(fixture.dir, { recursive: true, force: true })
  }
})
