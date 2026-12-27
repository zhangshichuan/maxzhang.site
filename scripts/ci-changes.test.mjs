import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { IMAGE_DEFINITIONS, classifyFiles, formatOutputs, fullDeploymentPlan, planForEvent } from './ci-changes.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CLI = path.join(ROOT, 'scripts', 'ci-changes.mjs')

function imageNames(plan) {
  return plan.images.map((image) => image.name)
}

function assertNoDeployment(plan) {
  assert.deepEqual(imageNames(plan), [])
  assert.deepEqual(plan.services, [])
  assert.equal(plan.migrate, false)
  assert.equal(plan.composeChanged, false)
  assert.equal(plan.hostConfigChanged, false)
  assert.equal(plan.deployConfigChanged, false)
  assert.equal(plan.shouldDeploy, false)
}

test('docs, workflow, CI tooling, and observability changes do not deploy', () => {
  const plan = classifyFiles([
    'README.md',
    'AGENTS.md',
    'DESIGN.md',
    'docs/tech-stack.md',
    'docs/server-config.md',
    '.github/workflows/deploy.yml',
    'scripts/indexnow.mjs',
    'scripts/ci-changes.test.mjs',
    'docker-compose.observability.yml',
    'deploy/observability/prometheus.yaml',
  ])
  assertNoDeployment(plan)
})

test('root web build inputs trigger only the web image and app service', () => {
  for (const file of ['package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml', '.dockerignore']) {
    const plan = classifyFiles([file])
    assert.deepEqual(imageNames(plan), ['web'], file)
    assert.deepEqual(plan.services, ['app'], file)
    assert.equal(plan.migrate, false, file)
    assert.equal(plan.composeChanged, false, file)
    assert.equal(plan.shouldDeploy, true, file)
    assert.deepEqual(plan.images[0], { name: 'web', context: '.', file: 'apps/web/Dockerfile' })
  }
})

test('web app source changes trigger the web image and app service', () => {
  for (const file of [
    'apps/web/src/routes/index.tsx',
    'apps/web/articles/zh/example.mdx',
    'apps/web/public/pwa-icon.png',
    'apps/web/Dockerfile',
  ]) {
    const plan = classifyFiles([file])
    assert.deepEqual(imageNames(plan), ['web'], file)
    assert.deepEqual(plan.services, ['app'], file)
    assert.equal(plan.migrate, false, file)
    assert.equal(plan.shouldDeploy, true, file)
  }
})

test('web test files and migrate-only build inputs do not trigger the web image', () => {
  for (const file of ['apps/web/tests/features/example.test.ts', 'apps/web/vitest.config.ts']) {
    assertNoDeployment(classifyFiles([file]))
  }

  for (const file of ['apps/web/Dockerfile.prisma', 'apps/web/.dockerignore']) {
    const plan = classifyFiles([file])
    assert.deepEqual(imageNames(plan), ['migrate'], file)
    assert.deepEqual(plan.services, [], file)
    assert.equal(plan.migrate, true, file)
    assert.equal(plan.shouldDeploy, true, file)
  }
})

test('prisma and shared web package changes trigger web and migrate', () => {
  for (const file of [
    'apps/web/prisma/schema.prisma',
    'apps/web/prisma/migrations/20260101000000_add_table/migration.sql',
    'apps/web/prisma.config.ts',
    'apps/web/package.json',
  ]) {
    const plan = classifyFiles([file])
    assert.deepEqual(imageNames(plan), ['web', 'migrate'], file)
    assert.deepEqual(plan.services, ['app'], file)
    assert.equal(plan.migrate, true, file)
    assert.equal(plan.composeChanged, false, file)
    assert.equal(plan.shouldDeploy, true, file)
  }
})

test('each Go service maps to its own image and Compose service', () => {
  for (const service of ['chat', 'news', 'storage', 'tts']) {
    const plan = classifyFiles([`apps/services/${service}/main.go`])
    assert.deepEqual(imageNames(plan), [service])
    assert.deepEqual(
      plan.images[0],
      IMAGE_DEFINITIONS.find((image) => image.name === service),
    )
    assert.deepEqual(plan.services, [service])
    assert.equal(plan.migrate, false)
    assert.equal(plan.composeChanged, false)
    assert.equal(plan.shouldDeploy, true)
  }
})

test('multiple service changes keep canonical order', () => {
  const plan = classifyFiles([
    'apps/services/tts/main.go',
    'apps/services/news/main.go',
    'apps/web/src/features/posts/index.ts',
    'apps/web/prisma/schema.prisma',
    'apps/services/chat/server.go',
  ])
  assert.deepEqual(imageNames(plan), ['web', 'migrate', 'chat', 'news', 'tts'])
  assert.deepEqual(plan.services, ['app', 'chat', 'news', 'tts'])
  assert.equal(plan.migrate, true)
  assert.equal(plan.shouldDeploy, true)
})

test('compose-only changes request a reconcile without rebuilding images', () => {
  const plan = classifyFiles(['docker-compose.yml'])
  assert.deepEqual(imageNames(plan), [])
  assert.deepEqual(plan.services, [])
  assert.equal(plan.migrate, false)
  assert.equal(plan.composeChanged, true)
  assert.equal(plan.hostConfigChanged, false)
  assert.equal(plan.deployConfigChanged, true)
  assert.equal(plan.shouldDeploy, true)
})

test('host configuration changes request deploy without images or containers', () => {
  for (const file of [
    'deploy/nginx/nginx.conf',
    'deploy/nginx/sites/maxzhang.site',
    'deploy/systemd/99-maxzhang.conf',
    'deploy/systemd/maxzhang-cache-maintenance.service',
    'deploy/systemd/maxzhang-cache-maintenance.timer',
    'deploy/ssh/99-maxzhang.conf',
    'deploy/docker/daemon.json',
    'deploy/server/apply-server-config.sh',
    'deploy/server/cache-maintenance.sh',
  ]) {
    const plan = classifyFiles([file])
    assert.deepEqual(imageNames(plan), [], file)
    assert.deepEqual(plan.services, [], file)
    assert.equal(plan.migrate, false, file)
    assert.equal(plan.composeChanged, false, file)
    assert.equal(plan.hostConfigChanged, true, file)
    assert.equal(plan.deployConfigChanged, true, file)
    assert.equal(plan.shouldDeploy, true, file)
  }
})

test('deploy server script changes request a deploy sync without host apply or containers', () => {
  const plan = classifyFiles(['deploy/server/deploy-release.sh'])
  assert.deepEqual(imageNames(plan), [])
  assert.deepEqual(plan.services, [])
  assert.equal(plan.migrate, false)
  assert.equal(plan.composeChanged, false)
  assert.equal(plan.hostConfigChanged, false)
  assert.equal(plan.deployConfigChanged, true)
  assert.equal(plan.shouldDeploy, true)
})

test('full deployment plan includes every image, service, and config flag', () => {
  const plan = fullDeploymentPlan()
  assert.deepEqual(imageNames(plan), ['web', 'migrate', 'chat', 'news', 'storage', 'tts'])
  assert.deepEqual(plan.services, ['app', 'chat', 'news', 'storage', 'tts'])
  assert.equal(plan.migrate, true)
  assert.equal(plan.composeChanged, true)
  assert.equal(plan.hostConfigChanged, true)
  assert.equal(plan.deployConfigChanged, true)
  assert.equal(plan.shouldDeploy, true)
})

test('planForEvent handles pull requests, manual dispatch, missing before, and diff failures', () => {
  const diffFiles = () => ['apps/services/news/main.go']

  const pr = planForEvent({ eventName: 'pull_request', beforeSha: 'a', headSha: 'b', diffFiles })
  assertNoDeployment(pr.plan)
  assert.equal(pr.reason, 'pull_request')

  const manual = planForEvent({ eventName: 'workflow_dispatch', diffFiles })
  assert.deepEqual(manual.plan, fullDeploymentPlan())
  assert.equal(manual.reason, 'manual_dispatch')

  for (const beforeSha of ['', undefined, '0'.repeat(40)]) {
    const missing = planForEvent({ eventName: 'push', beforeSha, headSha: 'b', diffFiles })
    assert.deepEqual(missing.plan, fullDeploymentPlan())
    assert.equal(missing.reason, 'missing_before')
  }

  const failed = planForEvent({
    eventName: 'push',
    beforeSha: 'a',
    headSha: 'b',
    diffFiles: () => {
      throw new Error('bad revision')
    },
  })
  assert.deepEqual(failed.plan, fullDeploymentPlan())
  assert.equal(failed.reason, 'diff_failed')

  const diff = planForEvent({ eventName: 'push', beforeSha: 'a', headSha: 'b', diffFiles })
  assert.equal(diff.reason, 'diff')
  assert.deepEqual(imageNames(diff.plan), ['news'])
  assert.deepEqual(diff.plan.services, ['news'])
})

test('formatOutputs emits every workflow output on one line each', () => {
  const output = formatOutputs(classifyFiles(['apps/services/news/main.go', 'docker-compose.yml']))
  assert.equal(
    output,
    [
      'images=[{"name":"news","context":"apps/services/news","file":"apps/services/news/Dockerfile"}]',
      'services=news',
      'migrate=false',
      'compose_changed=true',
      'host_config_changed=false',
      'should_deploy=true',
      '',
    ].join('\n'),
  )
})

function git(cwd, args) {
  return execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8' }).trim()
}

function runCli(cwd, env) {
  const outputFile = path.join(cwd, '.github-output')
  writeFileSync(outputFile, '')
  const result = spawnSync(process.execPath, [CLI], {
    cwd,
    encoding: 'utf8',
    env: {
      ...process.env,
      EVENT_NAME: 'push',
      BEFORE_SHA: '',
      HEAD_SHA: '',
      GITHUB_OUTPUT: outputFile,
      ...env,
    },
  })
  assert.equal(result.status, 0, result.stderr)
  const outputs = {}
  for (const line of readFileSync(outputFile, 'utf8').trim().split('\n')) {
    const index = line.indexOf('=')
    outputs[line.slice(0, index)] = line.slice(index + 1)
  }
  return outputs
}

test('CLI reads git diffs, handles renames, and falls back to a full plan', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'ci-changes-'))
  try {
    git(dir, ['init', '-q'])
    git(dir, ['config', 'user.email', 'test@example.com'])
    git(dir, ['config', 'user.name', 'Test User'])
    git(dir, ['config', 'commit.gpgsign', 'false'])

    const writeRepoFile = (file, content) => {
      const target = path.join(dir, file)
      mkdirSync(path.dirname(target), { recursive: true })
      writeFileSync(target, content)
    }
    for (const file of [
      'README.md',
      'apps/services/news/main.go',
      'apps/services/chat/main.go',
      'apps/services/news/extra.go',
      'apps/web/src/route.ts',
      'apps/web/tests/sample.test.ts',
      'docker-compose.yml',
    ]) {
      writeRepoFile(file, 'base\n')
    }
    git(dir, ['add', '.'])
    git(dir, ['commit', '-q', '-m', 'base'])
    const base = git(dir, ['rev-parse', 'HEAD'])

    writeFileSync(path.join(dir, 'README.md'), 'docs\n')
    git(dir, ['add', 'README.md'])
    git(dir, ['commit', '-q', '-m', 'docs'])
    const docs = git(dir, ['rev-parse', 'HEAD'])

    const docsOutput = runCli(dir, { BEFORE_SHA: base, HEAD_SHA: docs })
    assert.equal(docsOutput.images, '[]')
    assert.equal(docsOutput.services, '')
    assert.equal(docsOutput.should_deploy, 'false')

    writeFileSync(path.join(dir, 'apps/services/news/main.go'), 'changed\n')
    git(dir, ['add', 'apps/services/news/main.go'])
    git(dir, ['commit', '-q', '-m', 'news'])
    const news = git(dir, ['rev-parse', 'HEAD'])

    const newsOutput = runCli(dir, { BEFORE_SHA: docs, HEAD_SHA: news })
    assert.deepEqual(JSON.parse(newsOutput.images), [
      { name: 'news', context: 'apps/services/news', file: 'apps/services/news/Dockerfile' },
    ])
    assert.equal(newsOutput.services, 'news')
    assert.equal(newsOutput.should_deploy, 'true')

    writeFileSync(path.join(dir, 'apps/web/tests/sample.test.ts'), 'changed test\n')
    git(dir, ['add', 'apps/web/tests/sample.test.ts'])
    git(dir, ['commit', '-q', '-m', 'test only'])
    const testOnly = git(dir, ['rev-parse', 'HEAD'])
    const testOutput = runCli(dir, { BEFORE_SHA: news, HEAD_SHA: testOnly })
    assert.equal(testOutput.should_deploy, 'false')

    git(dir, ['mv', 'apps/services/news/extra.go', 'apps/services/chat/extra.go'])
    git(dir, ['commit', '-q', '-m', 'move file'])
    const moved = git(dir, ['rev-parse', 'HEAD'])
    const movedOutput = runCli(dir, { BEFORE_SHA: testOnly, HEAD_SHA: moved })
    assert.deepEqual(
      JSON.parse(movedOutput.images).map((image) => image.name),
      ['chat', 'news'],
    )
    assert.equal(movedOutput.services, 'chat news')

    const prOutput = runCli(dir, { EVENT_NAME: 'pull_request', BEFORE_SHA: docs, HEAD_SHA: news })
    assert.equal(prOutput.should_deploy, 'false')
    assert.equal(prOutput.images, '[]')

    const manualOutput = runCli(dir, { EVENT_NAME: 'workflow_dispatch', BEFORE_SHA: docs, HEAD_SHA: news })
    assert.equal(JSON.parse(manualOutput.images).length, 6)
    assert.equal(manualOutput.services, 'app chat news storage tts')
    assert.equal(manualOutput.migrate, 'true')
    assert.equal(manualOutput.compose_changed, 'true')
    assert.equal(manualOutput.host_config_changed, 'true')

    const missingBefore = runCli(dir, { BEFORE_SHA: '0'.repeat(40), HEAD_SHA: news })
    assert.equal(JSON.parse(missingBefore.images).length, 6)
    assert.equal(missingBefore.should_deploy, 'true')

    const badRef = runCli(dir, { BEFORE_SHA: 'does-not-exist', HEAD_SHA: news })
    assert.equal(JSON.parse(badRef.images).length, 6)
    assert.equal(badRef.should_deploy, 'true')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
