#!/usr/bin/env node
/**
 * Validate commit messages for the issue-first workflow.
 *
 *   node scripts/check-issue-commits.mjs --message-file <path>
 *   node scripts/check-issue-commits.mjs --base <sha> --head <sha> [--skip-api]
 *
 * The message-file mode is used by the commit-msg git hook. The range mode is
 * used by CI: merge commits, revert commits, bot-authored commits, and empty or
 * zero base SHAs are skipped; every remaining commit must carry a
 * (Closes|Fixes|Resolves|Refs) #<n> reference, and (unless --skip-api) each
 * referenced number must be a real issue (not a pull request) created no later
 * than the commit's committer date.
 */
import { execFileSync } from 'node:child_process'
import { readFileSync, realpathSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

import { errorText, isExemptCommit, validateCommitMessage } from './issue-workflow.mjs'

export const USAGE = [
  'Usage:',
  '  node scripts/check-issue-commits.mjs --message-file <path>',
  '  node scripts/check-issue-commits.mjs --base <sha> --head <sha> [--skip-api]',
  '  node scripts/check-issue-commits.mjs --help',
  '',
  'Rules: comment lines are ignored; Merge ... and Revert "..." subjects and bot authors are exempt;',
  'every other commit needs (Closes|Fixes|Resolves|Refs) #<n>; referenced issues must exist, must not be',
  'pull requests, and must have been created before the commit committer date.',
  '',
].join('\n')

const ZERO_SHA = /^0+$/
const FIELD_FORMAT = '%H%x00%P%x00%an%x00%ae%x00%cI%x00%B'

/** Parse CLI arguments; throws on unknown or incomplete options. */
export function parseArgs(argv) {
  const options = { messageFile: null, base: null, head: null, skipApi: false, help: false }
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i]
    const takeValue = () => {
      const value = argv[i + 1]
      if (value === undefined || value.startsWith('--')) throw new Error(`Missing value for ${token}`)
      i += 1
      return value
    }
    if (token === '--help' || token === '-h') options.help = true
    else if (token === '--skip-api') options.skipApi = true
    else if (token === '--message-file') options.messageFile = takeValue()
    else if (token.startsWith('--message-file=')) options.messageFile = token.slice('--message-file='.length)
    else if (token === '--base') options.base = takeValue()
    else if (token.startsWith('--base=')) options.base = token.slice('--base='.length)
    else if (token === '--head') options.head = takeValue()
    else if (token.startsWith('--head=')) options.head = token.slice('--head='.length)
    else throw new Error(`Unknown argument: ${token}`)
  }
  return options
}

function git(args, cwd) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
}

/** Read one commit's metadata and full message. */
export function readCommit(sha, cwd = process.cwd()) {
  const output = git(['show', '-s', `--format=${FIELD_FORMAT}`, sha], cwd)
  const [hash, parents, authorName, authorEmail, committerDate, ...rest] = output.split('\0')
  const message = rest.join('\0')
  const subject =
    message
      .split(/\r?\n/)
      .find((line) => line.trim())
      ?.trim() ?? ''
  return {
    sha: hash || sha,
    parents: (parents ?? '').trim().split(/\s+/).filter(Boolean),
    authorName: authorName ?? '',
    authorEmail: authorEmail ?? '',
    committerDate: (committerDate ?? '').trim(),
    message,
    subject,
  }
}

/** Resolve `owner/repo` from GITHUB_REPOSITORY or the origin remote URL. */
export function resolveRepoSlug({ cwd = process.cwd(), env = process.env } = {}) {
  const fromEnv = String(env.GITHUB_REPOSITORY ?? '').trim()
  if (/^[^/\s]+\/[^/\s]+$/.test(fromEnv)) return fromEnv
  let remote = ''
  try {
    remote = git(['remote', 'get-url', 'origin'], cwd).trim()
  } catch {
    return ''
  }
  const match = /github\.com[:/]([^/\s]+)\/([^/\s]+?)(?:\.git)?$/.exec(remote)
  if (!match) return ''
  return `${match[1]}/${match[2]}`
}

/** Default issue lookup through `gh api` (GH_TOKEN from the environment is used by gh). */
export function ghIssueLookup({ slug, number, cwd = process.cwd(), env = process.env }) {
  try {
    const output = execFileSync('gh', ['api', `repos/${slug}/issues/${number}`], {
      cwd,
      encoding: 'utf8',
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    return { ok: true, issue: JSON.parse(output) }
  } catch (error) {
    return { ok: false, error: errorText(error) }
  }
}

/**
 * Validate every non-exempt commit in `base..head`.
 * Returns `{ ok, failures, notices, checked, exempt, commits }` where each
 * failure is `{ sha, subject, reason }`.
 */
export function validateCommitRange(options = {}) {
  const cwd = options.cwd ?? process.cwd()
  const env = options.env ?? process.env
  const skipApi = Boolean(options.skipApi)
  const base = options.base ?? ''
  const head = options.head || 'HEAD'
  const lookup = options.lookup ?? ghIssueLookup

  const failures = []
  const notices = []
  const result = { ok: true, failures, notices, checked: 0, exempt: 0, commits: [] }

  if (!base || ZERO_SHA.test(String(base))) {
    notices.push(`No usable base commit (${base || 'empty'}); skipping the issue-reference check.`)
    return result
  }

  let baseValid = true
  try {
    git(['cat-file', '-e', base + '^{commit}'], cwd)
  } catch {
    baseValid = false
  }
  if (!baseValid) {
    failures.push({
      sha: base,
      subject: '',
      reason:
        'base commit ' +
        base +
        ' is not available locally; check out the full history ' +
        '(actions/checkout with fetch-depth: 0) so the ' +
        base +
        '..' +
        head +
        ' range can be checked',
    })
    result.ok = false
    return result
  }

  let shas = []
  try {
    const output = git(['rev-list', '--reverse', base + '..' + head], cwd)
    shas = output
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
  } catch (error) {
    failures.push({
      sha: head,
      subject: '',
      reason: 'could not list commits in ' + base + '..' + head + ': ' + errorText(error),
    })
    result.ok = false
    return result
  }
  if (shas.length === 0) {
    notices.push('No commits between ' + base + ' and ' + head + '.')
    return result
  }

  const apiCache = new Map()
  let slug = ''
  const ensureSlug = () => {
    if (slug) return slug
    slug = options.slug ?? resolveRepoSlug({ cwd, env })
    return slug
  }

  for (const sha of shas) {
    let commit
    try {
      commit = readCommit(sha, cwd)
    } catch (error) {
      failures.push({ sha, subject: '', reason: `could not read commit: ${errorText(error)}` })
      continue
    }
    result.commits.push(commit)

    if (commit.parents.length > 1) {
      result.exempt += 1
      continue
    }
    if (
      isExemptCommit({
        subject: commit.subject,
        authorName: commit.authorName,
        authorEmail: commit.authorEmail,
      })
    ) {
      result.exempt += 1
      continue
    }

    result.checked += 1
    const validation = validateCommitMessage(commit.message, {
      authorName: commit.authorName,
      authorEmail: commit.authorEmail,
    })
    if (!validation.ok) {
      failures.push({ sha: commit.sha, subject: commit.subject, reason: validation.error })
      continue
    }
    if (skipApi) continue

    for (const issueNumber of validation.issues) {
      let entry = apiCache.get(issueNumber)
      if (!entry) {
        const repoSlug = ensureSlug()
        if (!repoSlug) {
          entry = {
            ok: false,
            error: 'cannot determine GitHub repository (set GITHUB_REPOSITORY or add an origin remote)',
          }
        } else {
          entry = lookup({ slug: repoSlug, number: issueNumber, cwd, env })
        }
        apiCache.set(issueNumber, entry)
      }
      if (!entry.ok) {
        failures.push({
          sha: commit.sha,
          subject: commit.subject,
          reason: `issue #${issueNumber} could not be fetched from GitHub (${entry.error ?? 'not found'})`,
        })
        continue
      }
      const issue = entry.issue ?? {}
      if (issue.pull_request) {
        failures.push({
          sha: commit.sha,
          subject: commit.subject,
          reason: `#${issueNumber} references a pull request, not an issue`,
        })
        continue
      }
      const createdAt = Date.parse(issue.created_at ?? '')
      const committedAt = Date.parse(commit.committerDate)
      if (Number.isFinite(createdAt) && Number.isFinite(committedAt) && createdAt > committedAt) {
        failures.push({
          sha: commit.sha,
          subject: commit.subject,
          reason: `issue #${issueNumber} was created after commit ${commit.sha} (issue-first rule)`,
        })
      }
    }
  }

  result.ok = failures.length === 0
  return result
}

/** Validate a commit message file (commit-msg hook mode). */
export function checkMessageFile(filePath) {
  let text
  try {
    text = readFileSync(filePath, 'utf8')
  } catch (error) {
    return {
      ok: false,
      issues: [],
      exempt: false,
      subject: '',
      error: `Cannot read commit message file ${filePath}: ${errorText(error)}`,
    }
  }
  return validateCommitMessage(text)
}

function formatFailure(failure) {
  const short = String(failure.sha || '').slice(0, 12)
  const subject = failure.subject ? ` "${failure.subject}"` : ''
  return `- ${short}${subject}: ${failure.reason}`
}

export function main(argv = process.argv.slice(2), io = {}) {
  const out = io.stdout ?? process.stdout
  const err = io.stderr ?? process.stderr
  let options
  try {
    options = parseArgs(argv)
  } catch (error) {
    err.write(`${errorText(error)}\n${USAGE}`)
    return 1
  }
  if (options.help) {
    out.write(USAGE)
    return 0
  }

  if (options.messageFile !== null) {
    const result = checkMessageFile(options.messageFile)
    if (result.ok) return 0
    err.write(`${result.error}\n`)
    if (result.subject) err.write(`Commit subject: ${result.subject}\n`)
    return 1
  }

  if (options.base !== null || options.head !== null) {
    const result = validateCommitRange(options)
    for (const notice of result.notices) out.write(`${notice}\n`)
    if (result.ok) {
      out.write(
        `Issue-reference check passed: ${result.checked} commit(s) checked, ${result.exempt} exempt` +
          `${options.skipApi ? ' (API checks skipped)' : ''}.\n`,
      )
      return 0
    }
    err.write(`Issue-reference check failed with ${result.failures.length} problem(s):\n`)
    for (const failure of result.failures) err.write(`${formatFailure(failure)}\n`)
    return 1
  }

  err.write(`Nothing to do: pass --message-file <path> or --base <sha> --head <sha>.\n${USAGE}`)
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
