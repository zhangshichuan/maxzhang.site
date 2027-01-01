import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DEPLOY_WORKFLOW = path.join(ROOT, '.github', 'workflows', 'deploy.yml')

const USES_LINE = /^\s*uses:\s*(\S+)(.*)$/
const PINNED_ACTION = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+@[0-9a-f]{40}$/
const TAG_COMMENT = /^#\s*v\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/
const JOB_HEADER = /^ {2}([A-Za-z0-9_-]+):\s*$/
const JOB_ENVIRONMENT = /^ {4}environment:\s*(.*?)\s*$/
const STEP_NAME = /^\s*- name:\s*(.*?)\s*$/
const STEP_RUN = /^\s*run:\s*(.+?)\s*$/

function workflowLines() {
  return readFileSync(DEPLOY_WORKFLOW, 'utf8').split('\n')
}

function parseJobs(lines) {
  const jobsIndex = lines.findIndex((line) => line === 'jobs:')
  assert.notEqual(jobsIndex, -1, 'deploy.yml must declare a top-level jobs: section')

  const jobs = new Map()
  let current = null
  for (const line of lines.slice(jobsIndex + 1)) {
    if (/^\S/.test(line) && !line.startsWith('#')) break
    const header = JOB_HEADER.exec(line)
    if (header) {
      current = []
      jobs.set(header[1], current)
      continue
    }
    if (current) current.push(line)
  }
  return jobs
}

function stepCommand(jobLines, name) {
  const start = jobLines.findIndex((line) => {
    const match = STEP_NAME.exec(line)
    return match !== null && match[1] === name
  })
  if (start === -1) return null

  for (const line of jobLines.slice(start + 1)) {
    if (STEP_NAME.test(line)) break
    const match = STEP_RUN.exec(line)
    if (match) return match[1]
  }
  return null
}

test('every uses: line pins a full 40-char commit SHA and keeps the tag as a comment', () => {
  const uses = workflowLines()
    .map((line, index) => ({ line, number: index + 1 }))
    .filter(({ line }) => /^\s*uses:/.test(line))

  assert.ok(uses.length > 0, 'deploy.yml must contain at least one uses: line')

  for (const { line, number } of uses) {
    const match = USES_LINE.exec(line)
    assert.ok(match, `line ${number} is not a valid uses: line: ${line}`)
    const [, ref, tail] = match
    assert.match(ref, PINNED_ACTION, `line ${number} must pin a 40-char lowercase commit SHA: ${line}`)
    assert.match(tail.trim(), TAG_COMMENT, `line ${number} must keep the original tag as a comment: ${line}`)
  }
})

test('only the deploy job declares environment: production', () => {
  const jobs = parseJobs(workflowLines())
  assert.ok(jobs.has('deploy'), 'deploy.yml must define a deploy job')

  for (const [name, jobLines] of jobs) {
    const environments = jobLines
      .map((line) => JOB_ENVIRONMENT.exec(line))
      .filter((match) => match !== null)
      .map((match) => match[1])

    if (name === 'deploy') {
      assert.deepEqual(environments, ['production'], 'the deploy job must declare environment: production')
    } else {
      assert.deepEqual(environments, [], `job ${name} must not declare an environment`)
    }
  }
})

test('the verify job runs deploy-workflow.test.mjs with the other CI tooling tests', () => {
  const jobs = parseJobs(workflowLines())
  const verify = jobs.get('verify')
  assert.ok(verify, 'deploy.yml must define a verify job')

  const command = stepCommand(verify, 'Test CI tooling and deploy script')
  assert.ok(command, 'verify must keep the Test CI tooling and deploy script step')
  assert.match(command, /^node --test /, 'the step must run node --test')
  const scripts = command.split(/\s+/)
  for (const script of [
    'scripts/ci-changes.test.mjs',
    'scripts/deploy-release.test.mjs',
    'scripts/cache-maintenance.test.mjs',
    'scripts/issue-workflow.test.mjs',
    'scripts/deploy-workflow.test.mjs',
  ]) {
    assert.ok(scripts.includes(script), `the CI tooling test command must include ${script}`)
  }
})
