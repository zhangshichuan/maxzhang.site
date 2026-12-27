#!/usr/bin/env node
/**
 * Workflow CLI for the issue-first multi-agent workflow.
 *
 *   node scripts/issue.mjs check <N>
 *   node scripts/issue.mjs claim <N> [--session <id>]
 *   node scripts/issue.mjs release [N]
 *   node scripts/issue.mjs status
 *   node scripts/issue.mjs help
 */
import { execFileSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

import {
  ROOT,
  detectSession,
  errorText,
  isOwnerSession,
  isParentIssue,
  linkedChildNumbers,
  lintChildIssue,
  lintParentIssue,
  readState,
  writeState,
} from './issue-workflow.mjs'

export const ISSUE_FIELDS = 'number,title,body,state,labels,parent,subIssues'
export const WORKFLOW_DOC = `${ROOT}/docs/issue-workflow.md`

const USAGE = [
  'Usage:',
  '  node scripts/issue.mjs check <N>                  Validate issue #N against the workflow schema',
  '  node scripts/issue.mjs claim <N> [--session <id>]  Validate and upsert the calling session claim for issue #N (writes tmp/issue-workflow/state.json)',
  '  node scripts/issue.mjs release [N] [--session <id>] Release the claim matching N, or the calling session claim',
  '  node scripts/issue.mjs status                      List all active claims and working tree summary',
  '  node scripts/issue.mjs help                        Show this help',
  '',
  'Issue schema and workflow: docs/issue-workflow.md',
  '',
].join('\n')

function parseIssueNumber(token) {
  if (typeof token !== 'string' || !/^[1-9]\d*$/.test(token)) return null
  return Number(token)
}

/** Read an issue via the authenticated `gh` CLI. */
export function fetchIssue(number, { cwd = ROOT } = {}) {
  const output = execFileSync('gh', ['issue', 'view', String(number), '--json', ISSUE_FIELDS], {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  return JSON.parse(output)
}

/**
 * Validate an issue and (for parents) every open linked child issue.
 * Returns `{ kind, problems, children, openChildren, mode }`.
 */
export function validateIssue(issue, options = {}) {
  const fetch = options.fetch ?? fetchIssue
  const number = issue.number
  const problems = []
  const children = []

  if (isParentIssue(issue)) {
    problems.push(...lintParentIssue(issue))
    const totalCount = Number(issue.subIssues?.totalCount ?? 0)
    const linked = linkedChildNumbers(issue)
    if (totalCount < 1) {
      problems.push(
        `Parent issue #${number} has no linked sub-issues (GitHub subIssues.totalCount = 0). ` +
          `Create children with "gh issue create --parent ${number}" so GitHub links them as real sub-issues.`,
      )
    } else if (linked.length === 0) {
      problems.push(
        `Parent issue #${number} reports ${totalCount} sub-issue(s) but none could be read; re-run gh issue view ${number}.`,
      )
    }

    for (const childNumber of linked) {
      let child
      try {
        child = fetch(childNumber)
      } catch (error) {
        problems.push(`Child #${childNumber}: could not be fetched from GitHub (${errorText(error)}).`)
        continue
      }
      const state = String(child.state ?? '').toUpperCase()
      children.push({ number: childNumber, title: child.title ?? '', state })
      if (state !== 'OPEN') continue
      for (const problem of lintChildIssue(child)) problems.push(`Child #${childNumber}: ${problem}`)
    }

    const openChildren = children.filter((child) => child.state === 'OPEN').map((child) => child.number)
    return {
      kind: 'parent',
      problems,
      children,
      openChildren,
      mode: openChildren.length >= 2 ? 'orchestrated' : 'solo',
    }
  }

  problems.push(...lintChildIssue(issue))
  return { kind: issue.parent ? 'child' : 'standalone', problems, children, openChildren: [], mode: 'solo' }
}

/** `check <N>`: validate the issue tree without changing state. */
export function checkIssue(number, options = {}) {
  const fetch = options.fetch ?? fetchIssue
  const out = options.stdout ?? process.stdout
  const err = options.stderr ?? process.stderr
  let issue
  try {
    issue = fetch(number)
  } catch (error) {
    err.write(`Failed to read issue #${number} from GitHub: ${errorText(error)}\n`)
    return 1
  }

  const result = validateIssue(issue, { fetch })
  if (result.problems.length > 0) {
    err.write(`Issue #${number} (${result.kind}) is not ready:\n`)
    for (const problem of result.problems) err.write(`  - ${problem}\n`)
    err.write(`Fix the issue body or links, then re-run: node scripts/issue.mjs check ${number}\n`)
    err.write(`Schema: ${WORKFLOW_DOC}\n`)
    return 1
  }

  if (result.kind === 'parent') {
    const closed = result.children.length - result.openChildren.length
    out.write(
      `OK #${number} (parent): valid (${result.children.length} linked child issue(s), ` +
        `${result.openChildren.length} open, ${closed} closed, claim mode: ${result.mode}).\n`,
    )
  } else {
    out.write(`OK #${number} (${result.kind}): valid.\n`)
  }
  return 0
}

function hasRealSessionId(value) {
  if (value === undefined || value === null) return false
  const text = String(value).trim()
  return text !== '' && text !== 'unknown'
}

/**
 * Claim upsert identity: replace an existing claim only when both sides share
 * the same real session id, or both lack a real session id and share the cwd.
 * The guard's cwd fallback for ownership checks is intentionally broader.
 */
function isClaimUpsertMatch(existing, { sessionId, cwd }) {
  if (!existing || typeof existing !== 'object') return false
  const nextId = hasRealSessionId(sessionId) ? String(sessionId).trim() : ''
  const existingId = hasRealSessionId(existing.ownerSession) ? String(existing.ownerSession).trim() : ''
  if (nextId || existingId) return Boolean(nextId && existingId && nextId === existingId)
  if (!existing.ownerCwd || !cwd) return false
  return path.resolve(String(cwd)) === path.resolve(String(existing.ownerCwd))
}

/** `claim <N> [--session <id>]`: validate, then replace the active claim atomically. */
export function claimIssue(number, options = {}) {
  const fetch = options.fetch ?? fetchIssue
  const cwd = options.cwd ?? process.cwd()
  const out = options.stdout ?? process.stdout
  const err = options.stderr ?? process.stderr

  let issue
  try {
    issue = fetch(number)
  } catch (error) {
    err.write(`Failed to read issue #${number} from GitHub: ${errorText(error)}\n`)
    return 1
  }

  const state = String(issue.state ?? '').toUpperCase()
  if (state !== 'OPEN') {
    err.write(`Issue #${number} is ${state || 'not open'}; only OPEN issues can be claimed. State is unchanged.\n`)
    return 1
  }

  const result = validateIssue(issue, { fetch })
  if (result.problems.length > 0) {
    err.write(`Issue #${number} (${result.kind}) is not ready to claim; state is unchanged:\n`)
    for (const problem of result.problems) err.write(`  - ${problem}\n`)
    err.write(`Fix the issue body or links, then re-run: node scripts/issue.mjs claim ${number}\n`)
    err.write(`Schema: ${WORKFLOW_DOC}\n`)
    return 1
  }

  const detected = detectSession({ explicit: options.session, cwd })
  const sessionId = detected.sessionId
  const ownerCwd = detected.source === 'path' && detected.workspace ? detected.workspace : cwd
  const claim = {
    issue: Number(issue.number ?? number),
    parent: issue.parent?.number ?? null,
    title: issue.title ?? '',
    mode: result.mode,
    ownerSession: sessionId,
    ownerCwd,
    claimedAt: new Date().toISOString(),
    children: result.kind === 'parent' ? result.openChildren : [],
  }
  const current = readState(options.statePath)
  const replaced = current.claims.filter((existing) => isClaimUpsertMatch(existing, { sessionId, cwd }))
  const kept = current.claims.filter((existing) => !replaced.includes(existing))
  const mutations = { ...(current.mutations ?? {}) }
  delete mutations[sessionId]
  for (const old of replaced) delete mutations[String(old.ownerSession ?? '')]
  writeState({ claims: [...kept, claim], mutations }, options.statePath)

  out.write(`Claimed #${claim.issue} (${result.kind}, mode: ${claim.mode}, session: ${sessionId}).\n`)
  if (claim.mode === 'orchestrated') {
    const childList = claim.children.map((child) => `#${child}`).join(', ')
    out.write(
      `Next: delegate each open child (${childList}) to a worker with the task tool; every prompt must name the child ` +
        'issue and tell the worker to start with `gh issue view <child>`. The orchestrator only integrates ' +
        '(git add/commit/push), verifies, closes issues, and releases.\n',
    )
  } else if (result.kind === 'parent') {
    out.write(
      'Next: fewer than two open children, so no delegation is required; implement the remaining work directly ' +
        'inside the issue, run Verification, then release.\n',
    )
  } else {
    out.write(`Next: implement within #${claim.issue} inside its Write set, run Verification, then release.\n`)
  }
  return 0
}

/** `release [N]`: release the claim matching N, or the calling session's own claim. */
export function releaseIssue(number, options = {}) {
  const out = options.stdout ?? process.stdout
  const cwd = options.cwd ?? process.cwd()
  const state = readState(options.statePath)
  const claims = state.claims ?? []
  if (claims.length === 0) {
    out.write('No active issue claim.\n')
    return 0
  }
  const detected = detectSession({ explicit: options.session, cwd })
  const sessionId = detected.sessionId
  const activeList = claims.map((claim) => `#${claim.issue}`).join(', ')
  let targets = []
  if (number !== undefined && number !== null) {
    targets = claims.filter((claim) => Number(claim.issue) === Number(number))
    if (targets.length === 0) {
      out.write(`No active claim for #${number}; active claims: ${activeList}; the claim was left unchanged.\n`)
      return 0
    }
  } else {
    targets = claims.filter((claim) => isOwnerSession(claim, { sessionId, cwd }))
    if (targets.length === 0 && sessionId === 'unknown' && claims.length === 1) {
      targets = claims
    }
    if (targets.length === 0) {
      out.write(`No claim owned by this session; active claims: ${activeList}; the claims were left unchanged.\n`)
      return 0
    }
  }
  const remaining = claims.filter((claim) => !targets.includes(claim))
  const mutations = { ...(state.mutations ?? {}) }
  for (const target of targets) {
    delete mutations[String(target.ownerSession ?? '')]
    if (isOwnerSession(target, { sessionId, cwd })) delete mutations[sessionId]
  }
  writeState({ claims: remaining, mutations }, options.statePath)
  for (const target of targets) {
    out.write(`Released claim #${target.issue}${target.title ? ` (${target.title})` : ''}.\n`)
  }
  return 0
}

function gitDirtyLines(cwd) {
  try {
    const output = execFileSync('git', ['-C', cwd, 'status', '--porcelain'], {
      encoding: 'utf8',
      timeout: 1500,
      stdio: ['ignore', 'pipe', 'ignore'],
    })
    return output.split('\n').filter((line) => line.trim())
  } catch {
    return null
  }
}

/** `status`: list all active claims and a best-effort working tree summary. */
export function issueStatus(options = {}) {
  const out = options.stdout ?? process.stdout
  const state = readState(options.statePath)
  const claims = state.claims ?? []
  if (claims.length === 0) {
    out.write('No active issue claim.\n')
    return 0
  }
  const mutations = Object.entries(state.mutations ?? {})
  const dirty = gitDirtyLines(options.cwd ?? ROOT)
  if (claims.length > 1) out.write(`Active claims: ${claims.length}\n`)
  for (const claim of claims) {
    const children =
      Array.isArray(claim.children) && claim.children.length > 0
        ? claim.children.map((n) => `#${n}`).join(', ')
        : 'none'
    out.write(`Active claim: #${claim.issue} ${claim.title ?? ''}\n`)
    out.write(`  mode: ${claim.mode}\n`)
    out.write(`  parent: ${claim.parent ? `#${claim.parent}` : 'none'}\n`)
    out.write(`  owner session: ${claim.ownerSession}\n`)
    out.write(`  owner cwd: ${claim.ownerCwd}\n`)
    out.write(`  children: ${children}\n`)
    out.write(`  claimed at: ${claim.claimedAt ?? 'unknown'}\n`)
  }
  out.write(
    `  mutations: ${mutations.length > 0 ? mutations.map(([sid, at]) => `${sid} @ ${at}`).join('; ') : 'none recorded'}\n`,
  )
  out.write(
    `  working tree: ${dirty === null ? 'unknown (git status failed)' : `${dirty.length} uncommitted change(s)`}\n`,
  )
  return 0
}

function parseClaimArgs(args) {
  let numberToken = null
  let session
  for (let i = 0; i < args.length; i += 1) {
    const token = args[i]
    if (token === '--session') {
      const value = args[i + 1]
      if (!value || value.startsWith('--')) return { error: '--session requires a value' }
      session = value
      i += 1
      continue
    }
    if (token.startsWith('--session=')) {
      session = token.slice('--session='.length)
      if (!session) return { error: '--session requires a value' }
      continue
    }
    if (token.startsWith('-')) return { error: `Unknown option: ${token}` }
    if (numberToken !== null) return { error: `Unexpected argument: ${token}` }
    numberToken = token
  }
  const number = parseIssueNumber(numberToken)
  if (!number) return { error: 'Usage: node scripts/issue.mjs claim <N> [--session <id>]' }
  return { number, session }
}

function parseReleaseArgs(args) {
  let numberToken = null
  let session
  for (let i = 0; i < args.length; i += 1) {
    const token = args[i]
    if (token === '--session') {
      const value = args[i + 1]
      if (!value || value.startsWith('--')) return { error: '--session requires a value' }
      session = value
      i += 1
      continue
    }
    if (token.startsWith('--session=')) {
      session = token.slice('--session='.length)
      if (!session) return { error: '--session requires a value' }
      continue
    }
    if (token.startsWith('-')) return { error: `Unknown option: ${token}` }
    if (numberToken !== null) return { error: `Unexpected argument: ${token}` }
    numberToken = token
  }
  if (numberToken === null) return { number: undefined, session }
  const number = parseIssueNumber(numberToken)
  if (!number) return { error: 'Usage: node scripts/issue.mjs release [N] [--session <id>]' }
  return { number, session }
}

export function main(argv = process.argv.slice(2), io = {}) {
  const out = io.stdout ?? process.stdout
  const err = io.stderr ?? process.stderr
  const [command, ...rest] = argv

  if (!command) {
    err.write(USAGE)
    return 1
  }
  if (command === 'help' || command === '--help' || command === '-h') {
    out.write(USAGE)
    return 0
  }
  if (command === 'check') {
    const number = parseIssueNumber(rest[0])
    if (!number || rest.length > 1) {
      err.write('Usage: node scripts/issue.mjs check <N>\n')
      return 1
    }
    return checkIssue(number, { ...io, stdout: out, stderr: err })
  }
  if (command === 'claim') {
    const parsed = parseClaimArgs(rest)
    if (parsed.error) {
      err.write(`${parsed.error}\n`)
      return 1
    }
    return claimIssue(parsed.number, { ...io, session: parsed.session, stdout: out, stderr: err })
  }
  if (command === 'release') {
    const parsed = parseReleaseArgs(rest)
    if (parsed.error) {
      err.write(`${parsed.error}\n`)
      return 1
    }
    return releaseIssue(parsed.number, { ...io, session: parsed.session, stdout: out, stderr: err })
  }
  if (command === 'status') {
    if (rest.length > 0) {
      err.write('Usage: node scripts/issue.mjs status\n')
      return 1
    }
    return issueStatus({ ...io, stdout: out, stderr: err })
  }

  err.write(`Unknown command: ${command}\n\n${USAGE}`)
  return 1
}

function resolveEntryUrl(argv1) {
  if (!argv1) return ''
  let resolved = path.resolve(argv1)
  try {
    resolved = realpathSync(resolved)
  } catch {
    // Fall back to the lexical path when the entry path cannot be resolved.
  }
  return pathToFileURL(resolved).href
}

const entry = resolveEntryUrl(process.argv[1])
if (import.meta.url === entry) process.exitCode = main()
