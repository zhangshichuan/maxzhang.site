import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SCRIPT = path.join(ROOT, 'deploy', 'server', 'cache-maintenance.sh')

function writeExecutable(file, content) {
  writeFileSync(file, content)
  chmodSync(file, 0o755)
}

function setup() {
  const dir = mkdtempSync(path.join(tmpdir(), 'cache-maintenance-'))
  const binDir = path.join(dir, 'bin')
  const backupRoot = path.join(dir, 'backups')
  mkdirSync(binDir, { recursive: true })
  mkdirSync(backupRoot, { recursive: true })

  const dockerLog = path.join(dir, 'docker.log')
  const journalLog = path.join(dir, 'journal.log')
  writeFileSync(dockerLog, '')
  writeFileSync(journalLog, '')

  const fakeDocker = [
    '#!/usr/bin/env bash',
    'set -euo pipefail',
    'printf "%s\\n" "$*" >> "${DOCKER_LOG:?}"',
    'case "$*" in',
    '  "volume ls --format {{.Name}}")',
    '    printf "%s\\n" "maxzhangsite_tts_data" "other_tts_data" "maxzhangsite_tts_cache" "sqlite_data" "photos_data"',
    '    ;;',
    '  "ps -aq --filter volume=maxzhangsite_tts_data")',
    '    ;;',
    '  "ps -aq --filter volume=other_tts_data")',
    '    printf "%s\\n" "cid-in-use"',
    '    ;;',
    'esac',
    'exit 0',
  ].join('\n')
  writeExecutable(path.join(binDir, 'docker'), fakeDocker)

  const fakeJournalctl = [
    '#!/usr/bin/env bash',
    'set -euo pipefail',
    'printf "%s\\n" "$*" >> "${JOURNAL_LOG:?}"',
    'exit 0',
  ].join('\n')
  writeExecutable(path.join(binDir, 'journalctl'), fakeJournalctl)

  return { dir, binDir, backupRoot, dockerLog, journalLog }
}

function runScript(fixture, env = {}) {
  return spawnSync('bash', [SCRIPT], {
    encoding: 'utf8',
    env: {
      ...process.env,
      PATH: fixture.binDir + path.delimiter + process.env.PATH,
      BACKUP_ROOT: fixture.backupRoot,
      BACKUP_KEEP: '2',
      DOCKER_LOG: fixture.dockerLog,
      JOURNAL_LOG: fixture.journalLog,
      ...env,
    },
  })
}

function lines(file) {
  return readFileSync(file, 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

test('prunes Docker artifacts and only unused retired TTS cache volumes', () => {
  const fixture = setup()
  try {
    const result = runScript(fixture)
    assert.equal(result.status, 0, result.stderr)

    const dockerArgs = lines(fixture.dockerLog)
    assert.ok(dockerArgs.includes('builder prune -af'))
    assert.ok(dockerArgs.includes('image prune -af --filter until=168h'))
    assert.ok(dockerArgs.includes('container prune -f --filter until=168h'))
    assert.ok(dockerArgs.includes('volume rm maxzhangsite_tts_data'))
    assert.ok(!dockerArgs.includes('volume rm other_tts_data'))
    assert.ok(!dockerArgs.some((args) => args.includes('volume rm maxzhangsite_tts_cache')))
    assert.ok(!dockerArgs.some((args) => args.includes('volume rm sqlite_data')))
    assert.ok(!dockerArgs.some((args) => args.startsWith('volume prune')))
    assert.ok(result.stdout.includes('removed retired TTS cache volume: maxzhangsite_tts_data'))
    assert.ok(result.stdout.includes('keeping in-use retired TTS cache volume: other_tts_data'))
  } finally {
    rmSync(fixture.dir, { recursive: true, force: true })
  }
})

test('keeps the newest config backups and leaves unrelated entries alone', () => {
  const fixture = setup()
  try {
    const names = ['20260101T000000Z-config', '20260102T000000Z-config', '20260103T000000Z-config']
    for (const name of names) mkdirSync(path.join(fixture.backupRoot, name))
    mkdirSync(path.join(fixture.backupRoot, 'unrelated'))

    const result = runScript(fixture)
    assert.equal(result.status, 0, result.stderr)

    assert.equal(existsSync(path.join(fixture.backupRoot, names[0])), false)
    assert.equal(existsSync(path.join(fixture.backupRoot, names[1])), true)
    assert.equal(existsSync(path.join(fixture.backupRoot, names[2])), true)
    assert.equal(existsSync(path.join(fixture.backupRoot, 'unrelated')), true)
  } finally {
    rmSync(fixture.dir, { recursive: true, force: true })
  }
})

test('vacuums journald to the configured size and tolerates a missing backup root', () => {
  const fixture = setup()
  try {
    const result = runScript(fixture, {
      BACKUP_ROOT: path.join(fixture.dir, 'missing'),
      JOURNAL_MAX_SIZE: '150M',
    })
    assert.equal(result.status, 0, result.stderr)
    assert.deepEqual(lines(fixture.journalLog), ['--vacuum-size=150M'])
  } finally {
    rmSync(fixture.dir, { recursive: true, force: true })
  }
})
