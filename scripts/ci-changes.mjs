#!/usr/bin/env node
/**
 * Classify repository changes into the images, Compose services, and host
 * configuration updates needed by a push to main or a manual dispatch.
 *
 * Writes step outputs to GITHUB_OUTPUT when set; otherwise prints them.
 */
import { execFileSync } from 'node:child_process'
import { appendFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export const IMAGE_DEFINITIONS = [
  { name: 'web', context: '.', file: 'apps/web/Dockerfile' },
  { name: 'migrate', context: 'apps/web', file: 'apps/web/Dockerfile.prisma' },
  { name: 'chat', context: 'apps/services/chat', file: 'apps/services/chat/Dockerfile' },
  { name: 'news', context: 'apps/services/news', file: 'apps/services/news/Dockerfile' },
  { name: 'storage', context: 'apps/services/storage', file: 'apps/services/storage/Dockerfile' },
  { name: 'tts', context: 'apps/services/tts', file: 'apps/services/tts/Dockerfile' },
]

export const RUNTIME_SERVICES = ['app', 'chat', 'news', 'storage', 'tts']

const GO_SERVICES = ['chat', 'news', 'storage', 'tts']
const WEB_ROOT_FILES = new Set(['package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml', '.dockerignore'])
const WEB_IGNORED_FILES = new Set(['apps/web/Dockerfile.prisma', 'apps/web/.dockerignore', 'apps/web/vitest.config.ts'])
const WEB_IGNORED_PREFIXES = ['apps/web/tests/']
const MIGRATE_FILES = new Set([
  'apps/web/prisma.config.ts',
  'apps/web/package.json',
  'apps/web/Dockerfile.prisma',
  'apps/web/.dockerignore',
])
const HOST_CONFIG_FILES = new Set(['deploy/server/apply-server-config.sh', 'deploy/server/cache-maintenance.sh'])
const HOST_CONFIG_PREFIXES = ['deploy/nginx/', 'deploy/systemd/', 'deploy/ssh/', 'deploy/docker/']
const DEPLOY_SERVER_PREFIX = 'deploy/server/'

export function emptyPlan() {
  return {
    images: [],
    services: [],
    migrate: false,
    composeChanged: false,
    hostConfigChanged: false,
    deployConfigChanged: false,
    shouldDeploy: false,
  }
}

export function fullDeploymentPlan() {
  return {
    images: IMAGE_DEFINITIONS.map((image) => ({ ...image })),
    services: [...RUNTIME_SERVICES],
    migrate: true,
    composeChanged: true,
    hostConfigChanged: true,
    deployConfigChanged: true,
    shouldDeploy: true,
  }
}

export function classifyFiles(files) {
  const changed = new Set()
  let composeChanged = false
  let hostConfigChanged = false
  let deployServerChanged = false

  for (const raw of files) {
    const file = raw.replace(/^\.\//, '')
    if (!file) continue

    if (file === 'docker-compose.yml') composeChanged = true
    if (HOST_CONFIG_FILES.has(file) || HOST_CONFIG_PREFIXES.some((prefix) => file.startsWith(prefix))) {
      hostConfigChanged = true
    }
    if (file.startsWith(DEPLOY_SERVER_PREFIX)) deployServerChanged = true

    if (
      WEB_ROOT_FILES.has(file) ||
      (file.startsWith('apps/web/') &&
        !WEB_IGNORED_FILES.has(file) &&
        !WEB_IGNORED_PREFIXES.some((prefix) => file.startsWith(prefix)))
    ) {
      changed.add('web')
    }
    if (file.startsWith('apps/web/prisma/') || MIGRATE_FILES.has(file)) changed.add('migrate')
    for (const service of GO_SERVICES) {
      if (file.startsWith(`apps/services/${service}/`)) changed.add(service)
    }
  }

  const images = IMAGE_DEFINITIONS.filter((image) => changed.has(image.name)).map((image) => ({ ...image }))
  const runtimeChanged = new Set()
  if (changed.has('web')) runtimeChanged.add('app')
  for (const service of GO_SERVICES) {
    if (changed.has(service)) runtimeChanged.add(service)
  }
  const services = RUNTIME_SERVICES.filter((service) => runtimeChanged.has(service))
  const migrate = changed.has('migrate')
  const deployConfigChanged = composeChanged || hostConfigChanged || deployServerChanged

  return {
    images,
    services,
    migrate,
    composeChanged,
    hostConfigChanged,
    deployConfigChanged,
    shouldDeploy: images.length > 0 || deployConfigChanged,
  }
}

export function gitDiffFiles(before, head, cwd = process.cwd()) {
  const output = execFileSync('git', ['diff', '--no-renames', '--name-only', before, head], {
    cwd,
    encoding: 'utf8',
  })
  return output
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

export function planForEvent({ eventName, beforeSha, headSha, cwd = process.cwd(), diffFiles = gitDiffFiles }) {
  if (eventName === 'pull_request') return { plan: emptyPlan(), reason: 'pull_request' }
  if (eventName === 'workflow_dispatch') return { plan: fullDeploymentPlan(), reason: 'manual_dispatch' }

  const before = beforeSha || ''
  if (!before || /^0+$/.test(before)) return { plan: fullDeploymentPlan(), reason: 'missing_before' }

  try {
    const files = diffFiles(before, headSha || 'HEAD', cwd)
    return { plan: classifyFiles(files), reason: 'diff' }
  } catch {
    return { plan: fullDeploymentPlan(), reason: 'diff_failed' }
  }
}

export function formatOutputs(plan) {
  return (
    [
      `images=${JSON.stringify(plan.images)}`,
      `services=${plan.services.join(' ')}`,
      `migrate=${plan.migrate}`,
      `compose_changed=${plan.composeChanged}`,
      `host_config_changed=${plan.hostConfigChanged}`,
      `should_deploy=${plan.shouldDeploy}`,
    ].join('\n') + '\n'
  )
}

function main() {
  const result = planForEvent({
    eventName: process.env.EVENT_NAME || '',
    beforeSha: process.env.BEFORE_SHA || '',
    headSha: process.env.HEAD_SHA || '',
    cwd: process.cwd(),
  })
  const outputs = formatOutputs(result.plan)
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, outputs)
  else process.stdout.write(outputs)

  const imageNames = result.plan.images.map((image) => image.name).join(',') || 'none'
  const services = result.plan.services.join(' ') || 'none'
  console.log(
    `Change plan (${result.reason}): images=[${imageNames}] services=[${services}] ` +
      `migrate=${result.plan.migrate} compose=${result.plan.composeChanged} ` +
      `host_config=${result.plan.hostConfigChanged} should_deploy=${result.plan.shouldDeploy}`,
  )
}

const entry = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : ''
if (import.meta.url === entry) main()
