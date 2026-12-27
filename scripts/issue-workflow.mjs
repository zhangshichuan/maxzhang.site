/**
 * Shared helpers for the issue-first multi-agent workflow: issue body linting,
 * issue reference parsing, commit message validation, workflow state, and
 * classification of tool calls that could modify the repository.
 */
import { lstatSync, mkdirSync, readFileSync, readlinkSync, realpathSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const REPO_SCRATCH_DIR = path.join(ROOT, 'tmp')
export const STATE_FILE = path.join(ROOT, 'tmp', 'issue-workflow', 'state.json')
export const MUTATION_RANK = { none: 0, verify: 1, integration: 2, source: 3 }

const HEADING_PATTERN = /^#{2,3}\s+(.+?)\s*$/
const CHECKBOX_PATTERN = /(?:^|\n)\s*[-*]\s*\[[ xX]\]/
const SCOPE_LABELS = ['In:', 'Out:', 'Write set:']

// ---------------------------------------------------------------------------
// Issue body sections and schema lint
// ---------------------------------------------------------------------------

/**
 * Split an issue body into a Map of lowercased heading -> section content.
 * Accepts `##` and `###` headings, case-insensitively, and strips trailing `#`.
 */
export function parseSections(body) {
  const sections = new Map()
  const lines = String(body ?? '').split(/\r?\n/)
  let heading = null
  let buffer = []
  const flush = () => {
    if (heading === null) return
    const content = buffer.join('\n').trim()
    if (!sections.has(heading) || content) sections.set(heading, content)
  }
  for (const line of lines) {
    const match = HEADING_PATTERN.exec(line)
    if (match) {
      flush()
      heading = match[1]
        .replace(/\s+#+\s*$/, '')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase()
      buffer = []
    } else if (heading !== null) {
      buffer.push(line)
    }
  }
  flush()
  return sections
}

function bodyText(issue) {
  return typeof issue === 'string' ? issue : (issue?.body ?? '')
}

function hasCheckbox(text) {
  return CHECKBOX_PATTERN.test(String(text ?? ''))
}

function stripQuoteMarkers(text) {
  return String(text ?? '')
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:>\s?)+/, '').trim())
    .join('\n')
    .trim()
}

/** Return concrete problems for a child issue body (empty array when valid). */
export function lintChildIssue(issue) {
  const sections = parseSections(bodyText(issue))
  const problems = []

  if (!sections.get('context')) {
    problems.push('Missing or empty "## Context" section (why the change is needed, parent link).')
  }

  const scope = sections.get('scope') ?? ''
  if (!scope) {
    problems.push('Missing or empty "## Scope" section (must contain "In:", "Out:", and "Write set:").')
  } else {
    const lowered = scope.toLowerCase()
    const missing = SCOPE_LABELS.filter((label) => !lowered.includes(label.toLowerCase()))
    if (missing.length > 0) {
      problems.push(`"## Scope" must contain ${missing.map((label) => `"${label}"`).join(', ')}.`)
    }
  }

  const acceptance = sections.get('acceptance criteria')
  if (!acceptance) {
    problems.push('Missing "## Acceptance criteria" section with at least one "- [ ]" checkbox.')
  } else if (!hasCheckbox(acceptance)) {
    problems.push('"## Acceptance criteria" must contain at least one "- [ ]" checkbox.')
  }

  const verification = sections.get('verification')
  if (!verification) {
    problems.push('Missing "## Verification" section with at least one "- [ ]" checkbox.')
  } else if (!hasCheckbox(verification)) {
    problems.push('"## Verification" must contain at least one "- [ ]" checkbox.')
  }

  return problems
}

/** Return concrete problems for a parent tracking issue body (empty array when valid). */
export function lintParentIssue(issue) {
  const sections = parseSections(bodyText(issue))
  const problems = []

  const request = stripQuoteMarkers(sections.get('original request') ?? '')
  if (!request) {
    problems.push('Missing or empty "## Original request" section (verbatim user request, at least 40 characters).')
  } else if (request.length < 40) {
    problems.push(
      `"## Original request" must contain at least 40 characters of request text (found ${request.length}).`,
    )
  }

  if (!sections.get('goal')) problems.push('Missing or empty "## Goal" section.')
  if (!sections.get('non-goals')) problems.push('Missing or empty "## Non-goals" section.')

  const acceptance = sections.get('acceptance criteria')
  if (!acceptance) {
    problems.push('Missing "## Acceptance criteria" section with at least one "- [ ]" checkbox.')
  } else if (!hasCheckbox(acceptance)) {
    problems.push('"## Acceptance criteria" must contain at least one "- [ ]" checkbox.')
  }

  const children = sections.get('child issues') ?? ''
  if (!/#\d+/.test(children)) {
    problems.push('"## Child issues" must reference at least one linked child issue as "#<number>".')
  }

  return problems
}

function labelName(label) {
  return String(typeof label === 'string' ? label : (label?.name ?? ''))
    .trim()
    .toLowerCase()
}

/** A parent is an issue with linked GitHub sub-issues or the `tracking` label. */
export function isParentIssue(issue) {
  if (!issue || typeof issue !== 'object') return false
  const subIssues = issue.subIssues
  const count =
    typeof subIssues?.totalCount === 'number'
      ? subIssues.totalCount
      : Array.isArray(subIssues?.nodes)
        ? subIssues.nodes.length
        : 0
  if (count > 0) return true
  const labels = Array.isArray(issue.labels) ? issue.labels : []
  return labels.some((label) => labelName(label) === 'tracking')
}

/** Numbers of the linked sub-issues present in a `gh issue view --json subIssues` payload. */
export function linkedChildNumbers(issue) {
  const nodes = issue?.subIssues?.nodes
  if (!Array.isArray(nodes)) return []
  return nodes.map((node) => Number(node?.number)).filter((value) => Number.isInteger(value) && value > 0)
}

// ---------------------------------------------------------------------------
// Issue references
// ---------------------------------------------------------------------------

export const ISSUE_REF_PATTERN = /\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?|refs?)\s*:?\s+#(\d+)\b/gi

/** Unique issue numbers referenced by Closes/Fixes/Resolves/Refs keywords (case-insensitive). */
export function parseIssueRefs(text) {
  const value = String(text ?? '')
  const seen = new Set()
  const pattern = new RegExp(ISSUE_REF_PATTERN.source, 'gi')
  let match = pattern.exec(value)
  while (match) {
    seen.add(Number(match[1]))
    match = pattern.exec(value)
  }
  return [...seen]
}

export function hasIssueRef(text) {
  return parseIssueRefs(text).length > 0
}

// ---------------------------------------------------------------------------
// Commit message validation
// ---------------------------------------------------------------------------

/** Drop git comment lines (lines starting with `#`). */
export function stripCommitComments(text) {
  return String(text ?? '')
    .split(/\r?\n/)
    .filter((line) => !line.startsWith('#'))
    .join('\n')
}

/** Merge commits, revert commits, and bot authors are exempt from issue references. */
export function isExemptCommit({ subject = '', authorName = '', authorEmail = '' } = {}) {
  const title = String(subject ?? '')
  if (/^Merge /.test(title)) return true
  if (/^Revert "/.test(title)) return true
  const author = `${authorName ?? ''} ${authorEmail ?? ''}`.toLowerCase()
  return author.includes('[bot]') || author.includes('dependabot')
}

/** Validate a commit message; returns `{ ok, issues, error, exempt, subject }`. */
export function validateCommitMessage(text, meta = {}) {
  const body = stripCommitComments(text).trim()
  const subject =
    body
      .split(/\r?\n/)
      .find((line) => line.trim())
      ?.trim() ?? ''
  const exempt = isExemptCommit({
    subject,
    authorName: meta.authorName ?? '',
    authorEmail: meta.authorEmail ?? '',
  })
  if (exempt) return { ok: true, issues: [], exempt: true, subject, error: null }
  const issues = parseIssueRefs(body)
  if (issues.length > 0) return { ok: true, issues, exempt: false, subject, error: null }
  return {
    ok: false,
    issues,
    exempt: false,
    subject,
    error: '提交信息缺少 issue 引用：请在提交信息中添加 "Closes #<issue>" 或 "Refs #<issue>"（例如 "Closes #60"）。',
  }
}

// ---------------------------------------------------------------------------
// Workflow state and session detection
// ---------------------------------------------------------------------------

/** State file path; `ISSUE_WORKFLOW_STATE` overrides it (read at call time, used by tests). */
export function stateFilePath() {
  const override = (process.env.ISSUE_WORKFLOW_STATE ?? '').trim()
  return override || STATE_FILE
}

export function defaultState() {
  return { version: 1, updatedAt: null, claims: [], mutations: {} }
}

/** True for a plain claim object. */
export function isClaimObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

/** Two claims describe the same claim when issue, owner, and claimedAt match. */
export function sameClaimIdentity(left, right) {
  if (!isClaimObject(left) || !isClaimObject(right)) return false
  return (
    Number(left.issue) === Number(right.issue) &&
    String(left.ownerSession ?? '') === String(right.ownerSession ?? '') &&
    String(left.claimedAt ?? '') === String(right.claimedAt ?? '')
  )
}

/**
 * Normalise claim storage into a list. Accepts `{ claims: [...] }` and the
 * legacy single-claim shape `{ claim: {...} }`, migrating the latter into a
 * one-item list and dropping duplicates by claim identity.
 */
export function normalizeClaims(state) {
  if (!isClaimObject(state)) return []
  const source = []
  if (Array.isArray(state.claims)) source.push(...state.claims)
  if (isClaimObject(state.claim)) source.push(state.claim)
  const claims = []
  for (const claim of source) {
    if (!isClaimObject(claim)) continue
    if (claims.some((existing) => sameClaimIdentity(existing, claim))) continue
    claims.push(claim)
  }
  return claims
}

export function readState(statePath = stateFilePath()) {
  try {
    const raw = JSON.parse(readFileSync(statePath, 'utf8'))
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return defaultState()
    return {
      version: Number.isInteger(raw.version) ? raw.version : 1,
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : null,
      claims: normalizeClaims(raw),
      mutations:
        raw.mutations && typeof raw.mutations === 'object' && !Array.isArray(raw.mutations) ? raw.mutations : {},
    }
  } catch {
    return defaultState()
  }
}

/** Atomically write the state (temp file + rename) and stamp `updatedAt`. */
export function writeState(state, statePath = stateFilePath()) {
  const next = {
    version: 1,
    claims: normalizeClaims(state),
    mutations:
      state?.mutations && typeof state.mutations === 'object' && !Array.isArray(state.mutations) ? state.mutations : {},
    updatedAt: new Date().toISOString(),
  }
  const dir = path.dirname(statePath)
  mkdirSync(dir, { recursive: true })
  const tempFile = path.join(dir, `.state-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.tmp`)
  writeFileSync(tempFile, `${JSON.stringify(next, null, 2)}\n`)
  renameSync(tempFile, statePath)
  return next
}

/** Clear every active claim and recorded mutation. */
export function clearClaim(statePath = stateFilePath()) {
  return writeState({ claims: [], mutations: {} }, statePath)
}

const SESSION_CWD_PATTERN = /\/sessions\/(mvs_[a-z0-9_-]+)\/workspace\/?$/

function sessionFromPath(value) {
  const match = SESSION_CWD_PATTERN.exec(String(value ?? ''))
  return match ? match[1] : ''
}

/**
 * Resolve the session id and where it came from: explicit `--session`, then
 * `MINIMAX_SESSION_ID`, then the working directory (or the directory we were in
 * before a `cd`, via OLDPWD/PWD) matching `/sessions/<mvs_id>/workspace`, else
 * `unknown`. `workspace` is the matched session workspace path when the id came
 * from a path match, otherwise an empty string.
 */
export function detectSession({ explicit, cwd = process.cwd() } = {}) {
  const explicitId = typeof explicit === 'string' ? explicit.trim() : ''
  if (explicitId) return { sessionId: explicitId, source: 'explicit', workspace: '' }
  const fromEnv = (process.env.MINIMAX_SESSION_ID ?? '').trim()
  if (fromEnv) return { sessionId: fromEnv, source: 'env', workspace: '' }
  for (const candidate of [cwd, process.env.OLDPWD, process.env.PWD]) {
    const id = sessionFromPath(candidate)
    if (id) return { sessionId: id, source: 'path', workspace: path.resolve(String(candidate)) }
  }
  return { sessionId: 'unknown', source: 'unknown', workspace: '' }
}

/** Resolve the session id (see `detectSession`). */
export function detectSessionId(options = {}) {
  return detectSession(options).sessionId
}

// ---------------------------------------------------------------------------
// Repository paths
// ---------------------------------------------------------------------------

const REPO_PATH_MARKERS = [
  ROOT,
  '/github/maxzhang.site',
  '~/github/maxzhang.site',
  '$HOME/github/maxzhang.site',
  '${HOME}/github/maxzhang.site',
]

const REPO_PATH_VARIANTS = [
  ROOT,
  '${HOME}/github/maxzhang.site',
  '$HOME/github/maxzhang.site',
  '~/github/maxzhang.site',
  '/github/maxzhang.site',
]

const REPO_TOKEN = '<REPO>'

export function expandHome(value) {
  const raw = String(value ?? '')
  if (raw === '~') return homedir()
  if (raw.startsWith('~/')) return path.join(homedir(), raw.slice(2))
  return raw
}

export function isInside(parent, child) {
  const relative = path.relative(path.resolve(parent), path.resolve(child))
  return relative === '' || (relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative))
}

function resolveToolPath(value, cwd) {
  const raw = String(value ?? '')
  if (!raw) return ''
  return path.resolve(cwd || process.cwd(), expandHome(raw))
}

function canonicalPath(value, seen = new Set(), depth = 0) {
  const absolute = path.resolve(String(value ?? ''))
  const suffix = []
  let current = absolute
  while (true) {
    try {
      const resolved = realpathSync(current)
      return suffix.length > 0 ? path.join(resolved, ...suffix.reverse()) : resolved
    } catch {
      if (depth < 20 && !seen.has(current)) {
        try {
          if (lstatSync(current).isSymbolicLink()) {
            seen.add(current)
            const target = path.resolve(path.dirname(current), readlinkSync(current))
            const resolvedTarget = canonicalPath(target, seen, depth + 1)
            return suffix.length > 0 ? path.join(resolvedTarget, ...suffix.reverse()) : resolvedTarget
          }
        } catch {
          // Not a readable symlink; keep walking up to the parent directory.
        }
      }
      const parent = path.dirname(current)
      if (parent === current) return absolute
      suffix.push(path.basename(current))
      current = parent
    }
  }
}

function repositoryArea(absolutePath) {
  const canonical = canonicalPath(absolutePath)
  if (isInside(canonicalPath(REPO_SCRATCH_DIR), canonical)) return 'scratch'
  if (isInside(canonicalPath(ROOT), canonical)) return 'repo'
  return 'outside'
}

/** True when an existing scratch path shares its inode with another file. */
function isHardlinkedScratchTarget(absolutePath) {
  try {
    const stat = lstatSync(canonicalPath(absolutePath))
    return !stat.isDirectory() && stat.nlink > 1
  } catch {
    return false
  }
}

export function isInsideRepo(value, cwd = process.cwd()) {
  if (!value) return false
  return isInside(canonicalPath(ROOT), canonicalPath(resolveToolPath(value, cwd)))
}

export function isRepoScratch(value, cwd = process.cwd()) {
  if (!value) return false
  return isInside(canonicalPath(REPO_SCRATCH_DIR), canonicalPath(resolveToolPath(value, cwd)))
}

export function mentionsRepo(text) {
  const value = String(text ?? '')
  return REPO_PATH_MARKERS.some((marker) => value.includes(marker))
}

function replaceRepoMentions(text) {
  let out = String(text ?? '')
  for (const variant of REPO_PATH_VARIANTS) out = out.split(variant).join(REPO_TOKEN)
  return out
}

// ---------------------------------------------------------------------------
// Mutation severity helpers
// ---------------------------------------------------------------------------

function pickStronger(current, candidate) {
  if (!candidate) return current
  if (!current) return candidate
  const currentRank = MUTATION_RANK[current.mutation] ?? 0
  const candidateRank = MUTATION_RANK[candidate.mutation] ?? 0
  if (candidateRank > currentRank) return candidate
  if (currentRank > candidateRank) return current
  if (current.mutation === 'integration') {
    if (current.allowPreClaim === true && candidate.allowPreClaim !== true) return candidate
    if (candidate.allowPreClaim === true && current.allowPreClaim !== true) return current
  }
  return current
}

function compact(text, limit = 80) {
  return String(text ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, limit)
}

// ---------------------------------------------------------------------------
// Bash command classification
// ---------------------------------------------------------------------------

const READ_ONLY_COMMANDS = new Set([
  'cd',
  'ls',
  'pwd',
  'echo',
  'printf',
  'cat',
  'head',
  'tail',
  'wc',
  'stat',
  'du',
  'date',
  'which',
  'basename',
  'dirname',
  'realpath',
  'readlink',
  'tree',
  'file',
  'diff',
  'cmp',
  'nl',
  'sort',
  'uniq',
  'cut',
  'tr',
  'jq',
  'grep',
  'egrep',
  'fgrep',
  'rg',
  'fd',
  'true',
  'false',
  'test',
  '[',
  '[[',
  'sleep',
])

const WRAPPER_COMMANDS = new Set(['sudo', 'env', 'nohup', 'time', 'command', 'builtin', 'exec'])

const FILE_MUTATION_COMMANDS = new Set([
  'rm',
  'mv',
  'cp',
  'touch',
  'mkdir',
  'rmdir',
  'ln',
  'chmod',
  'chown',
  'tee',
  'truncate',
  'dd',
  'install',
  'patch',
  'rsync',
  'scp',
  'unlink',
  'shred',
])

const GIT_INTEGRATION_SUBCOMMANDS = new Set([
  'add',
  'commit',
  'push',
  'pull',
  'fetch',
  'merge',
  'rebase',
  'cherry-pick',
  'revert',
])

const GIT_SOURCE_SUBCOMMANDS = new Set([
  'reset',
  'checkout',
  'switch',
  'restore',
  'stash',
  'clean',
  'apply',
  'am',
  'rm',
  'mv',
])

const GIT_OUTPUT_OPTION_SUBCOMMANDS = new Set(['diff', 'log', 'show'])

const GIT_READ_ONLY_SUBCOMMANDS = new Set([
  'status',
  'log',
  'diff',
  'show',
  'rev-parse',
  'ls-files',
  'blame',
  'describe',
  'shortlog',
  'reflog',
  'cat-file',
  'for-each-ref',
  'merge-base',
  'name-rev',
  'check-ignore',
  'ls-tree',
  'ls-remote',
  'grep',
  'show-ref',
  'rev-list',
  'whatchanged',
  'version',
  'help',
])

function isEnvAssignment(token) {
  return /^[A-Za-z_][A-Za-z0-9_]*=/.test(token)
}

function tokenize(input) {
  const tokens = []
  let current = ''
  let quote = null
  let started = false
  const text = String(input ?? '')
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]
    if (quote) {
      if (ch === '\\' && quote === '"' && i + 1 < text.length) {
        current += text[i + 1]
        i += 1
        continue
      }
      if (ch === quote) {
        quote = null
        continue
      }
      current += ch
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      started = true
      continue
    }
    if (ch === '\\' && i + 1 < text.length) {
      current += text[i + 1]
      i += 1
      started = true
      continue
    }
    if (/\s/.test(ch)) {
      if (started || current) {
        tokens.push(current)
        current = ''
        started = false
      }
      continue
    }
    current += ch
    started = true
  }
  if (started || current) tokens.push(current)
  return tokens
}

function baseName(token) {
  const value = String(token ?? '')
  const parts = value.split('/')
  return (parts[parts.length - 1] || value).toLowerCase()
}

function findHeredocDelimiter(line) {
  let quote = null
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (quote) {
      if (ch === '\\' && quote === '"') {
        i += 1
        continue
      }
      if (ch === quote) quote = null
      continue
    }
    if (ch === "'" || ch === '"') {
      quote = ch
      continue
    }
    if (ch === '\\') {
      i += 1
      continue
    }
    if (ch === '<' && line[i + 1] === '<' && line[i + 2] !== '<') {
      let j = i + 2
      if (line[j] === '-') j += 1
      while (j < line.length && /\s/.test(line[j])) j += 1
      if (line[j] === "'" || line[j] === '"' || line[j] === '\\') j += 1
      let name = ''
      while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) {
        name += line[j]
        j += 1
      }
      if (name) return name
    }
  }
  return null
}

function stripHeredocBodies(command) {
  const lines = String(command ?? '').split(/\r?\n/)
  const output = []
  let delimiter = null
  for (const line of lines) {
    if (delimiter !== null) {
      if (line.trim() === delimiter) delimiter = null
      continue
    }
    output.push(line)
    delimiter = findHeredocDelimiter(line)
  }
  return output.join('\n')
}

function splitCommandSegments(command) {
  const text = String(command ?? '')
  const segments = []
  let current = ''
  let quote = null
  const push = () => {
    const trimmed = current.trim()
    if (trimmed) segments.push(trimmed)
    current = ''
  }
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]
    if (quote) {
      current += ch
      if (ch === '\\' && quote === '"' && i + 1 < text.length) {
        current += text[i + 1]
        i += 1
        continue
      }
      if (ch === quote) quote = null
      continue
    }
    if (ch === "'" || ch === '"') {
      quote = ch
      current += ch
      continue
    }
    if (ch === '\\' && i + 1 < text.length) {
      current += ch + text[i + 1]
      i += 1
      continue
    }
    const next = text[i + 1]
    if ((ch === '&' && next === '&') || (ch === '|' && next === '|')) {
      push()
      i += 1
      continue
    }
    if (ch === ';' || ch === '|' || ch === '\n') {
      push()
      continue
    }
    current += ch
  }
  push()
  return segments
}

function stripSegmentEdges(segment) {
  return String(segment ?? '')
    .trim()
    .replace(/^[({!\s]+/, '')
    .replace(/[;\s]+$/, '')
}

const NODE_INLINE_FLAGS = [
  '-e',
  '--eval',
  '-p',
  '--print',
  '-r',
  '--require',
  '--import',
  '--loader',
  '--experimental-loader',
]

function hasNodeInlineFlag(args) {
  return args.some((arg) => {
    const lowered = String(arg).toLowerCase()
    if (NODE_INLINE_FLAGS.includes(lowered)) return true
    return /^(?:--(?:eval|print|require|import|loader|experimental-loader)|-[epr].+)/i.test(String(arg))
  })
}

const NODE_TEST_VALUE_FLAGS = new Set([
  '--test-reporter',
  '--test-reporter-destination',
  '--test-name-pattern',
  '--test-skip-pattern',
  '--test-concurrency',
  '--test-timeout',
  '--test-isolation',
  '--test-shard',
  '--test-rerun-failures',
  '--test-coverage-include',
  '--test-coverage-exclude',
  '--test-coverage-branches',
  '--test-coverage-functions',
  '--test-coverage-lines',
  '--test-global-setup',
  '-r',
  '--require',
  '--import',
  '--loader',
  '--experimental-loader',
  '--input-type',
  '--conditions',
  '-C',
  '--env-file',
  '--env-file-if-exists',
])

/**
 * A `node --test` file argument must be a repository test file: ends with
 * `.test.mjs`/`.test.js`/`.test.ts`, has no `tmp/` segment, no `..`, and
 * resolves inside the repository (not absolute outside it).
 */
function isRepoTestFileArg(arg, currentDir) {
  const value = String(arg ?? '')
  if (!value || value.startsWith('-')) return false
  if (value.includes('..')) return false
  if (value.includes('$') || value.includes('`')) return false
  if (!/\.test\.(?:mjs|js|ts)$/i.test(value)) return false
  const segments = value
    .split(/[\\/]+/)
    .filter((segment) => segment && segment !== '.')
    .map((segment) => segment.toLowerCase())
  if (segments.includes('tmp')) return false
  const absolute = resolveBashPath(value, currentDir)
  if (isInside(REPO_SCRATCH_DIR, absolute)) return false
  return isInside(ROOT, absolute)
}

function nodeTestUnsafeDestination(args) {
  let i = 0
  while (i < args.length) {
    const token = String(args[i] ?? '')
    const lowered = token.toLowerCase()
    let destination = null
    if (lowered === '--test-reporter-destination') {
      destination = String(args[i + 1] ?? '')
      i += 1
    } else if (lowered.startsWith('--test-reporter-destination=')) {
      destination = token.slice('--test-reporter-destination='.length)
    }
    i += 1
    if (destination === null) continue
    const target = destination.toLowerCase()
    if (target !== 'stdout' && target !== 'stderr') return destination || '(missing)'
  }
  return null
}

function classifyNode(args, currentDir = process.cwd()) {
  const lowered = args.map((arg) => String(arg).toLowerCase())
  if (hasNodeInlineFlag(args)) {
    return { mutation: 'source', reason: 'node inline code can modify files' }
  }
  const testIndex = lowered.indexOf('--test')
  if (testIndex !== -1) {
    const fileArgs = []
    let skipNext = false
    let endOfOptions = false
    for (const arg of args.slice(testIndex + 1)) {
      if (skipNext) {
        skipNext = false
        continue
      }
      if (!endOfOptions && arg === '--') {
        endOfOptions = true
        continue
      }
      if (!endOfOptions && arg.startsWith('-')) {
        const name = String(arg).toLowerCase()
        if (!arg.includes('=') && NODE_TEST_VALUE_FLAGS.has(name)) skipNext = true
        continue
      }
      fileArgs.push(arg)
    }
    const unsafeDestination = nodeTestUnsafeDestination(args)
    if (unsafeDestination !== null) {
      return {
        mutation: 'source',
        reason: `node --test --test-reporter-destination "${unsafeDestination}" writes a file`,
      }
    }
    if (fileArgs.length === 0) {
      return { mutation: 'source', reason: 'node --test requires explicit repository test file arguments' }
    }
    const badFile = fileArgs.find((arg) => !isRepoTestFileArg(arg, currentDir))
    if (badFile) {
      return { mutation: 'source', reason: `node --test target "${badFile}" is not a repository test file` }
    }
    return { mutation: 'verify', reason: 'node --test' }
  }
  if (lowered.includes('--check')) return { mutation: 'verify', reason: 'node --check' }
  const script = args.find((arg) => !arg.startsWith('-')) ?? ''
  const scriptPath = script.replace(/^['"]|['"]$/g, '')
  if (scriptPath) {
    const resolved = resolveBashPath(scriptPath, currentDir)
    if (isInside(ROOT, resolved)) {
      const relative = path.relative(ROOT, resolved).split(path.sep).join('/')
      if (relative === 'scripts/issue.mjs') {
        return { mutation: 'integration', reason: 'node scripts/issue.mjs (workflow CLI)', allowPreClaim: true }
      }
      if (relative === 'scripts/issue-guard.mjs') {
        return { mutation: 'verify', reason: 'node scripts/issue-guard.mjs (workflow hook handler)' }
      }
      if (/^scripts\/check-[^/]+\.mjs$/.test(relative)) {
        return { mutation: 'verify', reason: `node ${relative} (repository check)` }
      }
      if (relative === 'scripts/generate-mdx.mjs' || relative === 'apps/web/scripts/generate-mdx.mjs') {
        return { mutation: 'verify', reason: `node ${relative} (MDX generation)` }
      }
    }
  }
  return { mutation: 'source', reason: `node ${scriptPath || 'command'} is not recognised as read-only` }
}

function flagName(token) {
  const lowered = String(token ?? '').toLowerCase()
  const index = lowered.indexOf('=')
  return index === -1 ? lowered : lowered.slice(0, index)
}

function classifyPnpmExec(tokens) {
  let rest = tokens.map((token) => String(token))
  while (rest.length > 0 && rest[0] === '--') rest = rest.slice(1)
  if (rest.length === 0) return { mutation: 'source', reason: 'pnpm exec without a command' }
  const bin = baseName(rest[0])
  const binArgs = rest.slice(1)
  const lowered = binArgs.map((arg) => arg.toLowerCase())
  if (bin === 'oxlint') {
    const fixing = lowered.some(
      (arg) =>
        arg === '--fix' || arg.startsWith('--fix=') || arg === '--fix-suggestions' || arg === '--fix-dangerously',
    )
    if (fixing) return { mutation: 'source', reason: 'pnpm exec oxlint --fix can modify files' }
    return { mutation: 'verify', reason: 'pnpm exec oxlint' }
  }
  if (bin === 'oxfmt') {
    const check = lowered.includes('--check')
    const write = lowered.some((arg) => arg === '--write' || arg.startsWith('--write=') || arg === '-w')
    if (!check || write) {
      return { mutation: 'source', reason: 'pnpm exec oxfmt is only allowed with --check and without --write' }
    }
    return { mutation: 'verify', reason: 'pnpm exec oxfmt --check' }
  }
  if (bin === 'tsc') {
    const noEmit = lowered.some((arg) => arg === '--noemit' || arg === '--noemit=true')
    const noEmitFalse = lowered.some((arg) => arg.startsWith('--noemit=') && arg !== '--noemit=true')
    const emitFlags = new Set([
      '--outdir',
      '--outfile',
      '--out',
      '--declaration',
      '-d',
      '--emitdeclarationonly',
      '--build',
      '-b',
      '--watch',
      '-w',
      '--incremental',
      '-i',
      '--tsbuildinfofile',
      '--sourcemap',
      '--source-map',
      '--inlinesourcemap',
      '--inline-source-map',
      '--maproot',
      '--sourceroot',
      '--declarationmap',
      '--declarationdir',
      '--listemittedfiles',
    ])
    const emits = binArgs.some((arg) => {
      const loweredArg = arg.toLowerCase()
      if (emitFlags.has(flagName(loweredArg))) return true
      return /^-[a-z]*[bdwi]/.test(loweredArg)
    })
    if (!noEmit || noEmitFalse || emits) {
      return { mutation: 'source', reason: 'pnpm exec tsc requires --noEmit and no emit flags' }
    }
    return { mutation: 'verify', reason: 'pnpm exec tsc --noEmit' }
  }
  if (bin === 'vitest') {
    const hasRun = binArgs.some((arg) => arg === 'run')
    const writes = binArgs.some((arg) => {
      const value = arg.toLowerCase()
      if (
        ['-u', '--update', '-w', '--watch', '--watchall', '--ui', '--coverage', '--browser', '--changed'].includes(
          value,
        )
      ) {
        return true
      }
      if (value.startsWith('--update=') || value.startsWith('--watch=') || value.startsWith('--coverage=')) return true
      return /^-[a-z]*[uw]/.test(value)
    })
    if (!hasRun || writes) {
      return {
        mutation: 'source',
        reason: 'pnpm exec vitest is only allowed as "vitest run" without update/watch flags',
      }
    }
    return { mutation: 'verify', reason: 'pnpm exec vitest run' }
  }
  if (bin === 'prisma') {
    let index = 0
    while (index < binArgs.length) {
      const arg = binArgs[index]
      if (String(arg).startsWith('-')) {
        if (['--schema', '--config'].includes(String(arg).toLowerCase()) && !arg.includes('=')) index += 2
        else index += 1
        continue
      }
      break
    }
    const sub = String(binArgs[index] ?? '').toLowerCase()
    const restArgs = binArgs.slice(index + 1).map((arg) => arg.toLowerCase())
    if (sub === 'validate') {
      if (restArgs.some((arg) => arg === '--watch' || arg === '-w' || arg.startsWith('--watch='))) {
        return { mutation: 'source', reason: 'pnpm exec prisma validate --watch is not allowed' }
      }
      return { mutation: 'verify', reason: 'pnpm exec prisma validate' }
    }
    if (sub === 'format') {
      const check = restArgs.includes('--check')
      const write = restArgs.some((arg) => arg === '--write' || arg === '-w' || arg.startsWith('--write='))
      if (!check || write) {
        return { mutation: 'source', reason: 'pnpm exec prisma format is only allowed with --check' }
      }
      return { mutation: 'verify', reason: 'pnpm exec prisma format --check' }
    }
    return { mutation: 'source', reason: `pnpm exec prisma ${sub || 'command'} can modify the workspace` }
  }
  return { mutation: 'source', reason: `pnpm exec ${bin} is not in the verify allowlist` }
}

function classifyPnpm(args) {
  let index = 0
  while (index < args.length) {
    const token = args[index]
    if (['--filter', '-F', '-C', '--dir'].includes(token)) {
      index += 2
      continue
    }
    if (token.startsWith('--filter=') || token.startsWith('-F=') || token.startsWith('--dir=')) {
      index += 1
      continue
    }
    if (['-r', '--recursive', '-w', '--workspace-root', '-s', '--silent', '--if-present', '--stream'].includes(token)) {
      index += 1
      continue
    }
    if (token.startsWith('-')) return { mutation: 'source', reason: `pnpm flag ${token} is not recognised` }
    break
  }
  const subcommand = (args[index] ?? '').toLowerCase()
  if (!subcommand) return { mutation: 'none', reason: 'pnpm without a subcommand' }
  if (subcommand === 'exec') return classifyPnpmExec(args.slice(index + 1))
  if (subcommand === 'dlx') return { mutation: 'source', reason: 'pnpm dlx can run arbitrary packages' }
  const isRun = subcommand === 'run'
  const script = isRun ? (args[index + 1] ?? '').toLowerCase() : subcommand
  const trailing = isRun ? args.slice(index + 2) : args.slice(index + 1)
  if (/^(?:test|lint|build|typecheck)(?::[\w:-]+)?$/.test(script)) {
    if (trailing.length > 0) {
      return {
        mutation: 'source',
        reason: `pnpm ${script} with trailing arguments can forward unsafe flags to the script`,
      }
    }
    return { mutation: 'verify', reason: `pnpm ${script}` }
  }
  return { mutation: 'source', reason: `pnpm ${subcommand} can modify the workspace` }
}

function classifyGo(args) {
  let index = 0
  while (index < args.length && args[index].startsWith('-')) {
    index += args[index] === '-C' ? 2 : 1
  }
  const sub = (args[index] ?? '').toLowerCase()
  if (['test', 'vet', 'build'].includes(sub)) return { mutation: 'verify', reason: `go ${sub}` }
  return { mutation: 'source', reason: `go ${sub || 'command'} can modify the workspace` }
}

const GIT_BRANCH_VALUE_FLAGS = new Set([
  '--contains',
  '--no-contains',
  '--points-at',
  '--merged',
  '--no-merged',
  '--sort',
  '--format',
])

const GIT_BRANCH_MUTATING_LONG = new Set([
  '--delete',
  '--move',
  '--copy',
  '--force',
  '--set-upstream-to',
  '--set-upstream',
  '--unset-upstream',
  '--edit-description',
  '--track',
  '--no-track',
  '--create-reflog',
])

const GIT_BRANCH_LIST_LONG = new Set([
  '--list',
  '--all',
  '--remotes',
  '--verbose',
  '--quiet',
  '--ignore-case',
  '--show-current',
  '--color',
  '--no-color',
  '--column',
  '--no-column',
  '--abbrev',
  '--no-abbrev',
  '--omit-empty',
])

function classifyGitBranch(rest) {
  let index = 0
  while (index < rest.length) {
    const token = String(rest[index])
    const lowered = token.toLowerCase()
    if (token === '--') {
      if (index + 1 < rest.length) {
        return { mutation: 'source', reason: 'git branch positional argument creates a branch' }
      }
      return { mutation: 'none', reason: 'git branch (read-only)' }
    }
    if (token.startsWith('--')) {
      const name = flagName(lowered)
      if (GIT_BRANCH_MUTATING_LONG.has(name)) {
        return { mutation: 'source', reason: `git branch ${name} mutates branches` }
      }
      if (GIT_BRANCH_VALUE_FLAGS.has(name)) {
        index += lowered.includes('=') ? 1 : 2
        continue
      }
      if (GIT_BRANCH_LIST_LONG.has(name)) {
        index += 1
        continue
      }
      return { mutation: 'source', reason: `git branch ${name} is not recognised as a read-only listing option` }
    }
    if (token.startsWith('-') && token !== '-') {
      const chars = token.slice(1)
      if (/[dDmMcCfut]/.test(chars)) {
        return { mutation: 'source', reason: `git branch ${token} mutates branches` }
      }
      if (!/^[arlviq]+$/.test(chars)) {
        return { mutation: 'source', reason: `git branch ${token} is not recognised as a read-only listing option` }
      }
      index += 1
      continue
    }
    return { mutation: 'source', reason: `git branch ${token} creates a branch` }
  }
  return { mutation: 'none', reason: 'git branch (read-only)' }
}

function gitHasOutputOption(rest) {
  return rest.some((token) => {
    const value = String(token ?? '')
    const lowered = value.toLowerCase()
    if (lowered === '--output' || lowered.startsWith('--output=')) return true
    if (value.startsWith('--')) return false
    return lowered === '-o' || lowered.startsWith('-o') || /^-[a-z]*o$/.test(lowered)
  })
}

function classifyGit(args) {
  const takesArg = new Set(['-C', '-c', '--git-dir', '--work-tree', '--namespace', '--super-prefix', '--config-env'])
  let index = 0
  while (index < args.length) {
    const token = args[index]
    if (takesArg.has(token)) {
      index += 2
      continue
    }
    if (token.startsWith('-')) {
      index += 1
      continue
    }
    break
  }
  const sub = (args[index] ?? '').toLowerCase()
  const rest = args.slice(index + 1)
  if (!sub) return { mutation: 'none', reason: 'git without a subcommand' }
  if (GIT_INTEGRATION_SUBCOMMANDS.has(sub)) return { mutation: 'integration', reason: `git ${sub}` }
  if (GIT_SOURCE_SUBCOMMANDS.has(sub)) return { mutation: 'source', reason: `git ${sub} modifies the working tree` }
  if (sub === 'branch') return classifyGitBranch(rest)
  if (sub === 'tag') {
    if (rest.length === 0) return { mutation: 'none', reason: 'git tag (list)' }
    const listing = rest.every((token) =>
      /^(?:-l|--list|-n\d*|--sort=.*|--format=.*|--contains.*|--no-contains.*|--points-at.*|--merged.*|--no-merged.*)$/.test(
        token,
      ),
    )
    return listing ? { mutation: 'none', reason: 'git tag (list)' } : { mutation: 'source', reason: 'git tag mutation' }
  }
  if (sub === 'remote') {
    const mutating = rest.some((token) =>
      ['add', 'remove', 'rm', 'set-url', 'rename', 'set-head', 'set-branches', 'prune'].includes(token),
    )
    return mutating
      ? { mutation: 'source', reason: 'git remote mutation' }
      : { mutation: 'none', reason: 'git remote (read-only)' }
  }
  if (sub === 'config') {
    const readFlags = ['--get', '--get-all', '--get-regexp', '-l', '--list', 'get', 'list']
    const writeFlags = [
      '--unset',
      '--unset-all',
      '--add',
      '--replace-all',
      '--rename-section',
      '--remove-section',
      '-e',
      '--edit',
    ]
    if (rest.some((token) => writeFlags.includes(token))) {
      return { mutation: 'source', reason: 'git config write' }
    }
    if (rest.some((token) => readFlags.includes(token))) return { mutation: 'none', reason: 'git config (read)' }
    const positional = rest.filter((token) => !token.startsWith('-'))
    if (positional.length <= 1) return { mutation: 'none', reason: 'git config (read)' }
    return { mutation: 'source', reason: 'git config write' }
  }
  if (GIT_READ_ONLY_SUBCOMMANDS.has(sub)) {
    if (GIT_OUTPUT_OPTION_SUBCOMMANDS.has(sub) && gitHasOutputOption(rest)) {
      return { mutation: 'source', reason: `git ${sub} --output writes a file` }
    }
    return { mutation: 'none', reason: `git ${sub} (read-only)` }
  }
  return { mutation: 'source', reason: `git ${sub} is not recognised as read-only` }
}

function classifyGhApi(args) {
  let method = ''
  for (let i = 0; i < args.length; i += 1) {
    const token = args[i]
    const lowered = token.toLowerCase()
    const fieldFlags = ['-f', '-F', '--field', '--raw-field', '--input']
    if (
      fieldFlags.includes(token) ||
      lowered.startsWith('--field=') ||
      lowered.startsWith('--raw-field=') ||
      lowered.startsWith('--input=') ||
      /^-[fF]./.test(token)
    ) {
      return { mutation: 'source', reason: 'gh api with request fields can modify GitHub state' }
    }
    if (token === '-X' || token === '--method') {
      method = (args[i + 1] ?? '').toUpperCase()
      i += 1
      continue
    }
    if (lowered.startsWith('--method=')) {
      method = token.slice('--method='.length).toUpperCase()
      continue
    }
    const glued = /^-X(.+)$/.exec(token)
    if (glued) method = glued[1].toUpperCase()
  }
  if (method && method !== 'GET') {
    return { mutation: 'source', reason: `gh api --method ${method} can modify GitHub state` }
  }
  return { mutation: 'integration', reason: 'gh api GET (read-only)', allowPreClaim: true }
}

function classifyGh(args) {
  let index = 0
  while (index < args.length) {
    const token = args[index]
    const lowered = token.toLowerCase()
    if (['--version', '--help', '-h'].includes(lowered)) return { mutation: 'none', reason: 'gh help/version' }
    if (['-R', '--repo'].includes(token)) {
      index += 2
      continue
    }
    if (lowered.startsWith('--repo=') || lowered.startsWith('-r=')) {
      index += 1
      continue
    }
    if (token.startsWith('-')) {
      index += 1
      continue
    }
    break
  }
  const group = (args[index] ?? '').toLowerCase()
  const action = (args[index + 1] ?? '').toLowerCase()
  const ghIntegration = (reason) => ({ mutation: 'integration', reason, allowPreClaim: true })
  if (group === 'issue') {
    const actions = ['view', 'list', 'status', 'search', 'create', 'comment', 'edit', 'close', 'reopen']
    if (actions.includes(action)) return ghIntegration(`gh issue ${action}`)
  }
  if (group === 'repo' && action === 'view') return ghIntegration('gh repo view')
  if (
    group === 'pr' &&
    ['view', 'list', 'diff', 'checks', 'status', 'create', 'edit', 'merge', 'comment'].includes(action)
  ) {
    return ghIntegration(`gh pr ${action}`)
  }
  if (group === 'run' && ['list', 'view', 'watch'].includes(action)) return ghIntegration(`gh run ${action}`)
  if (group === 'api') return classifyGhApi(args.slice(index + 1))
  return { mutation: 'source', reason: `gh ${`${group} ${action}`.trim()} is not recognised as read-only` }
}

function classifyCommand(commandToken, args, currentDir = process.cwd()) {
  const base = baseName(commandToken)
  if (base === 'node') return classifyNode(args, currentDir)
  if (base === 'pnpm') return classifyPnpm(args)
  if (base === 'go') return classifyGo(args)
  if (base === 'bash' || base === 'sh') {
    if (args[0] === '-n') return { mutation: 'verify', reason: `${base} -n syntax check` }
    return { mutation: 'source', reason: `${base} can execute arbitrary commands` }
  }
  if (base === 'git') return classifyGit(args)
  if (base === 'gh') return classifyGh(args)
  if (FILE_MUTATION_COMMANDS.has(base)) return { mutation: 'source', reason: `${base} modifies files` }
  if (base === 'sed') {
    const inPlace = args.some(
      (arg) => arg === '--in-place' || arg.startsWith('--in-place=') || /^-[A-Za-z]*i/.test(arg),
    )
    if (inPlace) return { mutation: 'source', reason: 'sed -i edits files in place' }
    if (args.some((arg) => /^-[A-Za-z]*n/.test(arg))) return { mutation: 'none', reason: 'sed -n only prints' }
    return { mutation: 'source', reason: 'sed without -n is not recognised as read-only' }
  }
  if (base === 'perl') {
    const inPlace = args.some((arg) => arg === '--in-place' || /^-[A-Za-z]*i/.test(arg))
    return inPlace
      ? { mutation: 'source', reason: 'perl -i edits files in place' }
      : { mutation: 'source', reason: 'perl is not recognised as read-only' }
  }
  if (base === 'find') {
    const dangerous = ['-delete', '-exec', '-execdir', '-ok', '-okdir', '-fprint', '-fprint0', '-fls']
    if (args.some((arg) => dangerous.includes(arg))) {
      return { mutation: 'source', reason: 'find with -delete/-exec can modify files' }
    }
    return { mutation: 'none', reason: 'find without -delete/-exec is read-only' }
  }
  if (READ_ONLY_COMMANDS.has(base)) return { mutation: 'none', reason: `read-only command ${base}` }
  return { mutation: 'source', reason: `unrecognised command "${base}" is treated as a mutation` }
}

const FILE_MUTATION_SPECS = {
  chmod: { valueFlags: ['--reference'], modeCommand: true },
  chgrp: { valueFlags: ['--reference'], modeCommand: true },
  chown: { valueFlags: ['--reference', '--from'], modeCommand: true },
  cp: { valueFlags: ['-t', '--target-directory', '-S', '--suffix'], destinationOnly: true },
  dd: { dd: true },
  install: { valueFlags: ['-m', '-o', '-g', '-S', '-t', '--target-directory'], destinationOnly: true },
  ln: { valueFlags: ['-t', '--target-directory', '-S', '--suffix'], destinationOnly: true },
  mkdir: { valueFlags: ['-m', '--mode'] },
  mv: { valueFlags: ['-t', '--target-directory', '-S', '--suffix'] },
  patch: { valueFlags: ['-i', '-p', '-d', '-o', '-r', '-B', '-z', '-F', '-V', '-Y', '-g', '-C'] },
  rm: {},
  rmdir: {},
  rsync: {
    valueFlags: [
      '-e',
      '--rsh',
      '--exclude',
      '--include',
      '--exclude-from',
      '--include-from',
      '--files-from',
      '--filter',
      '-f',
      '--log-file',
      '--password-file',
      '--port',
      '--timeout',
      '--chmod',
      '--chown',
      '--backup-dir',
      '--suffix',
      '-T',
      '--temp-dir',
    ],
    destinationOnly: true,
  },
  scp: { valueFlags: ['-P', '-i', '-o', '-F', '-l', '-c', '-S', '-J'], destinationOnly: true },
  shred: { valueFlags: ['-n', '--iterations', '-s', '--size'] },
  tee: {},
  touch: { valueFlags: ['-t', '-d', '-r', '--date', '--reference'] },
  truncate: { valueFlags: ['-s', '--size', '-r', '--reference'] },
  unlink: {},
}

function expandShellPath(value) {
  const raw = String(value ?? '')
  if (raw === '~' || raw.startsWith('~/')) return expandHome(raw)
  for (const prefix of ['$HOME', '${HOME}']) {
    if (raw === prefix || raw.startsWith(`${prefix}/`)) {
      const rest = raw.slice(prefix.length).replace(/^\/+/, '')
      return rest ? path.join(homedir(), rest) : homedir()
    }
  }
  return raw
}

function resolveBashPath(raw, currentDir) {
  const restored = replaceRepoMentions(raw).split(REPO_TOKEN).join(ROOT)
  return path.resolve(currentDir || process.cwd(), expandShellPath(restored))
}

/**
 * Validate an `ISSUE_WORKFLOW_STATE=...` assignment. Explicit paths outside
 * repository sources (repo tmp/, OS temp, session workspace) are allowed;
 * repository paths outside tmp/ and dynamic values are source mutations.
 */
function classifyStateEnvAssignment(token, currentDir) {
  const text = String(token ?? '')
  const eq = text.indexOf('=')
  if (eq <= 0) return null
  if (text.slice(0, eq) !== 'ISSUE_WORKFLOW_STATE') return null
  const raw = text.slice(eq + 1)
  if (raw === '') return null
  if (raw.includes('$') || raw.includes('`') || raw.includes('(') || raw.includes(')') || /\bmktemp\b/.test(raw)) {
    return { mutation: 'source', reason: 'ISSUE_WORKFLOW_STATE must be an explicit non-dynamic path' }
  }
  const absolute = resolveBashPath(raw, currentDir)
  if (repositoryArea(absolute) === 'repo') {
    return {
      mutation: 'source',
      reason: `ISSUE_WORKFLOW_STATE cannot point inside repository sources (${raw})`,
    }
  }
  return { mutation: 'none', reason: 'ISSUE_WORKFLOW_STATE points outside repository sources' }
}

/**
 * Pull output-redirection targets (`>`, `>>`, `>|`, `&>`) out of a shell
 * segment, skipping quoted text, here-documents, here-strings, input
 * redirections, and file-descriptor duplications such as `2>&1`.
 */
function extractRedirectionTargets(segment) {
  const text = String(segment ?? '')
  const targets = []
  let i = 0
  const skipSpaces = (from) => {
    let j = from
    while (j < text.length && /\s/.test(text[j])) j += 1
    return j
  }
  const readToken = (from) => {
    let j = from
    let token = ''
    let quote = null
    while (j < text.length) {
      const ch = text[j]
      if (quote) {
        if (ch === '\\' && quote === '"' && j + 1 < text.length) {
          token += text[j + 1]
          j += 2
          continue
        }
        if (ch === quote) {
          quote = null
          j += 1
          continue
        }
        token += ch
        j += 1
        continue
      }
      if (ch === "'" || ch === '"') {
        quote = ch
        j += 1
        continue
      }
      if (ch === '\\' && j + 1 < text.length) {
        token += text[j + 1]
        j += 2
        continue
      }
      if (/[\s;&|<>]/.test(ch)) break
      token += ch
      j += 1
    }
    return { token, end: j }
  }
  while (i < text.length) {
    const ch = text[i]
    if (ch === "'" || ch === '"') {
      const quote = ch
      i += 1
      while (i < text.length) {
        if (text[i] === '\\' && quote === '"' && i + 1 < text.length) {
          i += 2
          continue
        }
        if (text[i] === quote) {
          i += 1
          break
        }
        i += 1
      }
      continue
    }
    if (ch === '\\') {
      i += 2
      continue
    }
    if ((ch === '<' || ch === '>') && text[i + 1] === '(') {
      const group = readBalancedGroup(text, i + 1)
      i = group ? group.end : i + 2
      continue
    }
    if (ch === '<') {
      if (text[i + 1] === '<') {
        let j = i + 2
        if (text[j] === '<') j += 1
        else if (text[j] === '-') j += 1
        i = readToken(skipSpaces(j)).end
        continue
      }
      i = readToken(skipSpaces(i + 1)).end
      continue
    }
    if (ch === '>') {
      let j = i + 1
      if (text[j] === '>' || text[j] === '|' || text[j] === '&') j += 1
      const { token, end } = readToken(skipSpaces(j))
      if (token && !/^(?:\d+|-)$/.test(token)) targets.push(token)
      i = end
      continue
    }
    i += 1
  }
  return targets
}

function classifyRedirections(segment, currentDir) {
  for (const target of extractRedirectionTargets(segment)) {
    if (!target || target.startsWith('&')) continue
    if (['/dev/null', '/dev/stdout', '/dev/stderr'].includes(target)) continue
    const absolute = resolveBashPath(target, currentDir)
    const area = repositoryArea(absolute)
    if (area === 'scratch') {
      if (isHardlinkedScratchTarget(absolute)) {
        return {
          mutation: 'source',
          reason: `output redirection writes hard-linked repository tmp/ path ${target}`,
        }
      }
      continue
    }
    if (area === 'repo') {
      return { mutation: 'source', reason: `output redirection writes repository path ${target}` }
    }
    if (absolute.includes('$') || absolute.includes('`')) {
      return { mutation: 'source', reason: 'output redirection target could not be resolved' }
    }
  }
  return null
}

function parseFileMutationArgs(base, args) {
  const spec = FILE_MUTATION_SPECS[base] ?? {}
  if (spec.dd) {
    const targets = []
    for (const arg of args) {
      if (arg.startsWith('of=')) targets.push(arg.slice(3))
      else if (!arg.includes('=')) return null
    }
    return { spec, dd: true, targets, positionals: [], targetDirs: [], flags: [] }
  }
  const positionals = []
  const targetDirs = []
  const flags = []
  let index = 0
  let endOfOptions = false
  while (index < args.length) {
    const arg = args[index]
    if (!endOfOptions && arg === '--') {
      endOfOptions = true
      index += 1
      continue
    }
    if (!endOfOptions && arg.startsWith('-') && arg !== '-') {
      flags.push(arg)
      if (spec.modeCommand && /^-[rwxXst]+$/.test(arg)) {
        index += 1
        continue
      }
      if (arg.includes('=')) {
        const flag = arg.slice(0, arg.indexOf('='))
        const value = arg.slice(arg.indexOf('=') + 1)
        if (flag === '-t' || flag === '--target-directory') targetDirs.push(value)
        index += 1
        continue
      }
      if ((spec.valueFlags ?? []).includes(arg)) {
        const value = args[index + 1]
        if (arg === '-t' || arg === '--target-directory') targetDirs.push(value ?? '')
        index += 2
        continue
      }
      index += 1
      continue
    }
    positionals.push(arg)
    index += 1
  }
  return { spec, dd: false, targets: null, positionals, targetDirs, flags }
}

function extractFileMutationTargets(base, args) {
  const parsed = parseFileMutationArgs(base, args)
  if (parsed === null) return null
  if (parsed.dd) return parsed.targets
  const { spec, positionals, targetDirs } = parsed
  if (spec.destinationOnly && !args.includes('-d') && !args.includes('--directory')) {
    if (targetDirs.length > 0) return targetDirs
    if (positionals.length < 2) return []
    return [positionals[positionals.length - 1]]
  }
  if (spec.modeCommand) {
    if (positionals.length <= 1) return []
    return [...positionals.slice(1), ...targetDirs]
  }
  return [...positionals, ...targetDirs]
}

function lnCreatesSymlink(parsed) {
  return parsed.flags.some((flag) => {
    if (flag === '--symbolic' || flag.startsWith('--symbolic=')) return true
    if (flag.startsWith('--')) return false
    if (flag === '-S') return false
    const letters = flag.slice(1).split('=')[0]
    return letters.includes('s')
  })
}

function cpCreatesHardLink(parsed) {
  return parsed.flags.some((flag) => {
    if (flag === '--link' || flag.startsWith('--link=')) return true
    if (flag.startsWith('--')) return false
    const letters = flag.slice(1).split('=')[0]
    return letters.includes('l')
  })
}

function hardLinkOperandInRepo(parsed, currentDir) {
  const operands = [...parsed.positionals, ...parsed.targetDirs]
  for (const operand of operands) {
    if (!operand) continue
    const absolute = resolveBashPath(operand, currentDir)
    const area = repositoryArea(absolute)
    if (area === 'repo') return operand
    if (area === 'scratch' && isHardlinkedScratchTarget(absolute)) return operand
  }
  return null
}

function classifyFileMutation(base, args, currentDir) {
  const parsed = parseFileMutationArgs(base, args)
  if (parsed === null) {
    return { mutation: 'source', reason: `${base} arguments could not be parsed` }
  }
  if (base === 'ln' && !lnCreatesSymlink(parsed)) {
    const repoOperand = hardLinkOperandInRepo(parsed, currentDir)
    if (repoOperand) {
      return { mutation: 'source', reason: `ln creates a hard link involving repository path ${repoOperand}` }
    }
  }
  if (base === 'cp' && cpCreatesHardLink(parsed)) {
    const repoOperand = hardLinkOperandInRepo(parsed, currentDir)
    if (repoOperand) {
      return { mutation: 'source', reason: `cp --link creates a hard link involving repository path ${repoOperand}` }
    }
  }
  const targets = extractFileMutationTargets(base, args)
  if (targets === null) {
    return { mutation: 'source', reason: `${base} arguments could not be parsed` }
  }
  if (targets.length === 0) return null
  for (const target of targets) {
    if (!target) return { mutation: 'source', reason: `${base} target could not be determined` }
    const absolute = resolveBashPath(target, currentDir)
    const area = repositoryArea(absolute)
    if (area === 'scratch') {
      if (isHardlinkedScratchTarget(absolute)) {
        return { mutation: 'source', reason: `${base} writes through hard-linked repository tmp/ path ${target}` }
      }
      continue
    }
    if (area === 'repo') {
      return { mutation: 'source', reason: `${base} modifies repository path ${target}` }
    }
    if (absolute.includes('$') || absolute.includes('`')) {
      return { mutation: 'source', reason: `${base} target could not be resolved` }
    }
  }
  return {
    mutation: 'none',
    reason: `${base} only touches the repository tmp/ scratch directory or paths outside the repository`,
  }
}

function readBalancedGroup(text, openIndex) {
  if (text[openIndex] !== '(') return null
  let depth = 0
  let quote = null
  for (let i = openIndex; i < text.length; i += 1) {
    const ch = text[i]
    if (quote) {
      if (ch === '\\' && quote === '"' && i + 1 < text.length) {
        i += 1
        continue
      }
      if (ch === quote) quote = null
      continue
    }
    if (ch === "'" || ch === '"') {
      quote = ch
      continue
    }
    if (ch === '\\' && i + 1 < text.length) {
      i += 1
      continue
    }
    if (ch === '(') depth += 1
    else if (ch === ')') {
      depth -= 1
      if (depth === 0) return { content: text.slice(openIndex + 1, i), end: i + 1 }
    }
  }
  return null
}

function extractNestedCommands(segment) {
  const text = String(segment ?? '')
  const nested = []
  let i = 0
  while (i < text.length) {
    const ch = text[i]
    if (ch === '\\') {
      i += 2
      continue
    }
    if (ch === '`') {
      let j = i + 1
      let value = ''
      while (j < text.length) {
        if (text[j] === '\\' && j + 1 < text.length) {
          value += text[j + 1]
          j += 2
          continue
        }
        if (text[j] === '`') break
        value += text[j]
        j += 1
      }
      if (j < text.length) {
        nested.push(value)
        i = j + 1
        continue
      }
      i += 1
      continue
    }
    const isArithmetic = ch === '$' && text[i + 1] === '(' && text[i + 2] === '('
    const isCommand = ch === '$' && text[i + 1] === '(' && text[i + 2] !== '('
    const isProcess = (ch === '<' || ch === '>') && text[i + 1] === '('
    if (isArithmetic) {
      const group = readBalancedGroup(text, i + 1)
      if (!group) {
        i += 1
        continue
      }
      nested.push(...extractNestedCommands(group.content))
      i = group.end
      continue
    }
    if (isCommand || isProcess) {
      const group = readBalancedGroup(text, i + 1)
      if (!group) {
        i += 1
        continue
      }
      nested.push(group.content)
      i = group.end
      continue
    }
    i += 1
  }
  return nested
}

function classifySnippet(rawSegment, depth = 0, currentDir = process.cwd()) {
  const segment = stripSegmentEdges(rawSegment)
  if (!segment || /^[)}\s]+$/.test(segment)) return null

  let best = null

  // A segment that is exactly one command substitution runs that inner command.
  const bareSubstitution = /^\$\(([^()]*)\)$/.exec(segment)
  if (bareSubstitution && depth < 5) {
    for (const part of splitCommandSegments(stripHeredocBodies(bareSubstitution[1]))) {
      best = pickStronger(best, classifySnippet(part, depth + 1, currentDir))
    }
    if (best) return best
  }

  if (depth < 5) {
    const nested = extractNestedCommands(segment)
    for (const inner of nested) {
      for (const part of splitCommandSegments(stripHeredocBodies(inner))) {
        best = pickStronger(best, classifySnippet(part, depth + 1, currentDir))
      }
    }
  }

  best = pickStronger(best, classifyRedirections(segment, currentDir))

  const tokens = tokenize(segment)
  let index = 0
  while (index < tokens.length && isEnvAssignment(tokens[index])) {
    best = pickStronger(best, classifyStateEnvAssignment(tokens[index], currentDir))
    index += 1
  }
  while (index < tokens.length && WRAPPER_COMMANDS.has(tokens[index].toLowerCase())) {
    const wrapper = tokens[index].toLowerCase()
    if (wrapper === 'command' && (tokens[index + 1] === '-v' || tokens[index + 1] === '-V')) {
      return pickStronger(best, { mutation: 'none', reason: 'command -v' })
    }
    index += 1
    while (index < tokens.length && isEnvAssignment(tokens[index])) {
      best = pickStronger(best, classifyStateEnvAssignment(tokens[index], currentDir))
      index += 1
    }
  }
  if (index >= tokens.length) return best

  const commandToken = tokens[index]
  const args = tokens.slice(index + 1)
  const base = baseName(commandToken)
  if (base === 'export') {
    for (const arg of args) best = pickStronger(best, classifyStateEnvAssignment(arg, currentDir))
    return pickStronger(best, { mutation: 'none', reason: 'export sets shell variables only' })
  }
  if (FILE_MUTATION_SPECS[base]) {
    return pickStronger(best, classifyFileMutation(base, args, currentDir))
  }
  return pickStronger(best, classifyCommand(commandToken, args, currentDir))
}

/**
 * Classify a bash command. Returns `{ related, mutation, reason }` where mutation
 * is one of `none`, `verify`, `integration`, `source` (plus `allowPreClaim` for
 * workflow/GitHub integration commands). `options.cwd` is the directory the
 * command runs in; when it is inside the repository, relative commands are
 * repository-related.
 */
export function classifyBashCommand(command, options = {}) {
  const text = String(command ?? '')
  const startCwd = path.resolve(options.cwd || process.cwd())
  const related = mentionsRepo(text) || isInside(ROOT, startCwd)
  if (!related) {
    return { related: false, mutation: 'none', reason: 'command does not reference the repository path' }
  }
  const segments = splitCommandSegments(stripHeredocBodies(text))
  let best = null
  let currentDir = startCwd
  for (const segment of segments) {
    const target = cdTarget(segment)
    if (target !== null) {
      currentDir = resolveBashPath(target, currentDir)
      best = pickStronger(best, { mutation: 'none', reason: 'cd is read-only' })
      continue
    }
    best = pickStronger(best, classifySnippet(segment, 0, currentDir))
  }
  if (!best) return { related: true, mutation: 'none', reason: 'no mutating command found' }
  return { related: true, ...best }
}

function cdTarget(segment) {
  const tokens = tokenize(segment)
  let index = 0
  while (index < tokens.length && isEnvAssignment(tokens[index])) index += 1
  while (index < tokens.length && WRAPPER_COMMANDS.has(tokens[index].toLowerCase())) index += 1
  if ((tokens[index] ?? '').toLowerCase() !== 'cd') return null
  const target = tokens[index + 1]
  if (!target || target === '-' || target.startsWith('-')) return null
  return target
}

// ---------------------------------------------------------------------------
// PTC run_code program classification
// ---------------------------------------------------------------------------

function skipWhitespace(text, index) {
  let i = index
  while (i < text.length && /\s/.test(text[i])) i += 1
  return i
}

function readStringLiteral(text, index) {
  const quote = text[index]
  let i = index + 1
  let value = ''
  while (i < text.length && text[i] !== quote) {
    if (text[i] === '\\' && i + 1 < text.length) {
      value += text[i + 1]
      i += 2
      continue
    }
    value += text[i]
    i += 1
  }
  if (i >= text.length) return null
  return { value, end: i + 1 }
}

function readTemplateLiteral(text, index) {
  let i = index + 1
  let raw = ''
  let depth = 0
  while (i < text.length) {
    const ch = text[i]
    if (ch === '\\' && i + 1 < text.length) {
      raw += ch + text[i + 1]
      i += 2
      continue
    }
    if (ch === '$' && text[i + 1] === '{') {
      depth += 1
      raw += '${'
      i += 2
      continue
    }
    if (ch === '}' && depth > 0) {
      depth -= 1
      raw += '}'
      i += 1
      continue
    }
    if (ch === '`' && depth === 0) return { raw, end: i + 1 }
    raw += ch
    i += 1
  }
  return null
}

function splitTopLevel(expression, separator) {
  const parts = []
  let depth = 0
  let quote = null
  let current = ''
  const text = String(expression ?? '')
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]
    if (quote) {
      current += ch
      if (ch === '\\' && quote !== "'" && i + 1 < text.length) {
        current += text[i + 1]
        i += 1
        continue
      }
      if (ch === quote) quote = null
      continue
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch
      current += ch
      continue
    }
    if (ch === '(' || ch === '[' || ch === '{') depth += 1
    else if (ch === ')' || ch === ']' || ch === '}') depth -= 1
    if (ch === separator && depth === 0) {
      parts.push(current)
      current = ''
      continue
    }
    current += ch
  }
  parts.push(current)
  return parts
}

function resolveTemplate(raw, vars) {
  let out = ''
  let i = 0
  while (i < raw.length) {
    const ch = raw[i]
    if (ch === '\\' && i + 1 < raw.length) {
      const next = raw[i + 1]
      out += ['`', '\\', '$', "'", '"'].includes(next) ? next : `\\${next}`
      i += 2
      continue
    }
    if (ch === '$' && raw[i + 1] === '{') {
      let depth = 1
      let j = i + 2
      while (j < raw.length && depth > 0) {
        if (raw[j] === '{') depth += 1
        else if (raw[j] === '}') depth -= 1
        j += 1
      }
      if (depth !== 0) return null
      const value = resolveValueExpression(raw.slice(i + 2, j - 1).trim(), vars)
      if (value === null) return null
      out += value
      i = j
      continue
    }
    out += ch
    i += 1
  }
  return out
}

function isWrappedInParens(atom) {
  if (atom[0] !== '(' || atom[atom.length - 1] !== ')') return false
  let depth = 0
  let quote = null
  for (let i = 0; i < atom.length; i += 1) {
    const ch = atom[i]
    if (quote) {
      if (ch === '\\' && quote !== "'" && i + 1 < atom.length) {
        i += 1
        continue
      }
      if (ch === quote) quote = null
      continue
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch
      continue
    }
    if (ch === '(') depth += 1
    else if (ch === ')') {
      depth -= 1
      if (depth === 0 && i !== atom.length - 1) return false
    }
  }
  return depth === 0
}

function resolveAtom(atom, vars) {
  if (!atom) return null
  const first = atom[0]
  if (first === "'" || first === '"') {
    const parsed = readStringLiteral(atom, 0)
    if (!parsed || skipWhitespace(atom, parsed.end) !== atom.length) return null
    return parsed.value
  }
  if (first === '`') {
    const parsed = readTemplateLiteral(atom, 0)
    if (!parsed || skipWhitespace(atom, parsed.end) !== atom.length) return null
    return resolveTemplate(parsed.raw, vars)
  }
  if (/^[A-Za-z_$][\w$]*$/.test(atom)) {
    const entry = vars.get(atom)
    return entry && typeof entry.value === 'string' ? entry.value : null
  }
  if (isWrappedInParens(atom)) return resolveValueExpression(atom.slice(1, -1), vars)
  const call = /^(?:path\.)?(join|resolve)\s*\(([\s\S]*)\)$/.exec(atom)
  if (call) {
    const values = []
    for (const arg of splitTopLevel(call[2], ',')) {
      const value = resolveValueExpression(arg, vars)
      if (value === null) return null
      values.push(value)
    }
    return call[1] === 'resolve' ? path.resolve(...values) : path.join(...values)
  }
  const joined = /^\[([\s\S]*)\]\s*\.\s*join\s*\(\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"|`([^`]*)`)?\s*\)$/.exec(
    atom,
  )
  if (joined) {
    const separator = joined[2] ?? joined[3] ?? joined[4] ?? ','
    const inner = joined[1].trim()
    if (!inner) return ''
    const values = []
    for (const item of splitTopLevel(inner, ',')) {
      const value = resolveValueExpression(item, vars)
      if (value === null) return null
      values.push(value)
    }
    return values.join(separator)
  }
  return null
}

function resolveValueExpression(expression, vars) {
  const trimmed = String(expression ?? '').trim()
  if (!trimmed) return null
  let out = ''
  for (const term of splitTopLevel(trimmed, '+')) {
    const value = resolveAtom(term.trim(), vars)
    if (value === null) return null
    out += value
  }
  return out
}

function identifiersIn(expression) {
  const text = String(expression ?? '')
  const withoutStrings = text.replace(/'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"/g, ' ')
  const withoutTemplateText = withoutStrings.replace(/`(?:\\.|[^`\\])*`/g, (template) =>
    [...template.matchAll(/\$\{([^}]*)\}/g)].map((match) => ` ${match[1]} `).join(' '),
  )
  const ids = new Set()
  for (const match of withoutTemplateText.matchAll(/[A-Za-z_$][\w$]*/g)) ids.add(match[0])
  return ids
}

function textHasRepoSignal(text) {
  const value = String(text ?? '')
  return mentionsRepo(value) || value.includes('maxzhang.site') || value.includes('github/maxzhang')
}

function expressionMentionsRepo(expression, vars) {
  if (textHasRepoSignal(expression)) return true
  for (const id of identifiersIn(expression)) {
    const entry = vars.get(id)
    if (!entry) continue
    if (entry.mentionsRepo) return true
    if (typeof entry.value === 'string' && textHasRepoSignal(entry.value)) return true
  }
  return false
}

function readExpression(text, start) {
  const begin = skipWhitespace(text, start)
  if (begin >= text.length) return null
  let depth = 0
  let i = begin
  while (i < text.length) {
    const ch = text[i]
    if (ch === "'" || ch === '"') {
      const parsed = readStringLiteral(text, i)
      if (!parsed) return text.slice(begin).trim()
      i = parsed.end
      continue
    }
    if (ch === '`') {
      const parsed = readTemplateLiteral(text, i)
      if (!parsed) return text.slice(begin).trim()
      i = parsed.end
      continue
    }
    if (ch === '(' || ch === '[' || ch === '{') depth += 1
    else if (ch === ')' || ch === ']' || ch === '}') {
      if (depth === 0) break
      depth -= 1
    } else if (depth === 0 && (ch === '\n' || ch === ';' || ch === ',')) break
    i += 1
  }
  return text.slice(begin, i).trim()
}

function isReassigned(program, name) {
  const escaped = name.replace(/\$/g, '\\$')
  const pattern = new RegExp(`\\b${escaped}\\s*\\+?=(?![=>])`, 'g')
  let count = 0
  let match = pattern.exec(program)
  while (match) {
    count += 1
    if (count > 1) return true
    match = pattern.exec(program)
  }
  return false
}

function extractDeclarations(program, masked = maskCode(program)) {
  const vars = new Map()
  const pattern = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/g
  let match = pattern.exec(masked)
  while (match) {
    const name = match[1]
    const exprStart = match.index + match[0].length
    const expression = readExpression(program, exprStart)
    const resolved = expression === null ? null : resolveValueExpression(expression, vars)
    const mentions = expressionMentionsRepo(expression ?? '', vars)
    const reassigned = isReassigned(masked, name)
    const previous = vars.get(name)
    vars.set(name, {
      value: reassigned ? null : resolved,
      mentionsRepo: mentions || (reassigned && previous?.mentionsRepo === true),
    })
    match = pattern.exec(masked)
  }
  return vars
}

function maskCode(source) {
  const text = String(source ?? '')
  const chars = text.split('')
  const blank = (from, to) => {
    for (let i = from; i < to && i < chars.length; i += 1) {
      if (chars[i] !== '\n') chars[i] = ' '
    }
  }
  const scan = (start, end) => {
    let i = start
    while (i < end) {
      const ch = text[i]
      if (ch === '/' && text[i + 1] === '/') {
        let j = i + 2
        while (j < end && text[j] !== '\n') j += 1
        blank(i, j)
        i = j
        continue
      }
      if (ch === '/' && text[i + 1] === '*') {
        let j = i + 2
        while (j < end && !(text[j] === '*' && text[j + 1] === '/')) j += 1
        j = Math.min(end, j + 2)
        blank(i, j)
        i = j
        continue
      }
      if (ch === "'" || ch === '"') {
        let j = i + 1
        while (j < end && text[j] !== ch) {
          if (text[j] === '\\') j += 2
          else j += 1
        }
        j = Math.min(end, j + 1)
        blank(i, j)
        i = j
        continue
      }
      if (ch === '`') {
        let j = i + 1
        let rawStart = i
        while (j < end && text[j] !== '`') {
          if (text[j] === '\\') {
            j += 2
            continue
          }
          if (text[j] === '$' && text[j + 1] === '{') {
            let depth = 1
            let k = j + 2
            while (k < end && depth > 0) {
              if (text[k] === '{') depth += 1
              else if (text[k] === '}') depth -= 1
              k += 1
            }
            const codeStart = j + 2
            const codeEnd = Math.max(codeStart, k - 1)
            blank(rawStart, codeStart)
            scan(codeStart, codeEnd)
            rawStart = codeEnd
            j = k
            continue
          }
          j += 1
        }
        j = Math.min(end, j + 1)
        blank(rawStart, j)
        i = j
        continue
      }
      i += 1
    }
  }
  scan(0, text.length)
  return chars.join('')
}

function readUnicodeEscape(text, index) {
  if (text[index] !== '\\' || text[index + 1] !== 'u') return null
  if (text[index + 2] === '{') {
    let end = index + 3
    while (end < text.length && /[0-9a-fA-F]/.test(text[end])) end += 1
    const hex = text.slice(index + 3, end)
    if (!hex || hex.length > 6 || text[end] !== '}') return null
    const code = parseInt(hex, 16)
    if (!Number.isFinite(code) || code > 0x10ffff) return null
    return { code, end: end + 1 }
  }
  const hex = text.slice(index + 2, index + 6)
  if (!/^[0-9a-fA-F]{4}$/.test(hex)) return null
  return { code: parseInt(hex, 16), end: index + 6 }
}

function unicodeEscapeIsSafeIdentifierChar(code) {
  if (code === 0x2028 || code === 0x2029) return false
  if (code < 0x80) return /[A-Za-z0-9_$]/.test(String.fromCharCode(code))
  return code >= 0xa0
}

/**
 * Normalize \uXXXX and \u{XXXX} identifier escapes in a copy of a run_code
 * program so masked/static analysis sees the decoded names. Comments, string
 * literals, and template raw text are copied verbatim to preserve masking and
 * normal escape sequences.
 */
function normalizeUnicodeEscapes(source) {
  const text = String(source ?? '')
  if (!text.includes('\\u')) return text
  const out = []
  const scan = (start, end) => {
    let i = start
    while (i < end) {
      const ch = text[i]
      if (ch === '/' && text[i + 1] === '/') {
        let j = i + 2
        while (j < end && text[j] !== '\n') j += 1
        out.push(text.slice(i, j))
        i = j
        continue
      }
      if (ch === '/' && text[i + 1] === '*') {
        let j = i + 2
        while (j < end && !(text[j] === '*' && text[j + 1] === '/')) j += 1
        j = Math.min(end, j + 2)
        out.push(text.slice(i, j))
        i = j
        continue
      }
      if (ch === "'" || ch === '"') {
        let j = i + 1
        while (j < end && text[j] !== ch) {
          if (text[j] === '\\') j += 2
          else j += 1
        }
        j = Math.min(end, j + 1)
        out.push(text.slice(i, j))
        i = j
        continue
      }
      if (ch === '`') {
        out.push('`')
        let j = i + 1
        while (j < end && text[j] !== '`') {
          if (text[j] === '\\') {
            out.push(text.slice(j, Math.min(end, j + 2)))
            j += 2
            continue
          }
          if (text[j] === '$' && text[j + 1] === '{') {
            let depth = 1
            let k = j + 2
            while (k < end && depth > 0) {
              if (text[k] === '{') depth += 1
              else if (text[k] === '}') depth -= 1
              k += 1
            }
            const codeStart = j + 2
            out.push('${')
            if (depth === 0 && k - 1 >= codeStart && text[k - 1] === '}') {
              scan(codeStart, k - 1)
              out.push('}')
            } else {
              scan(codeStart, Math.max(codeStart, k))
            }
            j = k
            continue
          }
          out.push(text[j])
          j += 1
        }
        if (j < end) {
          out.push('`')
          j += 1
        }
        i = j
        continue
      }
      if (ch === '\\') {
        const escaped = readUnicodeEscape(text, i)
        if (escaped && unicodeEscapeIsSafeIdentifierChar(escaped.code)) {
          out.push(String.fromCodePoint(escaped.code))
          i = escaped.end
          continue
        }
        out.push(ch)
        i += 1
        continue
      }
      out.push(ch)
      i += 1
    }
  }
  scan(0, text.length)
  return out.join('')
}

function readStaticBracketString(text, start) {
  const quote = text[start]
  if (quote !== "'" && quote !== '"' && quote !== '`') return null
  let i = start + 1
  let value = ''
  while (i < text.length) {
    const ch = text[i]
    if (ch === '\\') {
      if (i + 1 >= text.length) return null
      const next = text[i + 1]
      if (next === 'u') {
        const escaped = readUnicodeEscape(text, i)
        if (!escaped) return null
        value += String.fromCodePoint(escaped.code)
        i = escaped.end
        continue
      }
      if (next === 'x') {
        const hex = text.slice(i + 2, i + 4)
        if (!/^[0-9a-fA-F]{2}$/.test(hex)) return null
        value += String.fromCharCode(parseInt(hex, 16))
        i += 4
        continue
      }
      const simple = { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f', v: '\v', 0: '\0' }
      value += simple[next] ?? next
      i += 2
      continue
    }
    if (quote === '`' && ch === '$' && text[i + 1] === '{') return null
    if (ch === quote) return { value, end: i + 1 }
    if (ch === '\n' && quote !== '`') return null
    value += ch
    i += 1
  }
  return null
}

function parseStaticStringExpression(text) {
  const start = skipWhitespace(text, 0)
  if (start >= text.length) return null
  const parsed = readStaticBracketString(text, start)
  if (!parsed) return null
  if (skipWhitespace(text, parsed.end) !== text.length) return null
  return parsed.value
}

const TOOL_MUTATOR_NAMES = new Set(['write', 'edit', 'bash'])

const REFLECTION_IDENTIFIERS = new Set([
  'globalThis',
  'window',
  'self',
  'global',
  'this',
  'Reflect',
  'eval',
  'Function',
  'constructor',
  '__proto__',
  'getOwnPropertyDescriptor',
  'getOwnPropertyDescriptors',
  'getOwnPropertyNames',
  'getOwnPropertySymbols',
  'getPrototypeOf',
  'setPrototypeOf',
  'defineProperty',
  'defineProperties',
  '__defineGetter__',
  '__defineSetter__',
  '__lookupGetter__',
  '__lookupSetter__',
])

/** Dynamic imports, CommonJS require, and reflection/global-escape identifiers. */
function hasReflectionOrDynamicAccess(masked) {
  if (/\bimport\s*\(|\brequire\s*\(/.test(masked)) return true
  const pattern = /[A-Za-z_$][\w$]*/g
  let match = pattern.exec(masked)
  while (match) {
    if (REFLECTION_IDENTIFIERS.has(match[0])) return true
    match = pattern.exec(masked)
  }
  return false
}

const DANGEROUS_BRACKET_PROPERTIES = new Set([...REFLECTION_IDENTIFIERS, 'prototype', 'tools'])

/** Bracket-string access to reflection, prototype, or tools property names. */
function hasDangerousBracketAccess(program, masked) {
  const pattern = /\[/g
  let match = pattern.exec(masked)
  while (match) {
    const openIndex = match.index
    let closeIndex = -1
    let depth = 0
    for (let i = openIndex; i < masked.length; i += 1) {
      if (masked[i] === '[') depth += 1
      else if (masked[i] === ']') {
        depth -= 1
        if (depth === 0) {
          closeIndex = i
          break
        }
      }
    }
    if (closeIndex > openIndex) {
      const value = parseStaticStringExpression(program.slice(openIndex + 1, closeIndex))
      if (value !== null && DANGEROUS_BRACKET_PROPERTIES.has(value)) return true
    }
    match = pattern.exec(masked)
  }
  return false
}

function previousSignificantChar(text, fromIndex) {
  let i = fromIndex - 1
  while (i >= 0 && /\s/.test(text[i])) i -= 1
  return i >= 0 ? { char: text[i], index: i } : { char: '', index: -1 }
}

function nextSignificantChar(text, fromIndex) {
  let i = fromIndex
  while (i < text.length && /\s/.test(text[i])) i += 1
  return i < text.length ? { char: text[i], index: i } : { char: '', index: -1 }
}

function findMatchingOpenBrace(text, closeIndex) {
  let depth = 0
  for (let i = closeIndex; i >= 0; i -= 1) {
    if (text[i] === '}') depth += 1
    else if (text[i] === '{') {
      depth -= 1
      if (depth === 0) return i
    }
  }
  return -1
}

function findMatchingBracket(text, openIndex) {
  let depth = 0
  let quote = null
  let i = openIndex
  while (i < text.length) {
    const ch = text[i]
    if (quote) {
      if (ch === '\\' && quote !== "'" && i + 1 < text.length) {
        i += 2
        continue
      }
      if (ch === quote) quote = null
      i += 1
      continue
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch
      i += 1
      continue
    }
    if (ch === '[') depth += 1
    else if (ch === ']') {
      depth -= 1
      if (depth === 0) return i
    } else if (ch === '\n') return -1
    i += 1
  }
  return -1
}

function destructuringIsSafe(content) {
  for (const part of splitTopLevel(content, ',')) {
    const trimmed = part.trim()
    if (!trimmed) continue
    if (trimmed.startsWith('...') || trimmed.startsWith('[')) return false
    const key = trimmed
      .split(/[:=]/)[0]
      .trim()
      .replace(/^['"]|['"]$/g, '')
    if (TOOL_MUTATOR_NAMES.has(key)) return false
  }
  return true
}

/** Collect identifiers that alias a global object (`const g = globalThis`, ...). */
function findGlobalObjectAliases(masked) {
  const names = new Set(['globalThis', 'window', 'self', 'global', 'this'])
  const pattern = /\b([A-Za-z_$][\w$]*)\s*=\s*([A-Za-z_$][\w$]*)\b/g
  let changed = true
  while (changed) {
    changed = false
    pattern.lastIndex = 0
    let match = pattern.exec(masked)
    while (match) {
      if (names.has(match[2]) && !names.has(match[1])) {
        names.add(match[1])
        changed = true
      }
      match = pattern.exec(masked)
    }
  }
  return names
}

/**
 * Find direct `tools.write|edit|bash(...)` (and exact-literal bracket) calls
 * and flag any other reference to those tool functions: destructuring that
 * includes them (or a rest/computed key), aliases such as `tools.write` or
 * `const w = tools`, optional chaining, computed bracket access, global object
 * access such as `globalThis.tools` / `globalThis['tools']` / `window.tools`,
 * or bare references. Destructuring only read-only tools stays safe.
 */
function analyzeToolReferences(program, masked) {
  const calls = []
  let indirect = false
  const pattern = /\btools\b/g
  let match = pattern.exec(masked)
  const advance = () => {
    match = pattern.exec(masked)
  }
  while (match) {
    const index = match.index
    const end = index + match[0].length
    if (/[\w$]/.test(masked[index - 1] ?? '')) {
      advance()
      continue
    }
    const prev = previousSignificantChar(masked, index)
    const isSpread = masked.slice(Math.max(0, index - 3), index) === '...'
    if (prev.char === '.' && !isSpread) {
      // Any property access named tools (globalThis.tools, window.tools, g.tools) is indirect.
      indirect = true
      advance()
      continue
    }
    if (isSpread) {
      indirect = true
      advance()
      continue
    }
    if (prev.char === '=' && !'=!<>'.includes(masked[prev.index - 1] ?? '')) {
      const beforeEq = previousSignificantChar(masked, prev.index)
      if (beforeEq.char === '}') {
        const open = findMatchingOpenBrace(masked, beforeEq.index)
        if (open >= 0 && destructuringIsSafe(program.slice(open + 1, beforeEq.index))) {
          advance()
          continue
        }
      }
      indirect = true
      advance()
      continue
    }
    const next = nextSignificantChar(masked, end)
    if (!next.char || next.char === '?' || next.char === '(') {
      indirect = true
      advance()
      continue
    }
    if (next.char === '.') {
      const nameStart = next.index + 1
      const nameMatch = /^[A-Za-z_$][\w$]*/.exec(masked.slice(nameStart))
      if (!nameMatch) {
        indirect = true
        advance()
        continue
      }
      const name = nameMatch[0]
      if (TOOL_MUTATOR_NAMES.has(name)) {
        const afterName = nextSignificantChar(masked, nameStart + name.length)
        if (afterName.char === '(') calls.push({ name, index, openParenIndex: afterName.index })
        else indirect = true
      }
      advance()
      continue
    }
    if (next.char === '[') {
      const closeIndex = findMatchingBracket(program, next.index)
      if (closeIndex < 0) {
        indirect = true
        advance()
        continue
      }
      const value = parseStaticStringExpression(program.slice(next.index + 1, closeIndex))
      const afterBracket = nextSignificantChar(masked, closeIndex + 1)
      if (value !== null && !TOOL_MUTATOR_NAMES.has(value)) {
        advance()
        continue
      }
      if (value !== null && afterBracket.char === '(') {
        calls.push({ name: value, index, openParenIndex: afterBracket.index })
      } else {
        indirect = true
      }
      advance()
      continue
    }
    indirect = true
    advance()
  }
  const aliases = findGlobalObjectAliases(masked)
  const escaped = [...aliases]
    .sort((a, b) => b.length - a.length)
    .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  if (escaped.length > 0) {
    const globalPattern = new RegExp(`(^|[^\\w$])(${escaped.join('|')})(?![\\w$])`, 'g')
    let globalMatch = globalPattern.exec(masked)
    while (globalMatch) {
      const start = globalMatch.index + globalMatch[1].length
      const end = start + globalMatch[2].length
      let cursor = skipWhitespace(masked, end)
      if (masked[cursor] === '?' && masked[cursor + 1] === '.') cursor = skipWhitespace(masked, cursor + 2)
      if (masked[cursor] === '[') indirect = true
      globalMatch = globalPattern.exec(masked)
    }
  }
  return { calls, indirect }
}

function extractCallArguments(program, openIndex) {
  if (program[openIndex] !== '(') return ''
  let depth = 0
  let quote = null
  let i = openIndex
  while (i < program.length) {
    const ch = program[i]
    if (quote) {
      if (ch === '\\' && quote !== "'" && i + 1 < program.length) {
        i += 2
        continue
      }
      if (quote === '`' && ch === '$' && program[i + 1] === '{') {
        let braces = 1
        i += 2
        while (i < program.length && braces > 0) {
          if (program[i] === '{') braces += 1
          else if (program[i] === '}') braces -= 1
          i += 1
        }
        continue
      }
      if (ch === quote) quote = null
      i += 1
      continue
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch
      i += 1
      continue
    }
    if (ch === '(') depth += 1
    else if (ch === ')') {
      depth -= 1
      if (depth === 0) return program.slice(openIndex + 1, i)
    }
    i += 1
  }
  return program.slice(openIndex + 1)
}

function extractPropertyExpression(text, keys) {
  const source = String(text ?? '')
  const masked = maskCode(source)
  const wanted = new Set(keys)
  const pattern = /(?:^|[^\w$])([A-Za-z_$][\w$]*)\s*:/g
  let match = pattern.exec(masked)
  while (match) {
    if (wanted.has(match[1])) return readExpression(source, match.index + match[0].length)
    match = pattern.exec(masked)
  }
  return null
}

function extractBashCommandExpression(argsText) {
  const text = String(argsText ?? '')
  const start = skipWhitespace(text, 0)
  if (start >= text.length) return null
  if (text[start] === '{') {
    const masked = maskCode(text)
    const maskedStart = skipWhitespace(masked, 0)
    const rest = masked.slice(maskedStart)
    if (/^\{\s*command\s*(?:,|\})/.test(rest)) return 'command'
    const property = /(?:^|[^\w$])command\s*:/.exec(rest)
    if (!property) return null
    return readExpression(text, maskedStart + property.index + property[0].length)
  }
  return readExpression(text, start)
}

function withoutRelated(classified) {
  const { related: _related, ...rest } = classified
  return rest
}

/**
 * Classify a PTC `run_code` program by inspecting `tools.write`/`tools.edit`
 * path arguments and `tools.bash` command strings. Unresolved writes that
 * mention the repository are treated as source mutations.
 */
export function classifyRunCode(program, cwd = process.cwd()) {
  if (typeof program !== 'string' || !program.trim()) {
    return { related: false, mutation: 'none', reason: 'run_code program is empty or not a string' }
  }
  const workDir = path.resolve(cwd || process.cwd())
  const normalized = normalizeUnicodeEscapes(program)
  const masked = maskCode(normalized)
  const vars = extractDeclarations(normalized, masked)
  const literalSignal = textHasRepoSignal(program) || textHasRepoSignal(normalized)
  const variableSignal = [...vars.values()].some((entry) => entry.mentionsRepo)
  const cwdInsideRepo = isInside(ROOT, workDir)
  const signal = literalSignal || variableSignal || cwdInsideRepo
  const analysis = analyzeToolReferences(normalized, masked)
  if (hasReflectionOrDynamicAccess(masked) || hasDangerousBracketAccess(normalized, masked)) {
    analysis.indirect = true
  }

  let best = null
  let related = signal

  for (const call of analysis.calls) {
    const argsText = extractCallArguments(normalized, call.openParenIndex)
    if (call.name === 'bash') {
      const expression = extractBashCommandExpression(argsText)
      if (expression === null) {
        if (signal || expressionMentionsRepo(argsText, vars)) {
          related = true
          best = pickStronger(best, {
            mutation: 'source',
            reason: 'tools.bash references the repository but its command could not be parsed',
          })
        }
        continue
      }
      const command = resolveValueExpression(expression, vars)
      if (command !== null) {
        const classified = classifyBashCommand(command, { cwd: workDir })
        if (classified.related) related = true
        if (classified.related && classified.mutation !== 'none') {
          best = pickStronger(best, withoutRelated(classified))
        }
        continue
      }
      if (signal || expressionMentionsRepo(expression, vars) || expressionMentionsRepo(argsText, vars)) {
        related = true
        best = pickStronger(best, {
          mutation: 'source',
          reason:
            'tools.bash command could not be resolved but references the repository (' + compact(expression) + ')',
        })
      }
      continue
    }
    const expression = extractPropertyExpression(argsText, ['file_path', 'filePath', 'path'])
    if (expression === null) {
      if (signal || expressionMentionsRepo(argsText, vars)) {
        related = true
        best = pickStronger(best, {
          mutation: 'source',
          reason: 'tools.' + call.name + ' references the repository but its path argument could not be parsed',
        })
      }
      continue
    }
    const resolved = resolveValueExpression(expression, vars)
    if (resolved !== null) {
      const absolute = path.resolve(workDir, expandHome(resolved))
      const area = repositoryArea(absolute)
      if (area === 'scratch') {
        if (isHardlinkedScratchTarget(absolute)) {
          related = true
          best = pickStronger(best, {
            mutation: 'source',
            reason: 'tools.' + call.name + ' targets hard-linked repository tmp/ path ' + resolved,
          })
        }
        continue
      }
      if (area === 'repo') {
        related = true
        best = pickStronger(best, {
          mutation: 'source',
          reason: 'tools.' + call.name + ' targets repository path ' + resolved,
        })
      }
      continue
    }
    if (signal || expressionMentionsRepo(expression, vars)) {
      related = true
      best = pickStronger(best, {
        mutation: 'source',
        reason:
          'tools.' +
          call.name +
          ' path could not be resolved but references the repository (' +
          compact(expression) +
          ')',
      })
    }
  }

  if (analysis.indirect && related) {
    best = pickStronger(best, {
      mutation: 'source',
      reason: 'run_code references tools or globals indirectly/reflectively, so the call could not be verified',
    })
  }

  if (!best) {
    return {
      related,
      mutation: 'none',
      reason: related
        ? 'run_code program only reads the repository or touches repository tmp/'
        : 'run_code program does not touch the repository',
    }
  }
  return { related: true, ...best }
}

// ---------------------------------------------------------------------------
// Native tool classification
// ---------------------------------------------------------------------------

/** Classify a native tool call (`write`/`edit`/`bash`/`run_code`) by its input. */
export function classifyToolInput(toolName, toolInput, cwd = process.cwd()) {
  const name = String(toolName ?? '')
    .trim()
    .toLowerCase()
  const input = toolInput && typeof toolInput === 'object' ? toolInput : {}
  const workDir = cwd || process.cwd()
  if (name === 'write' || name === 'edit') {
    const rawPath = input.path ?? input.file_path ?? input.filePath ?? ''
    if (!rawPath || typeof rawPath !== 'string') {
      return { related: false, mutation: 'none', reason: `${name} call without a path field` }
    }
    const absolute = path.resolve(workDir, expandHome(rawPath))
    const area = repositoryArea(absolute)
    if (area === 'scratch') {
      if (isHardlinkedScratchTarget(absolute)) {
        return {
          related: true,
          mutation: 'source',
          reason: `${name} targets hard-linked repository tmp/ path ${rawPath}`,
        }
      }
      return { related: true, mutation: 'none', reason: `${name} inside repository tmp/ scratch` }
    }
    if (area === 'repo') {
      return { related: true, mutation: 'source', reason: `${name} targets repository path ${rawPath}` }
    }
    return { related: false, mutation: 'none', reason: `${name} is outside the repository` }
  }
  if (name === 'bash') {
    return classifyBashCommand(typeof input.command === 'string' ? input.command : '', { cwd: workDir })
  }
  if (name === 'run_code') {
    const program = typeof input.code === 'string' ? input.code : typeof input.program === 'string' ? input.program : ''
    return classifyRunCode(program, workDir)
  }
  return { related: false, mutation: 'none', reason: `tool ${name || 'unknown'} is not classified` }
}

/**
 * Decide whether a hook event comes from the session that owns the active claim.
 * `session_id` takes precedence; the `ownerCwd` fallback applies when either
 * side has no real session id. Sub-agent calls (agent_id/agent_type present)
 * are never the claiming orchestrator.
 */
function presentAgentMarker(value) {
  if (value === undefined || value === null) return false
  if (typeof value === 'string') return value.trim() !== ''
  return true
}

function claimOwnedBy(claim, { sid, cwd }) {
  if (!isClaimObject(claim)) return false
  const owner = claim.ownerSession && String(claim.ownerSession) !== 'unknown' ? String(claim.ownerSession) : ''
  if (sid && owner) return sid === owner
  if (!claim.ownerCwd || !cwd) return false
  return path.resolve(String(cwd)) === path.resolve(String(claim.ownerCwd))
}

/**
 * Find the claim owned by the calling session (session_id first, cwd fallback
 * when either side lacks a real session id). Sub-agent calls never own a claim.
 */
export function findOwnedClaim(claims, { sessionId, cwd, agentId, agentType } = {}) {
  if (!Array.isArray(claims) || claims.length === 0) return null
  if (presentAgentMarker(agentId) || presentAgentMarker(agentType)) return null
  const sid = sessionId && String(sessionId) !== 'unknown' ? String(sessionId) : ''
  for (const claim of claims) {
    if (claimOwnedBy(claim, { sid, cwd })) return claim
  }
  return null
}

export function isOwnerSession(claim, options = {}) {
  if (!isClaimObject(claim)) return false
  return findOwnedClaim([claim], options) === claim
}

/** First meaningful line of an error thrown by execFileSync or similar. */
export function errorText(error) {
  const raw = error?.stderr ? String(error.stderr) : error?.message ? String(error.message) : String(error ?? '')
  return (
    raw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find(Boolean) ?? 'unknown error'
  )
}
