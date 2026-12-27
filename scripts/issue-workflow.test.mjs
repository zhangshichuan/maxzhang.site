import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import {
  existsSync,
  linkSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'

import {
  ISSUE_REF_PATTERN,
  ROOT,
  classifyBashCommand,
  classifyRunCode,
  classifyToolInput,
  clearClaim,
  defaultState,
  detectSession,
  detectSessionId,
  findOwnedClaim,
  hasIssueRef,
  isClaimObject,
  isExemptCommit,
  isInsideRepo,
  isOwnerSession,
  isParentIssue,
  isRepoScratch,
  lintChildIssue,
  lintParentIssue,
  mentionsRepo,
  parseIssueRefs,
  parseSections,
  readState,
  sameClaimIdentity,
  stateFilePath,
  stripCommitComments,
  validateCommitMessage,
  writeState,
} from './issue-workflow.mjs'
import { checkIssue, claimIssue, issueStatus, releaseIssue, validateIssue } from './issue.mjs'
import {
  evaluateHookEvent,
  evaluatePostToolUse,
  evaluatePreToolUse,
  evaluateSessionStart,
  evaluateStop,
  evaluateSubagentStart,
  evaluateUserPromptSubmit,
} from './issue-guard.mjs'
import { checkMessageFile, resolveRepoSlug, validateCommitRange } from './check-issue-commits.mjs'

const ISSUE_CLI = path.join(ROOT, 'scripts', 'issue.mjs')
const GUARD_CLI = path.join(ROOT, 'scripts', 'issue-guard.mjs')
const CHECK_CLI = path.join(ROOT, 'scripts', 'check-issue-commits.mjs')

const CHILD_BODY = `## Context

Part of #58. Needed for the workflow tooling.

## Scope

- In:
  - add the helper
- Out:
  - unrelated refactors
- Write set:
  - scripts/a.mjs

## Acceptance criteria

- [ ] helper exists and is tested

## Verification

- [ ] \`node --test scripts/a.test.mjs\`
`

const PARENT_BODY = `## Original request

> 我需要你去帮我干一件事情，把个人网站的工作流做成一套只要涉及修改就必须执行的流程，并且能够强制执行，不跳过不忽略。

## Goal

Deliver the enforced workflow.

## Non-goals

- No site behavior changes.

## Acceptance criteria

- [ ] workflow enforced end to end

## Child issues

- [ ] #60 child one
- [ ] #61 child two
`

function withEnv(vars, fn) {
  const previous = new Map()
  for (const [key, value] of Object.entries(vars)) {
    previous.set(key, Object.prototype.hasOwnProperty.call(process.env, key) ? process.env[key] : undefined)
    if (value === undefined) delete process.env[key]
    else process.env[key] = value
  }
  try {
    return fn()
  } finally {
    for (const [key, value] of previous.entries()) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  }
}

function makeClaim(overrides = {}) {
  return {
    issue: 60,
    parent: 58,
    title: 'child issue',
    mode: 'solo',
    ownerSession: 'mvs_owner',
    ownerCwd: '/tmp/owner-workspace',
    claimedAt: '2026-01-01T00:00:00.000Z',
    children: [],
    ...overrides,
  }
}

function writer() {
  return {
    text: '',
    write(chunk) {
      this.text += String(chunk)
      return true
    },
  }
}

function tempDir(prefix) {
  return mkdtempSync(path.join(tmpdir(), prefix))
}

function git(cwd, args) {
  return execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
}

function initTempRepo() {
  const dir = tempDir('issue-workflow-git-')
  git(dir, ['init', '-q', '-b', 'main'])
  git(dir, ['config', 'user.email', 'test@example.com'])
  git(dir, ['config', 'user.name', 'Test User'])
  git(dir, ['config', 'commit.gpgsign', 'false'])
  writeFileSync(path.join(dir, 'README.md'), 'base\n')
  git(dir, ['add', 'README.md'])
  git(dir, ['commit', '-q', '-m', 'chore: initial commit'])
  return dir
}

let commitCounter = 0

function commit(dir, message, { name, email } = {}) {
  commitCounter += 1
  writeFileSync(path.join(dir, 'file.txt'), `${commitCounter}\n`)
  git(dir, ['add', 'file.txt'])
  const args = []
  if (name) args.push('-c', `user.name=${name}`)
  if (email) args.push('-c', `user.email=${email}`)
  args.push('commit', '-q', '-m', message)
  git(dir, args)
  return git(dir, ['rev-parse', 'HEAD'])
}

// ---------------------------------------------------------------------------
// Issue body parsing and lint
// ---------------------------------------------------------------------------

test('parseSections accepts ## and ### headings, case-insensitively, and strips trailing hashes', () => {
  const sections = parseSections(
    ['intro', '## Context', 'hello', '### Scope', 'In: a', 'out: b', '## ACCEPTANCE CRITERIA ##', '- [ ] x', ''].join(
      '\n',
    ),
  )
  assert.equal(sections.get('context'), 'hello')
  assert.equal(sections.get('scope'), 'In: a\nout: b')
  assert.equal(sections.get('acceptance criteria'), '- [ ] x')
  assert.equal(sections.size, 3)
})

test('lintChildIssue accepts a complete child body', () => {
  assert.deepEqual(lintChildIssue(CHILD_BODY), [])
  assert.deepEqual(lintChildIssue({ body: CHILD_BODY }), [])
  assert.deepEqual(
    lintChildIssue(CHILD_BODY.replace('## Context', '### context').replace('## Verification', '### verification')),
    [],
  )
})

test('lintChildIssue reports every missing child requirement', () => {
  const missingContext = CHILD_BODY.replace('## Context\n\nPart of #58. Needed for the workflow tooling.\n', '')
  const problemsContext = lintChildIssue(missingContext)
  assert.ok(problemsContext.some((problem) => problem.includes('Context')))

  const missingOut = CHILD_BODY.replace('- Out:\n  - unrelated refactors\n', '')
  const problemsOut = lintChildIssue(missingOut)
  assert.ok(problemsOut.some((problem) => problem.includes('"Out:"')))

  const missingWriteSet = CHILD_BODY.replace('- Write set:\n  - scripts/a.mjs\n', '')
  const problemsWriteSet = lintChildIssue(missingWriteSet)
  assert.ok(problemsWriteSet.some((problem) => problem.includes('"Write set:"')))

  const missingScope = CHILD_BODY.replace(/## Scope[\s\S]*?## Acceptance criteria/, '## Acceptance criteria')
  const problemsScope = lintChildIssue(missingScope)
  assert.ok(problemsScope.some((problem) => problem.includes('## Scope')))

  const missingCheckbox = CHILD_BODY.replace('- [ ] helper exists and is tested', '- helper exists and is tested')
  const problemsAcceptance = lintChildIssue(missingCheckbox)
  assert.ok(problemsAcceptance.some((problem) => problem.includes('Acceptance criteria')))

  const missingVerification = CHILD_BODY.replace('## Verification\n\n- [ ] `node --test scripts/a.test.mjs`\n', '')
  const problemsVerification = lintChildIssue(missingVerification)
  assert.ok(problemsVerification.some((problem) => problem.includes('Verification')))

  const emptyVerification = CHILD_BODY.replace('- [ ] `node --test scripts/a.test.mjs`', 'run the tests')
  const problemsNoCheckbox = lintChildIssue(emptyVerification)
  assert.ok(problemsNoCheckbox.some((problem) => problem.includes('Verification')))
})

test('lintParentIssue accepts a complete parent body and reports each missing requirement', () => {
  assert.deepEqual(lintParentIssue(PARENT_BODY), [])

  const shortRequestFixed = PARENT_BODY.replace(
    /## Original request[\s\S]*?## Goal/,
    '## Original request\n\n> too short\n\n## Goal',
  )
  assert.ok(lintParentIssue(shortRequestFixed).some((problem) => problem.includes('40 characters')))

  const missingRequest = PARENT_BODY.replace(/## Original request[\s\S]*?## Goal/, '## Goal')
  assert.ok(lintParentIssue(missingRequest).some((problem) => problem.includes('Original request')))

  const missingGoal = PARENT_BODY.replace('## Goal\n\nDeliver the enforced workflow.\n', '')
  assert.ok(lintParentIssue(missingGoal).some((problem) => problem.includes('Goal')))

  const missingNonGoals = PARENT_BODY.replace('## Non-goals\n\n- No site behavior changes.\n', '')
  assert.ok(lintParentIssue(missingNonGoals).some((problem) => problem.includes('Non-goals')))

  const missingAcceptance = PARENT_BODY.replace('## Acceptance criteria\n\n- [ ] workflow enforced end to end\n', '')
  assert.ok(lintParentIssue(missingAcceptance).some((problem) => problem.includes('Acceptance criteria')))

  const noChildRefs = PARENT_BODY.replace('- [ ] #60 child one\n- [ ] #61 child two', '- child one\n- child two')
  assert.ok(lintParentIssue(noChildRefs).some((problem) => problem.includes('Child issues')))
})

test('isParentIssue checks linked sub-issues and the tracking label', () => {
  assert.equal(isParentIssue({ subIssues: { totalCount: 2, nodes: [] } }), true)
  assert.equal(isParentIssue({ labels: [{ name: 'tracking' }] }), true)
  assert.equal(isParentIssue({ labels: ['tracking'] }), true)
  assert.equal(isParentIssue({ labels: [{ name: 'enhancement' }], subIssues: { totalCount: 0, nodes: [] } }), false)
  assert.equal(isParentIssue(null), false)
})

// ---------------------------------------------------------------------------
// Issue references and commit messages
// ---------------------------------------------------------------------------

test('parseIssueRefs finds Closes/Fixes/Resolves/Refs references case-insensitively and uniquely', () => {
  assert.equal(ISSUE_REF_PATTERN instanceof RegExp, true)
  assert.deepEqual(parseIssueRefs('Closes #12, fixes #13; Refs: #12, RESOLVES #14, close #15'), [12, 13, 14, 15])
  assert.deepEqual(parseIssueRefs('Fixed #3 and resolved: #4 and ref #3'), [3, 4])
  assert.deepEqual(parseIssueRefs('Closes: #5, refs: #6'), [5, 6])
  assert.deepEqual(parseIssueRefs('Closes#5 and Closes:#6 and Refs#7'), [])
  assert.deepEqual(parseIssueRefs('no references here'), [])
  assert.equal(hasIssueRef('feat: something\n\nCloses #60'), true)
  assert.equal(hasIssueRef('feat: something\n\nCloses#60'), false)
  assert.equal(hasIssueRef('feat: something'), false)
})

test('validateCommitMessage requires an issue reference unless the commit is exempt', () => {
  const missing = validateCommitMessage('feat: add thing\n\nBody without a reference.')
  assert.equal(missing.ok, false)
  assert.match(missing.error, /Closes #/)
  assert.deepEqual(missing.issues, [])

  const closes = validateCommitMessage('feat(scripts): add thing\n\nCloses #12')
  assert.equal(closes.ok, true)
  assert.deepEqual(closes.issues, [12])

  const refs = validateCommitMessage('feat: thing\n\nRefs #7')
  assert.equal(refs.ok, true)
  assert.deepEqual(refs.issues, [7])

  const colon = validateCommitMessage('feat: thing\n\nCloses: #8')
  assert.equal(colon.ok, true)
  assert.deepEqual(colon.issues, [8])

  const noSpace = validateCommitMessage('feat: thing\n\nCloses#9')
  assert.equal(noSpace.ok, false)
  assert.deepEqual(noSpace.issues, [])

  assert.equal(validateCommitMessage('Merge branch "main"').ok, true)
  assert.equal(validateCommitMessage('Merge pull request #3 from x/y').ok, true)
  assert.equal(validateCommitMessage('Revert "feat: add thing"\n\nThis reverts commit abc.').ok, true)

  const commentsOnly = validateCommitMessage('feat: thing\n# Closes #99\n')
  assert.equal(commentsOnly.ok, false)
  assert.deepEqual(commentsOnly.issues, [])
  assert.equal(stripCommitComments('a\n# b\nc'), 'a\nc')

  assert.equal(validateCommitMessage('chore(deps): bump', { authorName: 'dependabot[bot]' }).ok, true)
  assert.equal(
    validateCommitMessage('chore: bot work', { authorEmail: 'renovate[bot]@users.noreply.github.com' }).ok,
    true,
  )
})

test('isExemptCommit recognises merges, reverts, and bot authors', () => {
  assert.equal(isExemptCommit({ subject: 'Merge branch main' }), true)
  assert.equal(isExemptCommit({ subject: 'Revert "feat: x"' }), true)
  assert.equal(isExemptCommit({ subject: 'feat: x', authorName: 'dependabot[bot]' }), true)
  assert.equal(isExemptCommit({ subject: 'feat: x', authorName: 'GitHub', authorEmail: 'noreply@github.com' }), false)
  assert.equal(isExemptCommit({ subject: 'feat: x', authorName: 'Dependabot' }), true)
})

test('validateCommitRange fails unmarked commits and passes marked ones (temporary git repo)', () => {
  const dir = initTempRepo()
  try {
    const base = git(dir, ['rev-parse', 'HEAD'])
    const bad = commit(dir, 'feat: no reference')
    const failed = validateCommitRange({ base, head: bad, skipApi: true, cwd: dir })
    assert.equal(failed.ok, false)
    assert.equal(failed.checked, 1)
    assert.equal(failed.failures.length, 1)
    assert.equal(failed.failures[0].sha, bad)
    assert.equal(failed.failures[0].subject, 'feat: no reference')
    assert.match(failed.failures[0].reason, /Closes #/)

    const good = commit(dir, 'feat: with reference\n\nCloses #1')
    const passed = validateCommitRange({ base: bad, head: good, skipApi: true, cwd: dir })
    assert.equal(passed.ok, true)
    assert.equal(passed.failures.length, 0)
    assert.equal(passed.checked, 1)

    const cliFail = spawnSync(process.execPath, [CHECK_CLI, '--base', base, '--head', bad, '--skip-api'], {
      cwd: dir,
      encoding: 'utf8',
    })
    assert.equal(cliFail.status, 1)
    assert.match(cliFail.stderr, /Closes #/)
    assert.match(cliFail.stderr, new RegExp(bad.slice(0, 12)))

    const cliPass = spawnSync(process.execPath, [CHECK_CLI, '--base', bad, '--head', good, '--skip-api'], {
      cwd: dir,
      encoding: 'utf8',
    })
    assert.equal(cliPass.status, 0, cliPass.stderr)
    assert.match(cliPass.stdout, /passed: 1 commit\(s\) checked, 0 exempt/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('validateCommitRange skips bot authors, revert subjects, and merge commits', () => {
  const dir = initTempRepo()
  try {
    const base = git(dir, ['rev-parse', 'HEAD'])
    const bot = commit(dir, 'chore(deps): bump dependency', {
      name: 'dependabot[bot]',
      email: '49699333+dependabot[bot]@users.noreply.github.com',
    })
    const botResult = validateCommitRange({ base, head: bot, skipApi: true, cwd: dir })
    assert.equal(botResult.ok, true)
    assert.equal(botResult.checked, 0)
    assert.equal(botResult.exempt, 1)

    const revert = commit(dir, 'Revert "feat: something"\n\nThis reverts commit abc.')
    const revertResult = validateCommitRange({ base: bot, head: revert, skipApi: true, cwd: dir })
    assert.equal(revertResult.ok, true)
    assert.equal(revertResult.exempt, 1)

    git(dir, ['checkout', '-q', '-b', 'feature'])
    const feature = commit(dir, 'feat: feature work\n\nRefs #7')
    git(dir, ['checkout', '-q', 'main'])
    writeFileSync(path.join(dir, 'main-only.txt'), 'main\n')
    git(dir, ['add', 'main-only.txt'])
    git(dir, ['commit', '-q', '-m', 'docs: main only\n\nCloses #1'])
    const mainCommit = git(dir, ['rev-parse', 'HEAD'])
    // A merge commit whose subject is not exempt by text: it must be skipped by its second parent.
    git(dir, ['merge', '-q', '--no-ff', 'feature', '-m', 'integration: combine feature'])
    const mergeSha = git(dir, ['rev-parse', 'HEAD'])
    assert.notEqual(feature, mainCommit)
    const merged = validateCommitRange({ base: mainCommit, head: mergeSha, skipApi: true, cwd: dir })
    assert.equal(merged.ok, true, JSON.stringify(merged.failures))
    assert.equal(merged.checked, 1)
    assert.equal(merged.exempt, 1)
    assert.equal(merged.commits.length, 2)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('validateCommitRange skips zero/empty bases and fails for an unknown non-zero base', () => {
  const dir = initTempRepo()
  try {
    const bad = commit(dir, 'feat: no reference')
    for (const zero of ['', null, '0'.repeat(40)]) {
      const result = validateCommitRange({ base: zero ?? '', head: bad, cwd: dir })
      assert.equal(result.ok, true)
      assert.equal(result.failures.length, 0)
      assert.equal(result.notices.length, 1)
      assert.equal(result.checked, 0)
    }

    const unknownBase = 'deadbeef'.repeat(5)
    const missingBase = validateCommitRange({ base: unknownBase, head: bad, skipApi: true, cwd: dir })
    assert.equal(missingBase.ok, false)
    assert.equal(missingBase.checked, 0)
    assert.equal(missingBase.failures.length, 1)
    assert.equal(missingBase.failures[0].sha, unknownBase)
    assert.match(missingBase.failures[0].reason, /fetch-depth: 0/)
    assert.match(missingBase.failures[0].reason, /full history/)
    assert.equal(
      missingBase.notices.some((notice) => /checking only/.test(notice)),
      false,
    )

    const cliMissingBase = spawnSync(
      process.execPath,
      [CHECK_CLI, '--base', unknownBase, '--head', bad, '--skip-api'],
      { cwd: dir, encoding: 'utf8' },
    )
    assert.equal(cliMissingBase.status, 1)
    assert.match(cliMissingBase.stderr, /fetch-depth: 0/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('validateCommitRange API checks enforce existence, non-PR, and issue-first order', () => {
  const dir = initTempRepo()
  try {
    const base = git(dir, ['rev-parse', 'HEAD'])
    const sha = commit(dir, 'feat: reference issue\n\nCloses #5')

    const seen = []
    const before = validateCommitRange({
      base,
      head: sha,
      cwd: dir,
      slug: 'owner/repo',
      lookup: ({ slug, number }) => {
        seen.push(`${slug}#${number}`)
        return { ok: true, issue: { number, created_at: '2020-01-01T00:00:00Z' } }
      },
    })
    assert.equal(before.ok, true)
    assert.deepEqual(seen, ['owner/repo#5'])

    const createdAfter = validateCommitRange({
      base,
      head: sha,
      cwd: dir,
      slug: 'owner/repo',
      lookup: () => ({
        ok: true,
        issue: { number: 5, created_at: new Date(Date.now() + 86_400_000).toISOString() },
      }),
    })
    assert.equal(createdAfter.ok, false)
    assert.match(createdAfter.failures[0].reason, /issue #5 was created after commit .* \(issue-first rule\)/)

    const pullRequest = validateCommitRange({
      base,
      head: sha,
      cwd: dir,
      slug: 'owner/repo',
      lookup: () => ({
        ok: true,
        issue: { number: 5, pull_request: { url: 'https://example.test/pr/5' }, created_at: '2020-01-01T00:00:00Z' },
      }),
    })
    assert.equal(pullRequest.ok, false)
    assert.match(pullRequest.failures[0].reason, /references a pull request, not an issue/)

    const missing = validateCommitRange({
      base,
      head: sha,
      cwd: dir,
      slug: 'owner/repo',
      lookup: () => ({ ok: false, error: 'HTTP 404' }),
    })
    assert.equal(missing.ok, false)
    assert.match(missing.failures[0].reason, /issue #5 could not be fetched from GitHub \(HTTP 404\)/)

    let calls = 0
    const sha2 = commit(dir, 'fix: follow up\n\nRefs #5')
    const cached = validateCommitRange({
      base,
      head: sha2,
      cwd: dir,
      slug: 'owner/repo',
      lookup: () => {
        calls += 1
        return { ok: true, issue: { created_at: '2020-01-01T00:00:00Z' } }
      },
    })
    assert.equal(cached.ok, true)
    assert.equal(cached.checked, 2)
    assert.equal(calls, 1)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('resolveRepoSlug reads GITHUB_REPOSITORY or the origin remote URL', () => {
  const dir = initTempRepo()
  try {
    git(dir, ['remote', 'add', 'origin', 'git@github.com:example/site.git'])
    assert.equal(resolveRepoSlug({ cwd: dir, env: {} }), 'example/site')
    git(dir, ['remote', 'set-url', 'origin', 'https://github.com/example/site2.git'])
    assert.equal(resolveRepoSlug({ cwd: dir, env: {} }), 'example/site2')
    assert.equal(resolveRepoSlug({ cwd: dir, env: { GITHUB_REPOSITORY: 'envowner/envrepo' } }), 'envowner/envrepo')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('--message-file validates messages through the CLI and via checkMessageFile', () => {
  const dir = tempDir('issue-workflow-msg-')
  try {
    const file = path.join(dir, 'COMMIT_EDITMSG')
    writeFileSync(file, 'feat: no ref\n# Please enter the commit message for your changes\n')
    const bad = spawnSync(process.execPath, [CHECK_CLI, '--message-file', file], { encoding: 'utf8' })
    assert.equal(bad.status, 1)
    assert.match(bad.stderr, /Closes #/)
    assert.equal(checkMessageFile(file).ok, false)

    writeFileSync(file, 'feat: with ref\n\nCloses #12\n')
    const good = spawnSync(process.execPath, [CHECK_CLI, '--message-file', file], { encoding: 'utf8' })
    assert.equal(good.status, 0, good.stderr)
    assert.equal(checkMessageFile(file).ok, true)
    assert.deepEqual(checkMessageFile(file).issues, [12])

    writeFileSync(file, 'Merge branch "main"\n')
    assert.equal(spawnSync(process.execPath, [CHECK_CLI, '--message-file', file], { encoding: 'utf8' }).status, 0)

    writeFileSync(file, 'Revert "feat: with ref"\n')
    assert.equal(spawnSync(process.execPath, [CHECK_CLI, '--message-file', file], { encoding: 'utf8' }).status, 0)

    const help = spawnSync(process.execPath, [CHECK_CLI, '--help'], { encoding: 'utf8' })
    assert.equal(help.status, 0)
    assert.match(help.stdout, /Usage:/)
    assert.equal(checkMessageFile(path.join(dir, 'missing')).ok, false)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

// ---------------------------------------------------------------------------
// Path helpers and bash classification
// ---------------------------------------------------------------------------

test('path helpers recognise repository paths, tmp scratch, and home expansion', () => {
  assert.equal(mentionsRepo(`${ROOT}/README.md`), true)
  assert.equal(mentionsRepo('~/github/maxzhang.site/x'), true)
  assert.equal(mentionsRepo('$HOME/github/maxzhang.site/x'), true)
  assert.equal(mentionsRepo('${HOME}/github/maxzhang.site/x'), true)
  assert.equal(mentionsRepo('https://maxzhang.site/docs'), false)
  assert.equal(isInsideRepo(`${ROOT}/apps/web/x.ts`), true)
  assert.equal(isInsideRepo(`${ROOT}/tmp/x.md`), true)
  assert.equal(isInsideRepo('/Users/max/other/x.ts'), false)
  assert.equal(isRepoScratch(`${ROOT}/tmp/x.md`), true)
  assert.equal(isRepoScratch(`${ROOT}/tmpfoo/x.md`), false)
  assert.equal(isRepoScratch(`${ROOT}/tmp/../README.md`), false)
  assert.equal(isRepoScratch(path.join(ROOT, 'tmp', 'x.md')), true)
  assert.equal(isRepoScratch('docs/x.md', ROOT), false)
  assert.equal(isInsideRepo('docs/x.md', ROOT), true)
  assert.equal(isInsideRepo('docs/x.md', '/tmp'), false)
})

test('classifyBashCommand separates read-only, verify, integration, and source commands', () => {
  const repo = ROOT
  assert.deepEqual(pick(classifyBashCommand('ls /tmp', { cwd: '/tmp' })), { related: false, mutation: 'none' })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && git log --oneline -5`)), {
    related: true,
    mutation: 'none',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && ls && git status && git diff`)), {
    related: true,
    mutation: 'none',
  })
  assert.deepEqual(pick(classifyBashCommand(`cat ${repo}/README.md > /dev/null`)), {
    related: true,
    mutation: 'none',
  })
  assert.deepEqual(pick(classifyBashCommand(`git -C ${repo} commit -m "Closes #1"`)), {
    related: true,
    mutation: 'integration',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && git push origin main`)), {
    related: true,
    mutation: 'integration',
  })
  assert.deepEqual(pick(classifyBashCommand(`rm -rf ${repo}/apps/web`)), { related: true, mutation: 'source' })
  assert.deepEqual(pick(classifyBashCommand(`mkdir -p ${repo}/tmp/x`)), { related: true, mutation: 'none' })
  assert.deepEqual(pick(classifyBashCommand(`rm -rf ${repo}/tmp/x`)), { related: true, mutation: 'none' })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && rm README.md`)), { related: true, mutation: 'source' })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && node scripts/issue.mjs claim 1`)), {
    related: true,
    mutation: 'integration',
  })
  assert.equal(classifyBashCommand(`cd ${repo} && node scripts/issue.mjs claim 1`).allowPreClaim, true)
  assert.equal(classifyBashCommand(`node ${repo}/scripts/issue.mjs status`).allowPreClaim, true)
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && pnpm test`)), { related: true, mutation: 'verify' })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && pnpm lint`)), { related: true, mutation: 'verify' })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && pnpm --filter web lint:tsc`)), {
    related: true,
    mutation: 'verify',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && pnpm install`)), { related: true, mutation: 'source' })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && node --test scripts/issue-workflow.test.mjs`)), {
    related: true,
    mutation: 'verify',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && node scripts/check-ai-style.mjs`)), {
    related: true,
    mutation: 'verify',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && node scripts/generate-mdx.mjs`)), {
    related: true,
    mutation: 'verify',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo}/apps/services/chat && go test ./...`)), {
    related: true,
    mutation: 'verify',
  })
  assert.deepEqual(pick(classifyBashCommand(`bash -n ${repo}/scripts/issue.mjs`)), {
    related: true,
    mutation: 'verify',
  })
  assert.deepEqual(pick(classifyBashCommand(`echo hi > ${repo}/README.md`)), { related: true, mutation: 'source' })
  assert.deepEqual(pick(classifyBashCommand(`sed -i '' 's/a/b/' ${repo}/README.md`)), {
    related: true,
    mutation: 'source',
  })
  assert.deepEqual(pick(classifyBashCommand(`sed -n '1,5p' ${repo}/README.md`)), {
    related: true,
    mutation: 'none',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && gh issue view 60`)), {
    related: true,
    mutation: 'integration',
  })
  assert.equal(classifyBashCommand(`cd ${repo} && gh issue view 60`).allowPreClaim, true)
  assert.equal(classifyBashCommand(`cd ${repo} && gh api repos/a/b/issues/1`).allowPreClaim, true)
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && gh api repos/a/b/issues/1 -X POST`)), {
    related: true,
    mutation: 'source',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && gh api repos/a/b/issues/1 -f title=x`)), {
    related: true,
    mutation: 'source',
  })
  assert.deepEqual(
    pick(classifyBashCommand(`gh issue comment 60 --body "$(cat <<'EOF'\nsee ${repo}/docs/issue-workflow.md\nEOF\n)"`)),
    { related: true, mutation: 'integration' },
  )
  assert.deepEqual(pick(classifyBashCommand(`cat > ${repo}/tmp/note.md <<'EOF'\nsee ${repo}/docs/x\nEOF`)), {
    related: true,
    mutation: 'none',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && node scripts/issue-guard.mjs < /tmp/hook.json`)), {
    related: true,
    mutation: 'verify',
  })
  assert.deepEqual(pick(classifyBashCommand(`git -C ${repo} branch --show-current`)), {
    related: true,
    mutation: 'none',
  })
  assert.deepEqual(pick(classifyBashCommand(`git -C ${repo} branch -D old`)), { related: true, mutation: 'source' })
  assert.deepEqual(pick(classifyBashCommand(`git -C ${repo} tag v1`)), { related: true, mutation: 'source' })
  assert.deepEqual(pick(classifyBashCommand(`git -C ${repo} tag -l`)), { related: true, mutation: 'none' })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && python3 tool.py`)), { related: true, mutation: 'source' })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && echo $(rm -rf README.md)`)), {
    related: true,
    mutation: 'source',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && mkdir -p tmp/issue-workflow`)), {
    related: true,
    mutation: 'none',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo}/tmp && rm -rf issue-workflow/x && echo hi > note.md`)), {
    related: true,
    mutation: 'none',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo}/tmp && rm -rf ../apps/web`)), {
    related: true,
    mutation: 'source',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && mkdir -p apps/web/new-dir`)), {
    related: true,
    mutation: 'source',
  })
  // Executing a script or command never becomes free because its path or cwd is under repo/tmp.
  assert.deepEqual(pick(classifyBashCommand(`node ${repo}/tmp/update.mjs`)), { related: true, mutation: 'source' })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo}/tmp && node update.mjs`)), {
    related: true,
    mutation: 'source',
  })
  assert.deepEqual(pick(classifyBashCommand(`sh ${repo}/tmp/x.sh`)), { related: true, mutation: 'source' })
  assert.deepEqual(pick(classifyBashCommand(`bash ${repo}/tmp/x.sh`)), { related: true, mutation: 'source' })
  assert.deepEqual(pick(classifyBashCommand(`python3 ${repo}/tmp/x.py`)), { related: true, mutation: 'source' })
  assert.deepEqual(pick(classifyBashCommand(`source ${repo}/tmp/x.sh`)), { related: true, mutation: 'source' })
  assert.deepEqual(pick(classifyBashCommand(`. ${repo}/tmp/x.sh`)), { related: true, mutation: 'source' })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo}/tmp && ./run.sh`)), { related: true, mutation: 'source' })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo}/tmp && git commit -m x`)), {
    related: true,
    mutation: 'integration',
  })
  assert.equal(classifyBashCommand(`cd ${repo}/tmp && git commit -m x`).allowPreClaim, undefined)

  // Scratch freedom still applies to file mutations whose targets resolve under repo/tmp.
  assert.deepEqual(pick(classifyBashCommand(`echo hi > ${repo}/tmp/a.txt`)), { related: true, mutation: 'none' })
  assert.deepEqual(pick(classifyBashCommand(`touch ${repo}/tmp/a.txt`)), { related: true, mutation: 'none' })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo}/tmp && mkdir -p x && touch y && cp y z && mv z w && rm w`)), {
    related: true,
    mutation: 'none',
  })
  assert.deepEqual(pick(classifyBashCommand(`cp ${repo}/README.md ${repo}/tmp/copy.md`)), {
    related: true,
    mutation: 'none',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo}/tmp && echo $(rm -rf x)`)), {
    related: true,
    mutation: 'none',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo}/tmp && rm -rf ../apps/web`)), {
    related: true,
    mutation: 'source',
  })

  // cwd inside the repository makes relative commands repository-related.
  assert.deepEqual(pick(classifyBashCommand('rm README.md', { cwd: '/tmp' })), { related: false, mutation: 'none' })
  assert.deepEqual(pick(classifyBashCommand('rm README.md', { cwd: repo })), { related: true, mutation: 'source' })
  assert.deepEqual(pick(classifyBashCommand('git commit -m x', { cwd: repo })), {
    related: true,
    mutation: 'integration',
  })
  assert.deepEqual(pick(classifyBashCommand('pnpm lint', { cwd: repo })), { related: true, mutation: 'verify' })
  assert.deepEqual(pick(classifyBashCommand('mkdir -p tmp/x', { cwd: repo })), { related: true, mutation: 'none' })
  assert.deepEqual(pick(classifyBashCommand('rm tmp/x', { cwd: repo })), { related: true, mutation: 'none' })

  // gh pr writes stay integration and are allowed before a claim.
  for (const action of ['create', 'edit', 'merge', 'comment', 'view', 'list', 'diff', 'checks']) {
    const pr = classifyBashCommand(`cd ${repo} && gh pr ${action} 60`)
    assert.deepEqual(pick(pr), { related: true, mutation: 'integration' })
    assert.equal(pr.allowPreClaim, true)
  }
})

// ---------------------------------------------------------------------------
// run_code classification and native tool inputs
// ---------------------------------------------------------------------------

test('classifyRunCode treats read-only programs as none and repository writes as source', () => {
  const readProgram = `const README = '${ROOT}/README.md'
const result = await tools.read({ path: README })
return result.output`
  assert.deepEqual(pick(classifyRunCode(readProgram, '/tmp')), { related: true, mutation: 'none' })

  const concatWrite = `const R = '${ROOT}'
await tools.write({ path: R + '/docs/x.md', content: '' })`
  assert.deepEqual(pick(classifyRunCode(concatWrite, '/tmp')), { related: true, mutation: 'source' })

  const templateWrite = `const R = '${ROOT}'
await tools.write({ path: \`${'${R}'}/apps/web/x.ts\`, content: 'x' })`
  assert.deepEqual(pick(classifyRunCode(templateWrite, '/tmp')), { related: true, mutation: 'source' })

  const literalWrite = `await tools.write({ file_path: '${ROOT}/README.md', content: 'x' })`
  assert.deepEqual(pick(classifyRunCode(literalWrite, '/tmp')), { related: true, mutation: 'source' })

  const editSource = `await tools.edit({ path: '${ROOT}/scripts/issue-workflow.mjs', old_string: 'a', new_string: 'b' })`
  assert.deepEqual(pick(classifyRunCode(editSource, '/tmp')), { related: true, mutation: 'source' })

  const bracketWrite = `await tools["write"]({ path: '${ROOT}/docs/x.md', content: '' })`
  assert.deepEqual(pick(classifyRunCode(bracketWrite, '/tmp')), { related: true, mutation: 'source' })

  const tmpWrite = `const R = '${ROOT}'
await tools.write({ path: R + '/tmp/x.md', content: '' })`
  assert.deepEqual(pick(classifyRunCode(tmpWrite, '/tmp')), { related: true, mutation: 'none' })

  const tmpTemplate = `const R = '${ROOT}'
await tools.write({ path: \`${'${R}'}/tmp/issue-workflow/note.md\`, content: '' })`
  assert.deepEqual(pick(classifyRunCode(tmpTemplate, '/tmp')), { related: true, mutation: 'none' })

  const unrelatedWrite = `await tools.write({ path: '/tmp/scratch/note.md', content: '' })`
  assert.deepEqual(pick(classifyRunCode(unrelatedWrite, '/tmp')), { related: false, mutation: 'none' })

  assert.deepEqual(pick(classifyRunCode(null, '/tmp')), { related: false, mutation: 'none' })

  const unresolved = `const R = '${ROOT}'
await tools.write({ path: helper(R), content: '' })`
  assert.deepEqual(pick(classifyRunCode(unresolved, '/tmp')), { related: true, mutation: 'source' })

  const pathJoin = `const R = '${ROOT}'
const P = path.join(R, 'docs', 'y.md')
await tools.write({ path: P, content: '' })`
  assert.deepEqual(pick(classifyRunCode(pathJoin, '/tmp')), { related: true, mutation: 'source' })

  const pathJoinTmp = `const R = '${ROOT}'
const P = path.join(R, 'tmp', 'y.md')
await tools.write({ path: P, content: '' })`
  assert.deepEqual(pick(classifyRunCode(pathJoinTmp, '/tmp')), { related: true, mutation: 'none' })
  // Non-literal repository paths are resolved before deciding relatedness.
  const rootParts = ROOT.split('/').filter(Boolean)
  const arrayParts = rootParts.map((part) => `'${part}'`).join(', ')
  const joinParts = rootParts.map((part, index) => (index === 0 ? `'/${part}'` : `'${part}'`)).join(', ')
  const parentDir = path.dirname(ROOT)
  const baseName = path.basename(ROOT)
  const joinLiteral = `await tools.write({ path: path.join(${joinParts}, 'README.md'), content: '' })`
  assert.deepEqual(pick(classifyRunCode(joinLiteral, '/tmp')), { related: true, mutation: 'source' })
  const resolveLiteral = `await tools.write({ path: path.resolve(${joinParts}, 'README.md'), content: '' })`
  assert.deepEqual(pick(classifyRunCode(resolveLiteral, '/tmp')), { related: true, mutation: 'source' })
  const concatLiteral = `await tools.write({ path: '${parentDir}/' + '${baseName}/README.md', content: '' })`
  assert.deepEqual(pick(classifyRunCode(concatLiteral, '/tmp')), { related: true, mutation: 'source' })
  const arrayJoin = `await tools.write({ path: ['', ${arrayParts}, 'README.md'].join('/'), content: '' })`
  assert.deepEqual(pick(classifyRunCode(arrayJoin, '/tmp')), { related: true, mutation: 'source' })
  const fragmentSignal = `const base = 'maxzhang.site'
await tools.write({ path: helper(base), content: '' })`
  assert.deepEqual(pick(classifyRunCode(fragmentSignal, '/tmp')), { related: true, mutation: 'source' })
  const noSignalUnresolved = `await tools.write({ path: helper(), content: '' })`
  assert.deepEqual(pick(classifyRunCode(noSignalUnresolved, '/tmp')), { related: false, mutation: 'none' })
  const repoCwdWrite = `await tools.write({ path: 'README.md', content: '' })`
  assert.deepEqual(pick(classifyRunCode(repoCwdWrite, ROOT)), { related: true, mutation: 'source' })
  const repoCwdUnresolved = `await tools.write({ path: helper(), content: '' })`
  assert.deepEqual(pick(classifyRunCode(repoCwdUnresolved, ROOT)), { related: true, mutation: 'source' })
})

test('classifyRunCode classifies tools.bash commands and unresolved repository commands', () => {
  const commitProgram = `await tools.bash({ command: 'git -C ${ROOT} commit -m x' })`
  const commit = classifyRunCode(commitProgram, '/tmp')
  assert.deepEqual(pick(commit), { related: true, mutation: 'integration' })
  assert.equal(commit.allowPreClaim, undefined)

  const issueProgram = `await tools.bash({ command: 'cd ${ROOT} && node scripts/issue.mjs claim 60' })`
  const issue = classifyRunCode(issueProgram, '/tmp')
  assert.deepEqual(pick(issue), { related: true, mutation: 'integration' })
  assert.equal(issue.allowPreClaim, true)

  const rmProgram = `await tools.bash({ command: 'rm -rf ${ROOT}/apps/web' })`
  assert.deepEqual(pick(classifyRunCode(rmProgram, '/tmp')), { related: true, mutation: 'source' })

  const verifyProgram = `const R = '${ROOT}'
const cmd = \`cd ${'${R}'} && pnpm lint\`
await tools.bash({ command: cmd })`
  assert.deepEqual(pick(classifyRunCode(verifyProgram, '/tmp')), { related: true, mutation: 'verify' })

  const positionalProgram = `await tools.bash('cat ${ROOT}/README.md')`
  assert.deepEqual(pick(classifyRunCode(positionalProgram, '/tmp')), { related: true, mutation: 'none' })

  const tmpProgram = `await tools.bash({ command: 'mkdir -p ${ROOT}/tmp/x' })`
  assert.deepEqual(pick(classifyRunCode(tmpProgram, '/tmp')), { related: true, mutation: 'none' })

  const unresolvedBash = `const R = '${ROOT}'
const cmd = getCommand(R)
await tools.bash({ command: cmd })`
  assert.deepEqual(pick(classifyRunCode(unresolvedBash, '/tmp')), { related: true, mutation: 'source' })

  const unrelatedBash = `await tools.bash({ command: 'ls /tmp' })`
  assert.deepEqual(pick(classifyRunCode(unrelatedBash, '/tmp')), { related: false, mutation: 'none' })

  const mixed = `const R = '${ROOT}'
await tools.bash({ command: 'pnpm lint' })
await tools.write({ path: R + '/scripts/x.mjs', content: '' })`
  assert.deepEqual(pick(classifyRunCode(mixed, '/tmp')), { related: true, mutation: 'source' })
  // cwd inside the repository makes relative bash commands repository-related.
  const repoCwdBash = `await tools.bash({ command: 'rm README.md' })`
  assert.deepEqual(pick(classifyRunCode(repoCwdBash, ROOT)), { related: true, mutation: 'source' })
  const repoCwdCommit = `await tools.bash({ command: 'git commit -m x' })`
  assert.deepEqual(pick(classifyRunCode(repoCwdCommit, ROOT)), { related: true, mutation: 'integration' })
  const repoCwdLint = `await tools.bash({ command: 'pnpm lint' })`
  assert.deepEqual(pick(classifyRunCode(repoCwdLint, ROOT)), { related: true, mutation: 'verify' })
  const outsideRepoSame = `await tools.bash({ command: 'rm README.md' })`
  assert.deepEqual(pick(classifyRunCode(outsideRepoSame, '/tmp')), { related: false, mutation: 'none' })

  // Executing a script under repo/tmp is never scratch-free, even from a run_code tmp write.
  const tmpPatchProgram = `const R = '${ROOT}'
await tools.write({ path: R + '/tmp/patch.mjs', content: 'console.log(1)' })
await tools.bash({ command: 'node ' + R + '/tmp/patch.mjs' })`
  assert.deepEqual(pick(classifyRunCode(tmpPatchProgram, '/tmp')), { related: true, mutation: 'source' })
  const tmpCdExec = `await tools.bash({ command: 'cd ${ROOT}/tmp && node patch.mjs' })`
  assert.deepEqual(pick(classifyRunCode(tmpCdExec, '/tmp')), { related: true, mutation: 'source' })
  const tmpMkdirBash = `await tools.bash({ command: 'mkdir -p ${ROOT}/tmp/x' })`
  assert.deepEqual(pick(classifyRunCode(tmpMkdirBash, '/tmp')), { related: true, mutation: 'none' })

  // Indirect or aliased write/edit/bash access in a repository-related program is unresolved.
  const destructuredWrite = `const { write } = tools
await write({ path: '${ROOT}/README.md', content: '' })`
  assert.deepEqual(pick(classifyRunCode(destructuredWrite, '/tmp')), { related: true, mutation: 'source' })
  const aliasedWrite = `const w = tools.write
await w({ path: '${ROOT}/README.md', content: '' })`
  assert.deepEqual(pick(classifyRunCode(aliasedWrite, '/tmp')), { related: true, mutation: 'source' })
  const optionalWrite = `await tools?.write({ path: '${ROOT}/README.md', content: '' })`
  assert.deepEqual(pick(classifyRunCode(optionalWrite, '/tmp')), { related: true, mutation: 'source' })
  const computedWrite = `await tools['wr' + 'ite']({ path: '${ROOT}/README.md', content: '' })`
  assert.deepEqual(pick(classifyRunCode(computedWrite, '/tmp')), { related: true, mutation: 'source' })
  const destructuredBash = `const { bash } = tools
await bash({ command: 'rm ${ROOT}/README.md' })`
  assert.deepEqual(pick(classifyRunCode(destructuredBash, '/tmp')), { related: true, mutation: 'source' })
  const readOnlyDestructure = `const { read, grep, glob } = tools
const R = '${ROOT}'
await read({ path: R + '/README.md' })`
  assert.deepEqual(pick(classifyRunCode(readOnlyDestructure, '/tmp')), { related: true, mutation: 'none' })
  const indirectOutsideRepo = `const { write } = tools
await write({ path: '/tmp/scratch/note.md', content: '' })`
  assert.deepEqual(pick(classifyRunCode(indirectOutsideRepo, '/tmp')), { related: false, mutation: 'none' })
})

test('classifyToolInput handles write, edit, bash, run_code, and other tools', () => {
  assert.deepEqual(pick(classifyToolInput('write', { path: `${ROOT}/README.md` }, '/tmp')), {
    related: true,
    mutation: 'source',
  })
  assert.deepEqual(pick(classifyToolInput('edit', { file_path: `${ROOT}/tmp/x.md` }, '/tmp')), {
    related: true,
    mutation: 'none',
  })
  assert.deepEqual(pick(classifyToolInput('write', { file_path: '/tmp/elsewhere/x.md' }, '/tmp')), {
    related: false,
    mutation: 'none',
  })
  assert.deepEqual(pick(classifyToolInput('write', { path: 'README.md' }, ROOT)), {
    related: true,
    mutation: 'source',
  })
  assert.deepEqual(pick(classifyToolInput('write', {}, '/tmp')), { related: false, mutation: 'none' })
  assert.deepEqual(pick(classifyToolInput('bash', { command: `rm -rf ${ROOT}/apps/web` }, '/tmp')), {
    related: true,
    mutation: 'source',
  })
  assert.deepEqual(pick(classifyToolInput('bash', { command: 'ls /tmp' }, '/tmp')), {
    related: false,
    mutation: 'none',
  })
  assert.deepEqual(
    pick(
      classifyToolInput('run_code', { code: `await tools.write({ path: '${ROOT}/docs/x.md', content: '' })` }, '/tmp'),
    ),
    { related: true, mutation: 'source' },
  )
  assert.deepEqual(pick(classifyToolInput('read', { path: `${ROOT}/README.md` }, '/tmp')), {
    related: false,
    mutation: 'none',
  })

  assert.deepEqual(pick(classifyToolInput('bash', { command: 'rm README.md' }, ROOT)), {
    related: true,
    mutation: 'source',
  })
  assert.deepEqual(pick(classifyToolInput('bash', { command: 'git commit -m x' }, ROOT)), {
    related: true,
    mutation: 'integration',
  })
  assert.deepEqual(pick(classifyToolInput('bash', { command: 'rm README.md' }, '/tmp')), {
    related: false,
    mutation: 'none',
  })
})

// ---------------------------------------------------------------------------
// State and session detection
// ---------------------------------------------------------------------------

test('workflow state round-trips claims as a list and migrates the legacy single claim', () => {
  const dir = tempDir('issue-workflow-state-')
  try {
    const statePath = path.join(dir, 'nested', 'state.json')
    assert.deepEqual(readState(statePath), defaultState())
    assert.deepEqual(defaultState().claims, [])

    const claim = makeClaim({ children: [60, 61], mode: 'orchestrated' })
    const written = writeState({ claim, mutations: {} }, statePath)
    assert.equal(written.version, 1)
    assert.ok(written.updatedAt)
    assert.deepEqual(written.claims, [claim])
    assert.equal(Object.prototype.hasOwnProperty.call(written, 'claim'), false)

    const loaded = readState(statePath)
    assert.deepEqual(loaded.claims, [claim])
    assert.equal(loaded.version, 1)
    assert.deepEqual(loaded.mutations, {})

    const second = makeClaim({ issue: 72, ownerSession: 'mvs_other', claimedAt: '2026-01-02T00:00:00.000Z' })
    writeState({ claims: [claim, second], mutations: { mvs_owner: '2026-01-01T00:00:01.000Z' } }, statePath)
    assert.deepEqual(readState(statePath).claims, [claim, second])
    assert.equal(readState(statePath).mutations.mvs_owner, '2026-01-01T00:00:01.000Z')
    const raw = JSON.parse(readFileSync(statePath, 'utf8'))
    assert.equal(Array.isArray(raw.claims), true)
    assert.equal(raw.claims.length, 2)
    assert.equal(Object.prototype.hasOwnProperty.call(raw, 'claim'), false)

    // Legacy single-claim state is migrated into the claims list on read.
    writeFileSync(
      statePath,
      JSON.stringify({ version: 1, claim, mutations: { mvs_owner: '2026-01-01T00:00:02.000Z' } }),
    )
    const migrated = readState(statePath)
    assert.deepEqual(migrated.claims, [claim])
    assert.equal(migrated.mutations.mvs_owner, '2026-01-01T00:00:02.000Z')
    assert.equal(Object.prototype.hasOwnProperty.call(migrated, 'claim'), false)

    // Reading a legacy file does not rewrite it; the next write stores the list shape.
    const beforeWrite = JSON.parse(readFileSync(statePath, 'utf8'))
    assert.equal(Object.prototype.hasOwnProperty.call(beforeWrite, 'claim'), true)
    writeState({ claims: migrated.claims, mutations: migrated.mutations }, statePath)
    const afterWrite = JSON.parse(readFileSync(statePath, 'utf8'))
    assert.equal(Array.isArray(afterWrite.claims), true)
    assert.equal(Object.prototype.hasOwnProperty.call(afterWrite, 'claim'), false)

    const cleared = clearClaim(statePath)
    assert.deepEqual(cleared.claims, [])
    assert.deepEqual(readState(statePath).claims, [])
    assert.deepEqual(readState(statePath).mutations, {})

    // Malformed entries are dropped and duplicates by identity are collapsed.
    writeFileSync(
      statePath,
      JSON.stringify({ version: 1, claims: [claim, claim, null, 'bad', { issue: 1 }], mutations: {} }),
    )
    assert.equal(readState(statePath).claims.length, 2)

    writeFileSync(statePath, '{not valid json')
    assert.deepEqual(readState(statePath), defaultState())
    writeFileSync(statePath, '[]')
    assert.deepEqual(readState(statePath), defaultState())
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('ISSUE_WORKFLOW_STATE overrides the state path at call time', () => {
  const dir = tempDir('issue-workflow-state-env-')
  const statePath = path.join(dir, 'state.json')
  try {
    withEnv({ ISSUE_WORKFLOW_STATE: statePath }, () => {
      assert.equal(stateFilePath(), statePath)
      writeState({ claim: makeClaim(), mutations: {} })
      assert.equal(readState().claims[0].issue, 60)
      clearClaim()
      assert.equal(readState().claims.length, 0)
    })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('detectSessionId prefers explicit, then env, then the session workspace path and OLDPWD', () => {
  withEnv({ MINIMAX_SESSION_ID: undefined, OLDPWD: undefined, PWD: undefined }, () => {
    assert.equal(detectSessionId({ explicit: 'mvs_explicit', cwd: '/tmp' }), 'mvs_explicit')
    assert.equal(detectSessionId({ cwd: '/Users/max/.minimax/sessions/mvs_abc123/workspace' }), 'mvs_abc123')
    assert.equal(detectSessionId({ cwd: '/Users/max/.minimax/sessions/mvs_abc123/workspace/' }), 'mvs_abc123')
    assert.equal(detectSessionId({ cwd: '/tmp/other' }), 'unknown')

    withEnv({ MINIMAX_SESSION_ID: 'mvs_env' }, () => {
      assert.equal(detectSessionId({ cwd: '/Users/max/.minimax/sessions/mvs_abc123/workspace' }), 'mvs_env')
    })
    withEnv({ OLDPWD: '/Users/max/.minimax/sessions/mvs_old/workspace' }, () => {
      assert.equal(detectSessionId({ cwd: '/Users/max/github/maxzhang.site' }), 'mvs_old')
    })
  })
})

test('detectSession reports where the session id came from and the matched workspace', () => {
  withEnv({ MINIMAX_SESSION_ID: undefined, OLDPWD: undefined, PWD: undefined }, () => {
    assert.deepEqual(detectSession({ explicit: 'mvs_explicit', cwd: '/tmp' }), {
      sessionId: 'mvs_explicit',
      source: 'explicit',
      workspace: '',
    })
    assert.deepEqual(detectSession({ cwd: '/Users/max/.minimax/sessions/mvs_abc123/workspace/' }), {
      sessionId: 'mvs_abc123',
      source: 'path',
      workspace: '/Users/max/.minimax/sessions/mvs_abc123/workspace',
    })
    assert.deepEqual(detectSession({ cwd: '/tmp' }), { sessionId: 'unknown', source: 'unknown', workspace: '' })
    withEnv({ MINIMAX_SESSION_ID: 'mvs_env' }, () => {
      assert.deepEqual(detectSession({ cwd: '/tmp' }), { sessionId: 'mvs_env', source: 'env', workspace: '' })
    })
  })
})

test('isOwnerSession prefers session_id, falls back to cwd, and only rejects present agent markers', () => {
  const claim = makeClaim({ ownerSession: 'mvs_owner', ownerCwd: '/tmp/owner-workspace' })
  assert.equal(isOwnerSession(claim, { sessionId: 'mvs_owner', cwd: '/tmp/other' }), true)
  assert.equal(isOwnerSession(claim, { sessionId: 'mvs_other', cwd: '/tmp/owner-workspace' }), false)
  assert.equal(isOwnerSession(claim, { sessionId: 'mvs_owner', cwd: '/tmp/other', agentId: undefined }), true)
  assert.equal(isOwnerSession(claim, { sessionId: 'mvs_owner', cwd: '/tmp/other', agentId: null }), true)
  assert.equal(isOwnerSession(claim, { sessionId: 'mvs_owner', cwd: '/tmp/other', agentId: '', agentType: '' }), true)
  assert.equal(isOwnerSession(claim, { sessionId: 'mvs_owner', cwd: '/tmp/other', agentId: 'agent-1' }), false)
  assert.equal(isOwnerSession(claim, { sessionId: 'mvs_owner', cwd: '/tmp/other', agentType: 'worker' }), false)
  const unknownOwner = makeClaim({ ownerSession: 'unknown', ownerCwd: '/tmp/owner-workspace' })
  assert.equal(isOwnerSession(unknownOwner, { sessionId: 'mvs_any', cwd: '/tmp/owner-workspace' }), true)
  assert.equal(isOwnerSession(unknownOwner, { sessionId: 'mvs_any', cwd: '/tmp/other' }), false)
  assert.equal(isOwnerSession(claim, { sessionId: 'unknown', cwd: '/tmp/owner-workspace' }), true)
  assert.equal(isOwnerSession(null, { sessionId: 'mvs_owner', cwd: '/tmp/owner-workspace' }), false)

  const second = makeClaim({ issue: 72, ownerSession: 'mvs_second', ownerCwd: '/tmp/second-workspace' })
  const claims = [claim, second]
  assert.equal(findOwnedClaim(claims, { sessionId: 'mvs_owner', cwd: '/tmp/other' }), claim)
  assert.equal(findOwnedClaim(claims, { sessionId: 'mvs_second', cwd: '/tmp/other' }), second)
  assert.equal(findOwnedClaim(claims, { sessionId: 'mvs_nobody', cwd: '/tmp/other' }), null)
  assert.equal(findOwnedClaim(claims, { sessionId: 'mvs_owner', cwd: '/tmp/other', agentType: 'worker' }), null)
  assert.equal(findOwnedClaim([unknownOwner], { sessionId: 'mvs_any', cwd: '/tmp/owner-workspace' }), unknownOwner)
  assert.equal(isClaimObject(claim), true)
  assert.equal(isClaimObject(null), false)
  assert.equal(sameClaimIdentity(claim, { ...claim }), true)
  assert.equal(sameClaimIdentity(claim, { ...claim, claimedAt: '2026-02-01T00:00:00.000Z' }), false)
  assert.equal(sameClaimIdentity(claim, { ...claim, ownerSession: 'mvs_other' }), false)
})

// ---------------------------------------------------------------------------
// issue.mjs validation and claim/release
// ---------------------------------------------------------------------------

function parentIssue(overrides = {}) {
  return {
    number: 58,
    title: 'parent tracking issue',
    state: 'OPEN',
    body: PARENT_BODY,
    labels: [{ name: 'tracking' }],
    parent: null,
    subIssues: {
      totalCount: 2,
      nodes: [
        { number: 60, state: 'OPEN', title: 'child one' },
        { number: 61, state: 'OPEN', title: 'child two' },
      ],
    },
    ...overrides,
  }
}

function childIssue(overrides = {}) {
  return {
    number: 60,
    title: 'child one',
    state: 'OPEN',
    body: CHILD_BODY,
    labels: [],
    parent: { number: 58 },
    subIssues: { totalCount: 0, nodes: [] },
    ...overrides,
  }
}

test('validateIssue accepts valid parents, children, and standalone issues', () => {
  const fetch = (number) => childIssue({ number, title: `child ${number}` })

  const parent = validateIssue(parentIssue(), { fetch })
  assert.equal(parent.kind, 'parent')
  assert.deepEqual(parent.problems, [])
  assert.deepEqual(parent.openChildren, [60, 61])
  assert.equal(parent.mode, 'orchestrated')

  const soloParent = validateIssue(
    parentIssue({
      subIssues: {
        totalCount: 2,
        nodes: [
          { number: 60, state: 'OPEN', title: 'child one' },
          { number: 61, state: 'CLOSED', title: 'child two' },
        ],
      },
    }),
    {
      fetch: (number) =>
        number === 61 ? childIssue({ number, state: 'CLOSED', body: 'closed body' }) : childIssue({ number }),
    },
  )
  assert.deepEqual(soloParent.problems, [])
  assert.deepEqual(soloParent.openChildren, [60])
  assert.equal(soloParent.mode, 'solo')

  const child = validateIssue(childIssue(), { fetch })
  assert.equal(child.kind, 'child')
  assert.deepEqual(child.problems, [])
  assert.equal(child.mode, 'solo')

  const standalone = validateIssue(childIssue({ parent: null }), { fetch })
  assert.equal(standalone.kind, 'standalone')
  assert.deepEqual(standalone.problems, [])
  assert.equal(standalone.mode, 'solo')
})

test('validateIssue reports malformed parents, missing links, and invalid open children', () => {
  const fetch = (number) => childIssue({ number })

  const trackingOnly = validateIssue(parentIssue({ subIssues: { totalCount: 0, nodes: [] } }), { fetch })
  assert.equal(trackingOnly.kind, 'parent')
  assert.ok(trackingOnly.problems.some((problem) => problem.includes('no linked sub-issues')))

  const badGoal = validateIssue(
    parentIssue({ body: PARENT_BODY.replace('## Goal\n\nDeliver the enforced workflow.\n', '') }),
    {
      fetch,
    },
  )
  assert.ok(badGoal.problems.some((problem) => problem.includes('Goal')))

  const badChild = validateIssue(parentIssue(), {
    fetch: (number) =>
      number === 61 ? childIssue({ number, body: '## Context\nonly context\n' }) : childIssue({ number }),
  })
  assert.ok(badChild.problems.some((problem) => problem.startsWith('Child #61:')))
  assert.ok(badChild.problems.some((problem) => problem.includes('Scope')))

  const fetchThrows = validateIssue(parentIssue(), {
    fetch: (number) => {
      if (number === 61) throw new Error('gh failed')
      return childIssue({ number })
    },
  })
  assert.ok(fetchThrows.problems.some((problem) => problem.includes('Child #61: could not be fetched')))
})

test('checkIssue prints OK for valid issues and lists every problem for invalid ones', () => {
  const out = writer()
  const err = writer()
  const parentCode = checkIssue(58, {
    fetch: (number) => (number === 58 ? parentIssue() : childIssue({ number })),
    stdout: out,
    stderr: err,
  })
  assert.equal(parentCode, 0)
  assert.match(out.text, /OK #58 \(parent\): valid/)
  assert.match(out.text, /2 linked child issue\(s\), 2 open, 0 closed, claim mode: orchestrated/)
  assert.equal(err.text, '')

  const childOut = writer()
  const childCode = checkIssue(60, { fetch: () => childIssue(), stdout: childOut, stderr: writer() })
  assert.equal(childCode, 0)
  assert.match(childOut.text, /OK #60 \(child\): valid/)

  const badOut = writer()
  const badErr = writer()
  const badCode = checkIssue(60, {
    fetch: () => childIssue({ body: '## Context\nonly context\n' }),
    stdout: badOut,
    stderr: badErr,
  })
  assert.equal(badCode, 1)
  assert.equal(badOut.text, '')
  assert.match(badErr.text, /not ready/)
  assert.match(badErr.text, /Scope/)
  assert.match(badErr.text, /Acceptance criteria/)
  assert.match(badErr.text, /Verification/)
  assert.match(badErr.text, /docs\/issue-workflow\.md/)

  const fetchErr = writer()
  const fetchCode = checkIssue(58, {
    fetch: () => {
      throw new Error('gh: not found')
    },
    stdout: writer(),
    stderr: fetchErr,
  })
  assert.equal(fetchCode, 1)
  assert.match(fetchErr.text, /Failed to read issue #58/)
})

test('claimIssue refuses closed or invalid issues and leaves the existing state untouched', () => {
  const dir = tempDir('issue-workflow-claim-')
  try {
    const statePath = path.join(dir, 'state.json')
    writeState({ claim: makeClaim({ issue: 58, title: 'old claim' }), mutations: { mvs_old: 'x' } }, statePath)
    const before = readState(statePath)

    const closedOut = writer()
    const closedErr = writer()
    const closedCode = claimIssue(58, {
      session: 'mvs_owner',
      statePath,
      fetch: () => parentIssue({ state: 'CLOSED' }),
      stdout: closedOut,
      stderr: closedErr,
    })
    assert.equal(closedCode, 1)
    assert.match(closedErr.text, /CLOSED/)
    assert.deepEqual(readState(statePath).claims, before.claims)
    assert.deepEqual(readState(statePath).mutations, before.mutations)

    const invalidErr = writer()
    const invalidCode = claimIssue(58, {
      session: 'mvs_owner',
      statePath,
      fetch: (number) =>
        number === 58
          ? parentIssue({
              subIssues: { totalCount: 1, nodes: [{ number: 60, state: 'OPEN', title: 'child' }] },
            })
          : childIssue({ number }),
      stdout: writer(),
      stderr: invalidErr,
    })
    assert.equal(invalidCode, 0)

    const brokenErr = writer()
    const brokenCode = claimIssue(58, {
      session: 'mvs_owner',
      statePath,
      fetch: (number) => (number === 58 ? parentIssue() : childIssue({ number, body: 'broken' })),
      stdout: writer(),
      stderr: brokenErr,
    })
    assert.equal(brokenCode, 1)
    assert.match(brokenErr.text, /not ready to claim/)
    assert.equal(readState(statePath).claims[0].issue, 58)
    assert.equal(readState(statePath).claims[0].mode, 'solo')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('claimIssue upserts the calling session claim, preserves other sessions, and keeps per-session mutations', () => {
  const dir = tempDir('issue-workflow-claim-ok-')
  try {
    const statePath = path.join(dir, 'state.json')
    const oldClaim = makeClaim({ issue: 99, ownerSession: 'mvs_old' })
    writeState(
      {
        claims: [oldClaim],
        mutations: {
          mvs_old: '2026-01-01T00:00:00.000Z',
          mvs_owner: 'old-owner',
          mvs_keep: '2026-01-01T00:00:01.000Z',
        },
      },
      statePath,
    )

    const out = writer()
    const code = claimIssue(58, {
      session: 'mvs_owner',
      cwd: '/tmp/owner-workspace',
      statePath,
      fetch: (number) => (number === 58 ? parentIssue() : childIssue({ number })),
      stdout: out,
      stderr: writer(),
    })
    assert.equal(code, 0)
    const state = readState(statePath)
    assert.equal(state.claims.length, 2)
    const ownerClaim = state.claims.find((claim) => claim.ownerSession === 'mvs_owner')
    assert.ok(ownerClaim)
    assert.equal(ownerClaim.issue, 58)
    assert.equal(ownerClaim.parent, null)
    assert.equal(ownerClaim.mode, 'orchestrated')
    assert.equal(ownerClaim.ownerCwd, '/tmp/owner-workspace')
    assert.deepEqual(ownerClaim.children, [60, 61])
    assert.ok(Date.parse(ownerClaim.claimedAt) > 0)
    assert.deepEqual(
      state.claims.find((claim) => claim.ownerSession === 'mvs_old'),
      oldClaim,
    )
    assert.equal(state.mutations.mvs_old, '2026-01-01T00:00:00.000Z')
    assert.equal(state.mutations.mvs_owner, undefined)
    assert.equal(state.mutations.mvs_keep, '2026-01-01T00:00:01.000Z')
    assert.match(out.text, /orchestrated/)
    assert.match(out.text, /task tool/)

    // Re-claiming as the same session replaces only that session's claim and resets its own mutation.
    const ownerAgain = claimIssue(58, {
      session: 'mvs_owner',
      cwd: '/tmp/owner-workspace',
      statePath,
      fetch: (number) => (number === 58 ? parentIssue() : childIssue({ number })),
      stdout: writer(),
      stderr: writer(),
    })
    assert.equal(ownerAgain, 0)
    const afterUpsert = readState(statePath)
    assert.equal(afterUpsert.claims.filter((claim) => claim.ownerSession === 'mvs_owner').length, 1)
    assert.equal(afterUpsert.claims.filter((claim) => claim.ownerSession === 'mvs_old').length, 1)

    const soloOut = writer()
    const soloCode = claimIssue(60, {
      session: 'mvs_worker',
      cwd: '/tmp/worker-workspace',
      statePath,
      fetch: () => childIssue(),
      stdout: soloOut,
      stderr: writer(),
    })
    assert.equal(soloCode, 0)
    const soloState = readState(statePath)
    const workerClaim = soloState.claims.find((claim) => claim.ownerSession === 'mvs_worker')
    assert.ok(workerClaim)
    assert.equal(workerClaim.issue, 60)
    assert.equal(workerClaim.parent, 58)
    assert.equal(workerClaim.mode, 'solo')
    assert.deepEqual(workerClaim.children, [])
    assert.ok(soloState.claims.some((claim) => claim.ownerSession === 'mvs_owner'))
    assert.ok(soloState.claims.some((claim) => claim.ownerSession === 'mvs_old'))
    assert.match(soloOut.text, /mode: solo/)

    // Session id falls back to the workspace path when --session is omitted.
    const detectedPath = path.join(dir, 'detect-state.json')
    const detected = claimIssue(60, {
      cwd: '/Users/max/.minimax/sessions/mvs_detect1/workspace',
      statePath: detectedPath,
      fetch: () => childIssue(),
      stdout: writer(),
      stderr: writer(),
    })
    assert.equal(detected, 0)
    const detectedClaim = readState(detectedPath).claims[0]
    assert.equal(detectedClaim.ownerSession, 'mvs_detect1')
    assert.equal(detectedClaim.ownerCwd, '/Users/max/.minimax/sessions/mvs_detect1/workspace')

    // Auto-detection via OLDPWD stores the session workspace, not the repository cwd.
    const oldpwdPath = path.join(dir, 'oldpwd-state.json')
    withEnv({ MINIMAX_SESSION_ID: undefined, OLDPWD: '/Users/max/.minimax/sessions/mvs_old2/workspace' }, () => {
      const oldpwdClaim = claimIssue(60, {
        cwd: ROOT,
        statePath: oldpwdPath,
        fetch: () => childIssue(),
        stdout: writer(),
        stderr: writer(),
      })
      assert.equal(oldpwdClaim, 0)
      const claim = readState(oldpwdPath).claims[0]
      assert.equal(claim.ownerSession, 'mvs_old2')
      assert.equal(claim.ownerCwd, '/Users/max/.minimax/sessions/mvs_old2/workspace')
    })

    // An environment session id is not a path match, so ownerCwd stays the working directory.
    const envPath = path.join(dir, 'env-state.json')
    withEnv({ MINIMAX_SESSION_ID: 'mvs_env', OLDPWD: undefined }, () => {
      const envClaim = claimIssue(60, {
        cwd: '/tmp/env-cwd',
        statePath: envPath,
        fetch: () => childIssue(),
        stdout: writer(),
        stderr: writer(),
      })
      assert.equal(envClaim, 0)
      const claim = readState(envPath).claims[0]
      assert.equal(claim.ownerSession, 'mvs_env')
      assert.equal(claim.ownerCwd, '/tmp/env-cwd')
    })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('claimIssue migrates a legacy single-claim file and keeps the other session claim and mutation', () => {
  const dir = tempDir('issue-workflow-claim-legacy-')
  try {
    const statePath = path.join(dir, 'state.json')
    const otherClaim = makeClaim({
      issue: 72,
      title: 'other session issue',
      ownerSession: 'mvs_other',
      ownerCwd: '/tmp/other-workspace',
      claimedAt: '2026-01-02T00:00:00.000Z',
    })
    writeFileSync(statePath, JSON.stringify({ version: 1, claim: otherClaim, mutations: { mvs_other: 't-other' } }))

    const out = writer()
    const code = claimIssue(60, {
      session: 'mvs_owner',
      cwd: '/tmp/owner-workspace',
      statePath,
      fetch: () => childIssue(),
      stdout: out,
      stderr: writer(),
    })
    assert.equal(code, 0)
    assert.match(out.text, /Claimed #60/)
    const raw = JSON.parse(readFileSync(statePath, 'utf8'))
    assert.equal(Array.isArray(raw.claims), true)
    assert.equal(raw.claims.length, 2)
    assert.equal(Object.prototype.hasOwnProperty.call(raw, 'claim'), false)
    assert.deepEqual(
      raw.claims.find((claim) => claim.ownerSession === 'mvs_other'),
      otherClaim,
    )
    const mine = raw.claims.find((claim) => claim.ownerSession === 'mvs_owner')
    assert.equal(mine.issue, 60)
    assert.equal(mine.mode, 'solo')
    assert.equal(raw.mutations.mvs_other, 't-other')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('releaseIssue releases the matching or own claim and keeps other sessions claims', () => {
  const dir = tempDir('issue-workflow-release-')
  try {
    const statePath = path.join(dir, 'state.json')
    const emptyOut = writer()
    assert.equal(releaseIssue(undefined, { statePath, stdout: emptyOut }), 0)
    assert.match(emptyOut.text, /No active issue claim/)

    const claimA = makeClaim({ issue: 58, title: 'parent A', ownerSession: 'mvs_a' })
    const claimB = makeClaim({
      issue: 72,
      title: 'other issue',
      ownerSession: 'mvs_b',
      ownerCwd: '/tmp/b-workspace',
      claimedAt: '2026-01-02T00:00:00.000Z',
    })

    // A number that matches no active claim leaves every claim untouched.
    writeState({ claims: [claimA, claimB], mutations: { mvs_a: 't-a', mvs_b: 't-b', mvs_worker: 't-w' } }, statePath)
    const mismatchOut = writer()
    assert.equal(releaseIssue(99, { statePath, session: 'mvs_a', stdout: mismatchOut }), 0)
    assert.match(mismatchOut.text, /left unchanged/)
    assert.equal(readState(statePath).claims.length, 2)

    // Releasing by matching number removes only that claim and keeps other sessions' claims.
    const ownByNumber = writer()
    assert.equal(releaseIssue(58, { statePath, session: 'mvs_a', stdout: ownByNumber }), 0)
    assert.match(ownByNumber.text, /Released claim #58/)
    const afterOwn = readState(statePath)
    assert.deepEqual(afterOwn.claims, [claimB])
    assert.equal(afterOwn.mutations.mvs_a, undefined)
    assert.equal(afterOwn.mutations.mvs_b, 't-b')
    assert.equal(afterOwn.mutations.mvs_worker, 't-w')

    // With no argument the calling session's own claim is released while others stay.
    writeState({ claims: [claimA, claimB], mutations: { mvs_a: 't-a', mvs_b: 't-b', mvs_worker: 't-w' } }, statePath)
    const ownOut = writer()
    assert.equal(releaseIssue(undefined, { statePath, session: 'mvs_b', stdout: ownOut }), 0)
    assert.match(ownOut.text, /Released claim #72/)
    const afterNoArg = readState(statePath)
    assert.deepEqual(afterNoArg.claims, [claimA])
    assert.equal(afterNoArg.mutations.mvs_b, undefined)
    assert.equal(afterNoArg.mutations.mvs_a, 't-a')
    assert.equal(afterNoArg.mutations.mvs_worker, 't-w')

    // A calling session that owns nothing is left unchanged when no number is given.
    writeState({ claims: [claimA, claimB], mutations: { mvs_a: 't-a' } }, statePath)
    const strangerOut = writer()
    assert.equal(releaseIssue(undefined, { statePath, session: 'mvs_stranger', stdout: strangerOut }), 0)
    assert.match(strangerOut.text, /left unchanged/)
    assert.deepEqual(readState(statePath).claims, [claimA, claimB])
    assert.equal(readState(statePath).mutations.mvs_a, 't-a')

    // Releasing by number still works when the caller session is unresolved (legacy single claim).
    writeState({ claims: [claimA], mutations: { mvs_a: 't-a' } }, statePath)
    withEnv({ MINIMAX_SESSION_ID: undefined, OLDPWD: undefined, PWD: undefined }, () => {
      const legacyOut = writer()
      assert.equal(releaseIssue(58, { statePath, cwd: '/tmp', stdout: legacyOut }), 0)
      assert.match(legacyOut.text, /Released claim #58/)
      assert.deepEqual(readState(statePath).claims, [])
      assert.deepEqual(readState(statePath).mutations, {})
    })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('issue.mjs CLI prints help, status, and release output with a temp state override', () => {
  const dir = tempDir('issue-workflow-cli-')
  try {
    const statePath = path.join(dir, 'state.json')
    const env = { ...process.env, ISSUE_WORKFLOW_STATE: statePath }

    const help = spawnSync(process.execPath, [ISSUE_CLI, 'help'], { encoding: 'utf8', env })
    assert.equal(help.status, 0)
    assert.match(help.stdout, /Usage:/)

    const unknown = spawnSync(process.execPath, [ISSUE_CLI, 'bogus'], { encoding: 'utf8', env })
    assert.equal(unknown.status, 1)
    assert.match(unknown.stderr, /Unknown command/)

    const emptyStatus = spawnSync(process.execPath, [ISSUE_CLI, 'status'], { encoding: 'utf8', env })
    assert.equal(emptyStatus.status, 0)
    assert.match(emptyStatus.stdout, /No active issue claim/)

    writeState(
      { claim: makeClaim({ issue: 60, title: 'my issue' }), mutations: { mvs_owner: '2026-01-01T00:00:00.000Z' } },
      statePath,
    )
    const status = spawnSync(process.execPath, [ISSUE_CLI, 'status'], { encoding: 'utf8', env })
    assert.equal(status.status, 0)
    assert.match(status.stdout, /Active claim: #60 my issue/)
    assert.match(status.stdout, /mode: solo/)
    assert.match(status.stdout, /owner session: mvs_owner/)
    assert.match(status.stdout, /mutations: mvs_owner/)
    assert.match(status.stdout, /working tree:/)

    const release = spawnSync(process.execPath, [ISSUE_CLI, 'release', '60'], { encoding: 'utf8', env })
    assert.equal(release.status, 0)
    assert.match(release.stdout, /Released claim #60/)
    assert.equal(readState(statePath).claims.length, 0)

    // Concurrent sessions: status lists every claim, release removes only the matching/own claim.
    const claimA = makeClaim({ issue: 58, title: 'parent A', ownerSession: 'mvs_a' })
    const claimB = makeClaim({
      issue: 72,
      title: 'other issue',
      ownerSession: 'mvs_b',
      ownerCwd: '/tmp/b-workspace',
      claimedAt: '2026-01-02T00:00:00.000Z',
    })
    writeState({ claims: [claimA, claimB], mutations: { mvs_a: 't-a', mvs_b: 't-b' } }, statePath)
    const multiStatus = spawnSync(process.execPath, [ISSUE_CLI, 'status'], { encoding: 'utf8', env })
    assert.equal(multiStatus.status, 0)
    assert.match(multiStatus.stdout, /Active claims: 2/)
    assert.match(multiStatus.stdout, /Active claim: #58 parent A/)
    assert.match(multiStatus.stdout, /Active claim: #72 other issue/)
    assert.match(multiStatus.stdout, /owner session: mvs_a/)
    assert.match(multiStatus.stdout, /owner session: mvs_b/)

    const releaseNumber = spawnSync(process.execPath, [ISSUE_CLI, 'release', '72'], { encoding: 'utf8', env })
    assert.equal(releaseNumber.status, 0)
    assert.match(releaseNumber.stdout, /Released claim #72/)
    assert.deepEqual(readState(statePath).claims, [claimA])

    const releaseOwn = spawnSync(process.execPath, [ISSUE_CLI, 'release'], {
      encoding: 'utf8',
      env: { ...env, MINIMAX_SESSION_ID: 'mvs_a' },
    })
    assert.equal(releaseOwn.status, 0)
    assert.match(releaseOwn.stdout, /Released claim #58/)
    assert.equal(readState(statePath).claims.length, 0)

    // A --session option on release targets the named session's claim.
    writeState({ claims: [claimA] }, statePath)
    const releaseSession = spawnSync(process.execPath, [ISSUE_CLI, 'release', '--session', 'mvs_other'], {
      encoding: 'utf8',
      env,
    })
    assert.equal(releaseSession.status, 0)
    assert.match(releaseSession.stdout, /left unchanged/)
    assert.equal(readState(statePath).claims.length, 1)

    const badClaim = spawnSync(process.execPath, [ISSUE_CLI, 'claim'], { encoding: 'utf8', env })
    assert.equal(badClaim.status, 1)
    assert.match(badClaim.stderr, /Usage:/)

    const badSession = spawnSync(process.execPath, [ISSUE_CLI, 'claim', '60', '--session'], { encoding: 'utf8', env })
    assert.equal(badSession.status, 1)

    // issueStatus also prints every claim programmatically.
    writeState({ claims: [claimA, claimB] }, statePath)
    const out = writer()
    assert.equal(issueStatus({ statePath, cwd: dir, stdout: out }), 0)
    assert.match(out.text, /Active claims: 2/)
    assert.match(out.text, /Active claim: #58 parent A/)
    assert.match(out.text, /Active claim: #72 other issue/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

// ---------------------------------------------------------------------------
// Hook guard evaluation
// ---------------------------------------------------------------------------

function preToolUseEvent(sessionId, toolName, toolInput, cwd = '/tmp/session-workspace') {
  return {
    hook_event_name: 'PreToolUse',
    session_id: sessionId,
    cwd,
    tool_name: toolName,
    tool_input: toolInput,
  }
}

function guardState(statePath, claim, mutations = {}) {
  writeState({ claim, mutations }, statePath)
}

test('PreToolUse denies repository mutations without a claim and allows free scratch and workflow control', () => {
  const dir = tempDir('issue-workflow-guard-')
  try {
    const statePath = path.join(dir, 'state.json')

    const repoWrite = evaluatePreToolUse(preToolUseEvent('mvs_test', 'write', { path: `${ROOT}/README.md` }), {
      statePath,
    })
    assert.equal(repoWrite.exitCode, 2)
    assert.match(repoWrite.stderr, /issue claim/)
    assert.match(repoWrite.stderr, /node scripts\/issue\.mjs claim <N> --session mvs_test/)
    assert.match(repoWrite.stderr, /docs\/issue-workflow\.md/)
    assert.equal(repoWrite.stdout, '')

    const tmpWrite = evaluatePreToolUse(preToolUseEvent('mvs_test', 'write', { path: `${ROOT}/tmp/x.md` }), {
      statePath,
    })
    assert.equal(tmpWrite.exitCode, 0)

    const workspaceWrite = evaluatePreToolUse(
      preToolUseEvent('mvs_test', 'write', { path: '/tmp/session-workspace/notes.md' }),
      { statePath },
    )
    assert.equal(workspaceWrite.exitCode, 0)

    const readOnlyBash = evaluatePreToolUse(
      preToolUseEvent('mvs_test', 'bash', { command: `cd ${ROOT} && git log --oneline -5` }),
      { statePath },
    )
    assert.equal(readOnlyBash.exitCode, 0)

    const claimCommand = evaluatePreToolUse(
      preToolUseEvent('mvs_test', 'bash', {
        command: `cd ${ROOT} && node scripts/issue.mjs claim 60 --session mvs_test`,
      }),
      { statePath },
    )
    assert.equal(claimCommand.exitCode, 0)

    const ghCommand = evaluatePreToolUse(
      preToolUseEvent('mvs_test', 'bash', { command: `cd ${ROOT} && gh issue view 60` }),
      { statePath },
    )
    assert.equal(ghCommand.exitCode, 0)

    const gitCommit = evaluatePreToolUse(
      preToolUseEvent('mvs_test', 'bash', { command: `cd ${ROOT} && git commit -m "x"` }),
      { statePath },
    )
    assert.equal(gitCommit.exitCode, 2)

    const gitAdd = evaluatePreToolUse(
      preToolUseEvent('mvs_test', 'bash', { command: `cd ${ROOT} && git add README.md` }),
      { statePath },
    )
    assert.equal(gitAdd.exitCode, 2)

    const gitPush = evaluatePreToolUse(
      preToolUseEvent('mvs_test', 'bash', { command: `cd ${ROOT} && git push origin main` }),
      { statePath },
    )
    assert.equal(gitPush.exitCode, 2)

    // Verification commands are check-only and allowed before a claim.
    for (const command of [
      `cd ${ROOT} && pnpm test`,
      `cd ${ROOT} && pnpm lint`,
      `cd ${ROOT} && pnpm build`,
      `cd ${ROOT} && node --test scripts/issue-workflow.test.mjs`,
      `cd ${ROOT} && node scripts/check-ai-style.mjs`,
      `cd ${ROOT} && node scripts/generate-mdx.mjs`,
      `cd ${ROOT}/apps/services/chat && go test ./...`,
      `bash -n ${ROOT}/scripts/issue.mjs`,
    ]) {
      const verify = evaluatePreToolUse(preToolUseEvent('mvs_test', 'bash', { command }), { statePath })
      assert.equal(verify.exitCode, 0, command + ' -> ' + verify.stderr)
    }

    const ghPrCreate = evaluatePreToolUse(
      preToolUseEvent('mvs_test', 'bash', { command: `cd ${ROOT} && gh pr create --fill` }),
      { statePath },
    )
    assert.equal(ghPrCreate.exitCode, 0)

    const runCodeWrite = evaluatePreToolUse(
      preToolUseEvent('mvs_test', 'run_code', {
        code: `const R = '${ROOT}'\nawait tools.write({ path: R + '/docs/x.md', content: '' })`,
      }),
      { statePath },
    )
    assert.equal(runCodeWrite.exitCode, 2)

    const tmpExecRunCode = evaluatePreToolUse(
      preToolUseEvent('mvs_test', 'run_code', {
        code: `const R = '${ROOT}'\nawait tools.write({ path: R + '/tmp/patch.mjs', content: '' })\nawait tools.bash({ command: 'node ' + R + '/tmp/patch.mjs' })`,
      }),
      { statePath },
    )
    assert.equal(tmpExecRunCode.exitCode, 2)

    const aliasRunCode = evaluatePreToolUse(
      preToolUseEvent('mvs_test', 'run_code', {
        code: `const { write } = tools\nawait write({ path: '${ROOT}/README.md', content: '' })`,
      }),
      { statePath },
    )
    assert.equal(aliasRunCode.exitCode, 2)

    const readTool = evaluatePreToolUse(preToolUseEvent('mvs_test', 'read', { path: `${ROOT}/README.md` }), {
      statePath,
    })
    assert.equal(readTool.exitCode, 0)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('PreToolUse honours solo and orchestrated claims for owners and workers', () => {
  const dir = tempDir('issue-workflow-guard-claims-')
  try {
    const statePath = path.join(dir, 'state.json')
    const writeEvent = (sessionId, cwd) => preToolUseEvent(sessionId, 'write', { path: `${ROOT}/scripts/x.mjs` }, cwd)

    guardState(statePath, makeClaim({ mode: 'solo' }))
    assert.equal(evaluatePreToolUse(writeEvent('mvs_owner', '/tmp/owner-workspace'), { statePath }).exitCode, 0)
    assert.equal(
      evaluatePreToolUse(
        preToolUseEvent('mvs_owner', 'bash', { command: `rm -rf ${ROOT}/apps/web` }, '/tmp/owner-workspace'),
        {
          statePath,
        },
      ).exitCode,
      0,
    )

    guardState(statePath, makeClaim({ issue: 58, parent: null, mode: 'orchestrated', children: [59, 60] }))
    const ownerWrite = evaluatePreToolUse(writeEvent('mvs_owner', '/tmp/owner-workspace'), { statePath })
    assert.equal(ownerWrite.exitCode, 2)
    assert.match(ownerWrite.stderr, /orchestrated/)
    assert.match(ownerWrite.stderr, /task/)
    assert.match(ownerWrite.stderr, /#59/)
    assert.match(ownerWrite.stderr, /docs\/issue-workflow\.md/)

    // A worker session is allowed even when it shares the orchestrator workspace cwd.
    assert.equal(evaluatePreToolUse(writeEvent('mvs_worker', '/tmp/worker-workspace'), { statePath }).exitCode, 0)
    assert.equal(evaluatePreToolUse(writeEvent('mvs_worker', '/tmp/owner-workspace'), { statePath }).exitCode, 0)

    // The owner may still integrate, verify, and use workflow/GitHub commands.
    assert.equal(
      evaluatePreToolUse(
        preToolUseEvent(
          'mvs_owner',
          'bash',
          { command: `cd ${ROOT} && git commit -m "x" -m "Closes #58"` },
          '/tmp/owner-workspace',
        ),
        { statePath },
      ).exitCode,
      0,
    )
    assert.equal(
      evaluatePreToolUse(
        preToolUseEvent('mvs_owner', 'bash', { command: `cd ${ROOT} && git push origin main` }, '/tmp/owner-workspace'),
        { statePath },
      ).exitCode,
      0,
    )
    assert.equal(
      evaluatePreToolUse(
        preToolUseEvent('mvs_owner', 'bash', { command: `cd ${ROOT} && pnpm lint` }, '/tmp/owner-workspace'),
        { statePath },
      ).exitCode,
      0,
    )
    assert.equal(
      evaluatePreToolUse(
        preToolUseEvent(
          'mvs_owner',
          'bash',
          { command: `cd ${ROOT} && gh issue close 60 --comment ok` },
          '/tmp/owner-workspace',
        ),
        { statePath },
      ).exitCode,
      0,
    )
    assert.equal(
      evaluatePreToolUse(
        preToolUseEvent(
          'mvs_owner',
          'bash',
          { command: `cd ${ROOT} && node scripts/issue.mjs status` },
          '/tmp/owner-workspace',
        ),
        { statePath },
      ).exitCode,
      0,
    )
    assert.equal(
      evaluatePreToolUse(
        preToolUseEvent('mvs_owner', 'bash', { command: `cd ${ROOT} && gh pr create --fill` }, '/tmp/owner-workspace'),
        { statePath },
      ).exitCode,
      0,
    )

    assert.equal(
      evaluatePreToolUse(
        preToolUseEvent('mvs_owner', 'write', { path: `${ROOT}/tmp/scratch.md` }, '/tmp/owner-workspace'),
        { statePath },
      ).exitCode,
      0,
    )
    assert.equal(
      evaluatePreToolUse(
        preToolUseEvent('mvs_owner', 'bash', { command: `rm -rf ${ROOT}/apps/web` }, '/tmp/owner-workspace'),
        { statePath },
      ).exitCode,
      2,
    )
    assert.equal(
      evaluatePreToolUse(
        preToolUseEvent(
          'mvs_owner',
          'run_code',
          { code: `await tools.write({ path: '${ROOT}/docs/x.md', content: '' })` },
          '/tmp/owner-workspace',
        ),
        { statePath },
      ).exitCode,
      2,
    )
    assert.equal(
      evaluatePreToolUse(
        preToolUseEvent(
          'mvs_worker',
          'run_code',
          { code: `await tools.write({ path: '${ROOT}/docs/x.md', content: '' })` },
          '/tmp/worker-workspace',
        ),
        { statePath },
      ).exitCode,
      0,
    )

    // A sub-agent hook payload (agent_id present) is never treated as the owner.
    const subagentOwnerCwd = evaluatePreToolUse(
      { ...writeEvent('mvs_owner', '/tmp/owner-workspace'), agent_id: 'agent-1', agent_type: 'worker' },
      { statePath },
    )
    assert.equal(subagentOwnerCwd.exitCode, 0)

    // When session ids are unknown on either side, cwd equality still identifies the owner.
    guardState(
      statePath,
      makeClaim({
        mode: 'orchestrated',
        ownerSession: 'unknown',
        ownerCwd: '/tmp/owner-workspace',
        children: [59, 60],
      }),
    )
    assert.equal(evaluatePreToolUse(writeEvent('unknown', '/tmp/owner-workspace'), { statePath }).exitCode, 2)
    assert.equal(evaluatePreToolUse(writeEvent('mvs_worker', '/tmp/worker-workspace'), { statePath }).exitCode, 0)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('PreToolUse task gate requires a claim and a #<number> reference for worker tasks', () => {
  const dir = tempDir('issue-workflow-guard-task-')
  try {
    const statePath = path.join(dir, 'state.json')
    const taskEvent = (agentName, prompt) => preToolUseEvent('mvs_owner', 'task', { agent_name: agentName, prompt })

    const noClaimWorker = evaluatePreToolUse(taskEvent('worker', 'handle #60'), { statePath })
    assert.equal(noClaimWorker.exitCode, 2)
    assert.match(noClaimWorker.stderr, /claim/)
    assert.match(noClaimWorker.stderr, /docs\/issue-workflow\.md/)

    assert.equal(evaluatePreToolUse(taskEvent('explore', 'look around'), { statePath }).exitCode, 0)
    assert.equal(evaluatePreToolUse(taskEvent('verifier', 'verify #60'), { statePath }).exitCode, 0)

    guardState(statePath, makeClaim({ issue: 58, mode: 'orchestrated', children: [59, 60] }))

    const missingRef = evaluatePreToolUse(taskEvent('worker', 'please implement the changes'), { statePath })
    assert.equal(missingRef.exitCode, 2)
    assert.match(missingRef.stderr, /#59/)
    assert.match(missingRef.stderr, /gh issue view 59/)

    assert.equal(
      evaluatePreToolUse(taskEvent('worker', 'handle #60: run gh issue view 60 first'), { statePath }).exitCode,
      0,
    )
    assert.equal(evaluatePreToolUse(taskEvent('explore', 'look around'), { statePath }).exitCode, 0)
    assert.equal(evaluatePreToolUse(taskEvent('verifier', 'verify'), { statePath }).exitCode, 0)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('PostToolUse records allowed repository mutations per session only', () => {
  const dir = tempDir('issue-workflow-guard-post-')
  try {
    const statePath = path.join(dir, 'state.json')

    const noClaim = evaluatePostToolUse(
      { ...preToolUseEvent('mvs_owner', 'write', { path: `${ROOT}/scripts/x.mjs` }), hook_event_name: 'PostToolUse' },
      { statePath },
    )
    assert.equal(noClaim.exitCode, 0)
    assert.deepEqual(readState(statePath).claims, [])

    guardState(statePath, makeClaim({ mode: 'solo' }))
    evaluatePostToolUse(
      { ...preToolUseEvent('mvs_worker', 'write', { path: `${ROOT}/tmp/scratch.md` }), hook_event_name: 'PostToolUse' },
      { statePath },
    )
    assert.deepEqual(readState(statePath).mutations, {})

    evaluatePostToolUse(
      { ...preToolUseEvent('mvs_worker', 'write', { path: `${ROOT}/scripts/x.mjs` }), hook_event_name: 'PostToolUse' },
      { statePath },
    )
    const oneshot = readState(statePath).mutations
    assert.ok(oneshot.mvs_worker)
    assert.equal(Number.isNaN(Date.parse(oneshot.mvs_worker)), false)

    evaluatePostToolUse(
      {
        ...preToolUseEvent('mvs_worker', 'bash', { command: `cd ${ROOT} && git log` }),
        hook_event_name: 'PostToolUse',
      },
      { statePath },
    )
    assert.equal(readState(statePath).claims[0].mode, 'solo')
    assert.deepEqual(Object.keys(readState(statePath).mutations), ['mvs_worker'])

    // Orchestrated owner source edits would have been denied, so they are not recorded.
    guardState(statePath, makeClaim({ issue: 58, mode: 'orchestrated', children: [59, 60] }))
    evaluatePostToolUse(
      {
        ...preToolUseEvent('mvs_owner', 'write', { path: `${ROOT}/scripts/x.mjs` }, '/tmp/owner-workspace'),
        hook_event_name: 'PostToolUse',
      },
      { statePath },
    )
    assert.deepEqual(readState(statePath).mutations, {})

    evaluatePostToolUse(
      {
        ...preToolUseEvent('mvs_owner', 'bash', { command: `cd ${ROOT} && git commit -m "x"` }, '/tmp/owner-workspace'),
        hook_event_name: 'PostToolUse',
      },
      { statePath },
    )
    assert.ok(readState(statePath).mutations.mvs_owner)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('PostToolUse does not resurrect a released or replaced claim after evaluating stale state', () => {
  const dir = tempDir('issue-workflow-guard-race-')
  try {
    const statePath = path.join(dir, 'state.json')
    const event = {
      ...preToolUseEvent('mvs_worker', 'write', { path: `${ROOT}/scripts/x.mjs` }, '/tmp/worker-workspace'),
      hook_event_name: 'PostToolUse',
    }
    const claimA = makeClaim({ issue: 60, ownerSession: 'mvs_owner', claimedAt: '2026-01-01T00:00:00.000Z' })
    const claimB = makeClaim({ issue: 61, ownerSession: 'mvs_owner2', claimedAt: '2026-01-02T00:00:00.000Z' })

    // The state file holds a different claim than the state used for the gate: no write happens.
    guardState(statePath, claimB, {})
    evaluatePostToolUse(event, { statePath, state: { claim: claimA, mutations: {} } })
    assert.deepEqual(readState(statePath).claims, [claimB])
    assert.deepEqual(readState(statePath).mutations, {})

    // The claim was released while the tool ran: it must not be resurrected.
    clearClaim(statePath)
    evaluatePostToolUse(event, { statePath, state: { claim: claimA, mutations: {} } })
    assert.deepEqual(readState(statePath).claims, [])
    assert.deepEqual(readState(statePath).mutations, {})

    // A matching fresh claim merges the mutation with entries already in the file.
    guardState(statePath, claimA, { mvs_prev: '2026-01-01T00:00:05.000Z' })
    evaluatePostToolUse(event, { statePath, state: { claim: claimA, mutations: {} } })
    const merged = readState(statePath)
    assert.deepEqual(merged.claims, [claimA])
    assert.equal(merged.mutations.mvs_prev, '2026-01-01T00:00:05.000Z')
    assert.ok(merged.mutations.mvs_worker)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('Stop blocks once for the owner with recorded mutations until the claim is released', () => {
  const dir = tempDir('issue-workflow-guard-stop-')
  try {
    const statePath = path.join(dir, 'state.json')
    const stopEvent = (overrides = {}) => ({
      hook_event_name: 'Stop',
      session_id: 'mvs_owner',
      cwd: '/tmp/owner-workspace',
      ...overrides,
    })
    const statusProvider = () => ' M README.md\n M scripts/issue.mjs\n'

    guardState(statePath, makeClaim({ issue: 60, mode: 'solo' }), {
      mvs_owner: '2026-01-01T00:00:01.000Z',
    })

    const blocked = evaluateStop(stopEvent({ stop_hook_active: false }), { statePath, statusProvider })
    assert.equal(blocked.exitCode, 2)
    assert.match(blocked.stderr, /issue #60/)
    assert.match(blocked.stderr, /M README\.md/)
    assert.match(blocked.stderr, /Closes #60/)
    assert.match(blocked.stderr, /git push/)
    assert.match(blocked.stderr, /gh issue close 60/)
    assert.match(blocked.stderr, /node scripts\/issue\.mjs release 60/)

    const secondStop = evaluateStop(stopEvent({ stop_hook_active: true }), { statePath, statusProvider })
    assert.equal(secondStop.exitCode, 0)

    const otherSession = evaluateStop(stopEvent({ session_id: 'mvs_worker', cwd: '/tmp/worker' }), {
      statePath,
      statusProvider,
    })
    assert.equal(otherSession.exitCode, 0)

    // A different session id and cwd is not the owner -> no nudge.
    const clean = evaluateStop(stopEvent({ session_id: 'mvs_owner2' }), { statePath, statusProvider })
    assert.equal(clean.exitCode, 0)

    // Unreleased claim with no dirty files still blocks once.
    const emptyTree = evaluateStop(stopEvent({ stop_hook_active: false }), {
      statePath,
      statusProvider: () => '',
    })
    assert.equal(emptyTree.exitCode, 2)
    assert.doesNotMatch(emptyTree.stderr, /未提交改动/)

    // Clean tree with no recorded mutations -> allow.
    guardState(statePath, makeClaim({ issue: 60, mode: 'solo' }), {})
    const cleanTree = evaluateStop(stopEvent({ stop_hook_active: false }), {
      statePath,
      statusProvider: () => '',
    })
    assert.equal(cleanTree.exitCode, 0)

    // A dirty tree alone, without this session's own recorded mutation -> allow.
    const dirtyNoMutation = evaluateStop(stopEvent({ stop_hook_active: false }), { statePath, statusProvider })
    assert.equal(dirtyNoMutation.exitCode, 0)

    // Another session's mutation and dirty tree must not nudge this session.
    guardState(statePath, makeClaim({ issue: 60, mode: 'solo' }), {
      mvs_worker: '2026-01-01T00:00:02.000Z',
    })
    const workerMutation = evaluateStop(stopEvent({ stop_hook_active: false }), {
      statePath,
      statusProvider,
    })
    assert.equal(workerMutation.exitCode, 0)

    // This session's own mutation still blocks on a clean tree.
    guardState(statePath, makeClaim({ issue: 60, mode: 'solo' }), {
      mvs_owner: '2026-01-01T00:00:03.000Z',
    })
    const ownMutationClean = evaluateStop(stopEvent({ stop_hook_active: false }), {
      statePath,
      statusProvider: () => '',
    })
    assert.equal(ownMutationClean.exitCode, 2)
    assert.match(ownMutationClean.stderr, /issue #60/)
    assert.doesNotMatch(ownMutationClean.stderr, /未提交改动/)

    // A sub-agent Stop payload and a SubagentStop event are never blocked.
    const subagentStop = evaluateStop(
      stopEvent({ stop_hook_active: false, agent_id: 'agent-1', agent_type: 'worker' }),
      { statePath, statusProvider },
    )
    assert.equal(subagentStop.exitCode, 0)
    const subagentStopEvent = evaluateHookEvent(
      { hook_event_name: 'SubagentStop', session_id: 'mvs_owner', cwd: '/tmp/owner-workspace' },
      { statePath, statusProvider },
    )
    assert.equal(subagentStopEvent.exitCode, 0)

    clearClaim(statePath)
    const released = evaluateStop(stopEvent({ stop_hook_active: false }), { statePath, statusProvider })
    assert.equal(released.exitCode, 0)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('SessionStart, UserPromptSubmit, SubagentStart, and unknown events emit the right output', () => {
  const dir = tempDir('issue-workflow-guard-context-')
  try {
    const statePath = path.join(dir, 'state.json')

    const startNoClaim = evaluateSessionStart({ hook_event_name: 'SessionStart' }, { statePath })
    assert.equal(startNoClaim.exitCode, 0)
    assert.match(startNoClaim.stdout, /docs\/issue-workflow\.md/)
    assert.match(startNoClaim.stdout, /node scripts\/issue\.mjs claim <N>/)
    assert.doesNotMatch(startNoClaim.stdout, /当前生效 claim/)

    assert.equal(evaluateUserPromptSubmit({ hook_event_name: 'UserPromptSubmit' }, { statePath }).stdout, '')
    assert.equal(evaluateSubagentStart({ hook_event_name: 'SubagentStart' }, { statePath }).stdout, '')

    guardState(statePath, makeClaim({ issue: 58, title: 'parent', mode: 'orchestrated', children: [59, 60] }))

    const start = evaluateSessionStart({ hook_event_name: 'SessionStart' }, { statePath })
    assert.match(start.stdout, /当前生效 claim：#58/)
    assert.match(start.stdout, /gh issue view 58/)

    const prompt = evaluateUserPromptSubmit({ hook_event_name: 'UserPromptSubmit' }, { statePath })
    assert.equal(prompt.exitCode, 0)
    assert.match(prompt.stdout, /#58/)
    assert.match(prompt.stdout, /gh issue view 58/)
    assert.match(prompt.stdout, /release/)

    const subagent = evaluateSubagentStart(
      { hook_event_name: 'SubagentStart', agent_id: 'a1', agent_type: 'worker' },
      { statePath },
    )
    assert.equal(subagent.exitCode, 0)
    const payload = JSON.parse(subagent.stdout)
    assert.equal(payload.hookSpecificOutput.hookEventName, 'SubagentStart')
    assert.match(payload.hookSpecificOutput.additionalContext, /gh issue view/)
    assert.match(payload.hookSpecificOutput.additionalContext, /Write set/)
    assert.match(payload.hookSpecificOutput.additionalContext, /Verification/)
    assert.match(payload.hookSpecificOutput.additionalContext, /gh issue comment/)
    assert.match(payload.hookSpecificOutput.additionalContext, /git commit/)
    assert.match(payload.hookSpecificOutput.additionalContext, /docs\/issue-workflow\.md/)

    const unknown = evaluateHookEvent({ hook_event_name: 'PreCompact' }, { statePath })
    assert.deepEqual(unknown, { exitCode: 0, stdout: '', stderr: '' })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('issue-guard CLI fails open on malformed input and exits 2 for denied calls', () => {
  const dir = tempDir('issue-workflow-guard-cli-')
  try {
    const statePath = path.join(dir, 'state.json')
    const env = { ...process.env, ISSUE_WORKFLOW_STATE: statePath }

    const malformed = spawnSync(process.execPath, [GUARD_CLI], { input: '{not json', encoding: 'utf8', env })
    assert.equal(malformed.status, 0)
    assert.equal(malformed.stdout, '')
    assert.equal(malformed.stderr, '')

    const empty = spawnSync(process.execPath, [GUARD_CLI], { input: '', encoding: 'utf8', env })
    assert.equal(empty.status, 0)

    const denied = spawnSync(process.execPath, [GUARD_CLI], {
      input: JSON.stringify(preToolUseEvent('mvs_test', 'write', { path: `${ROOT}/README.md` })),
      encoding: 'utf8',
      env,
    })
    assert.equal(denied.status, 2)
    assert.match(denied.stderr, /issue claim/)

    const allowed = spawnSync(process.execPath, [GUARD_CLI], {
      input: JSON.stringify(preToolUseEvent('mvs_test', 'write', { path: `${ROOT}/tmp/x.md` })),
      encoding: 'utf8',
      env,
    })
    assert.equal(allowed.status, 0)
    assert.equal(allowed.stdout, '')
    assert.equal(allowed.stderr, '')

    const sessionStart = spawnSync(process.execPath, [GUARD_CLI], {
      input: JSON.stringify({ hook_event_name: 'SessionStart', session_id: 'mvs_test', cwd: '/tmp' }),
      encoding: 'utf8',
      env,
    })
    assert.equal(sessionStart.status, 0)
    assert.match(sessionStart.stdout, /docs\/issue-workflow\.md/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('issue-guard CLI appends one audit line per invocation when ISSUE_GUARD_AUDIT is set', () => {
  const dir = tempDir('issue-workflow-guard-audit-')
  try {
    const statePath = path.join(dir, 'state.json')
    const auditDir = path.join(dir, 'hooks-data')
    const env = {
      ...process.env,
      ISSUE_WORKFLOW_STATE: statePath,
      ISSUE_GUARD_AUDIT: '1',
      MINIMAX_HOOKS_DATA: auditDir,
    }

    const denied = spawnSync(process.execPath, [GUARD_CLI], {
      input: JSON.stringify(preToolUseEvent('mvs_test', 'write', { path: `${ROOT}/README.md` })),
      encoding: 'utf8',
      env,
    })
    assert.equal(denied.status, 2)

    const allowed = spawnSync(process.execPath, [GUARD_CLI], {
      input: JSON.stringify(preToolUseEvent('mvs_test', 'bash', { command: `cd ${ROOT} && pnpm lint` })),
      encoding: 'utf8',
      env,
    })
    assert.equal(allowed.status, 0)

    const auditFile = path.join(auditDir, 'issue-guard-audit.jsonl')
    assert.equal(existsSync(auditFile), true)
    const rows = readFileSync(auditFile, 'utf8')
      .trim()
      .split('\n')
      .map((line) => JSON.parse(line))
    assert.equal(rows.length, 2)
    assert.equal(rows[0].event, 'PreToolUse')
    assert.equal(rows[0].session_id, 'mvs_test')
    assert.equal(rows[0].tool_name, 'write')
    assert.equal(rows[0].decision, 'block')
    assert.match(rows[0].reason, /issue claim/)
    assert.equal(Number.isNaN(Date.parse(rows[0].ts)), false)
    assert.equal(rows[1].tool_name, 'bash')
    assert.equal(rows[1].decision, 'allow')
    assert.equal(rows[1].reason, '')

    // Without the audit flag no audit file is written.
    const quietDir = path.join(dir, 'quiet-data')
    const quietEnv = {
      ...process.env,
      ISSUE_WORKFLOW_STATE: statePath,
      ISSUE_GUARD_AUDIT: '',
      MINIMAX_HOOKS_DATA: quietDir,
    }
    spawnSync(process.execPath, [GUARD_CLI], {
      input: JSON.stringify(preToolUseEvent('mvs_test', 'write', { path: `${ROOT}/tmp/x.md` })),
      encoding: 'utf8',
      env: quietEnv,
    })
    assert.equal(existsSync(path.join(quietDir, 'issue-guard-audit.jsonl')), false)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('classifyBashCommand enforces the pnpm exec allowlist and rejects other exec/dlx forms', () => {
  const repo = ROOT
  const allowed = [
    `cd ${repo} && pnpm exec oxlint`,
    `cd ${repo} && pnpm exec oxlint apps/web`,
    `cd ${repo} && pnpm --filter web exec oxlint --deny-warnings`,
    `cd ${repo} && pnpm exec oxfmt --check README.md`,
    `cd ${repo} && pnpm --filter web exec oxfmt --check .`,
    `cd ${repo} && pnpm exec tsc --noEmit`,
    `cd ${repo} && pnpm --filter web exec tsc --noEmit -p tsconfig.json`,
    `cd ${repo} && pnpm exec vitest run`,
    `cd ${repo} && pnpm exec vitest run scripts/issue-workflow.test.mjs`,
    `cd ${repo} && pnpm exec prisma validate`,
    `cd ${repo} && pnpm exec prisma format --check`,
    `cd ${repo} && pnpm --filter web exec prisma validate --schema prisma/schema.prisma`,
  ]
  for (const command of allowed) {
    assert.deepEqual(pick(classifyBashCommand(command)), { related: true, mutation: 'verify' }, command)
  }
  const blocked = [
    `cd ${repo} && pnpm exec oxlint --fix`,
    `cd ${repo} && pnpm exec oxlint --fix-suggestions`,
    `cd ${repo} && pnpm exec oxfmt --write README.md`,
    `cd ${repo} && pnpm exec oxfmt --check --write README.md`,
    `cd ${repo} && pnpm exec oxfmt README.md`,
    `cd ${repo} && pnpm exec tsc`,
    `cd ${repo} && pnpm exec tsc --outDir dist`,
    `cd ${repo} && pnpm exec tsc --noEmit --outDir dist`,
    `cd ${repo} && pnpm exec tsc --noEmit=false`,
    `cd ${repo} && pnpm exec vitest`,
    `cd ${repo} && pnpm exec vitest run --update`,
    `cd ${repo} && pnpm exec vitest run -u`,
    `cd ${repo} && pnpm exec vitest run --watch`,
    `cd ${repo} && pnpm exec vitest run -w`,
    `cd ${repo} && pnpm exec prisma migrate dev`,
    `cd ${repo} && pnpm exec prisma format`,
    `cd ${repo} && pnpm exec prisma format --write`,
    `cd ${repo} && pnpm --filter web exec prisma migrate dev`,
    `cd ${repo} && pnpm exec prisma generate`,
    `cd ${repo} && pnpm exec node -e "require('fs').writeFileSync('README.md','x')"`,
    `cd ${repo} && pnpm exec sh -c "rm README.md"`,
    `cd ${repo} && pnpm exec pnpm install`,
    `cd ${repo} && pnpm dlx cowsay hi`,
    `cd ${repo} && pnpm --filter web dlx create-next-app`,
    `cd ${repo} && pnpm exec`,
  ]
  for (const command of blocked) {
    assert.deepEqual(pick(classifyBashCommand(command)), { related: true, mutation: 'source' }, command)
  }
  assert.deepEqual(pick(classifyBashCommand('pnpm exec oxfmt --write README.md', { cwd: repo })), {
    related: true,
    mutation: 'source',
  })
  assert.deepEqual(pick(classifyBashCommand('pnpm exec oxlint', { cwd: repo })), {
    related: true,
    mutation: 'verify',
  })
})

test('classifyBashCommand inspects process substitution recursively like command substitution', () => {
  const repo = ROOT
  assert.deepEqual(pick(classifyBashCommand(`cat <(rm -f ${repo}/README.md)`)), {
    related: true,
    mutation: 'source',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && cat <(rm -f README.md)`)), {
    related: true,
    mutation: 'source',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && cat <(git commit -m x)`)), {
    related: true,
    mutation: 'integration',
  })
  const commit = classifyBashCommand(`cat <(git -C ${repo} commit -m x)`)
  assert.deepEqual(pick(commit), { related: true, mutation: 'integration' })
  assert.equal(commit.allowPreClaim, undefined)
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && echo <(rm -f README.md)`)), {
    related: true,
    mutation: 'source',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && tee >(rm -f README.md)`)), {
    related: true,
    mutation: 'source',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && cat <(cat <(rm -rf apps/web))`)), {
    related: true,
    mutation: 'source',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && cat <(echo $(rm -f README.md))`)), {
    related: true,
    mutation: 'source',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && cat <(git log -1)`)), {
    related: true,
    mutation: 'none',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && cat <(pnpm lint)`)), {
    related: true,
    mutation: 'verify',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo}/tmp && cat <(rm -f scratch.txt)`)), {
    related: true,
    mutation: 'none',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && cat <(echo "a)b")`)), {
    related: true,
    mutation: 'none',
  })
})

test('classifyBashCommand only verifies node --test for repository test files', () => {
  const repo = ROOT
  const allowed = [
    `cd ${repo} && node --test scripts/issue-workflow.test.mjs`,
    `cd ${repo} && node --test scripts/a.test.mjs scripts/b.test.js apps/web/c.test.ts`,
    `cd ${repo} && node --test --test-reporter spec scripts/issue-workflow.test.mjs`,
    `cd ${repo} && node --test --test-reporter=spec scripts/issue-workflow.test.mjs`,
    `cd ${repo} && node --test --test-reporter-destination=stdout scripts/issue-workflow.test.mjs`,
    `cd ${repo} && node --test --test-reporter=spec --test-reporter-destination stderr scripts/issue-workflow.test.mjs`,
    `node --test ${repo}/scripts/issue-workflow.test.mjs`,
    `cd ${repo}/apps/web && node --test scripts/unit.test.mjs`,
    `cd ${repo} && node --test --test-name-pattern "task gate" scripts/issue-workflow.test.mjs`,
  ]
  for (const command of allowed) {
    assert.deepEqual(pick(classifyBashCommand(command)), { related: true, mutation: 'verify' }, command)
  }
  const blocked = [
    `cd ${repo} && node --test`,
    `cd ${repo}/tmp && node --test`,
    `cd ${repo} && node --test --test-reporter spec`,
    `cd ${repo} && node --test tmp/evil.test.mjs`,
    `cd ${repo} && node --test tmp/issue-workflow/evil.test.mjs`,
    `cd ${repo} && node --test ./tmp/evil.test.mjs`,
    `cd ${repo} && node --test scripts/../tmp/evil.test.mjs`,
    `cd ${repo} && node --test /tmp/evil.test.mjs`,
    `cd ${repo}/tmp && node --test evil.test.mjs`,
    `cd ${repo} && node --test scripts/evil.mjs`,
    `cd ${repo} && node --test scripts/evil.test.mjs.bak`,
    `cd ${repo} && node --test scripts/good.test.mjs tmp/evil.test.mjs`,
    `cd ${repo} && node --test --test-reporter spec tmp/evil.test.mjs`,
    `cd ${repo} && node --test --test-reporter-destination=README.md scripts/issue-workflow.test.mjs`,
    `cd ${repo} && node --test --test-reporter-destination README.md scripts/issue-workflow.test.mjs`,
    `cd ${repo} && node --test --test-reporter-destination=/tmp/out.txt scripts/issue-workflow.test.mjs`,
    `cd ${repo} && node --test --test-reporter-destination= scripts/issue-workflow.test.mjs`,
    `cd ${repo} && node --test --test-reporter-destination=stdout --test-reporter-destination=README.md scripts/issue-workflow.test.mjs`,
    `cd ${repo} && node --test-reporter-destination=README.md --test scripts/issue-workflow.test.mjs`,
    `cd ${repo} && node --test $HOME/evil.test.mjs`,
    `node --test ${repo}/tmp/evil.test.mjs`,
    `cd ${repo} && node --test scripts/evil.test.mjs extra`,
  ]
  for (const command of blocked) {
    assert.deepEqual(pick(classifyBashCommand(command)), { related: true, mutation: 'source' }, command)
  }
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && node --test -e "console.log(1)"`)), {
    related: true,
    mutation: 'source',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && node tmp/scripts/issue.mjs status`)), {
    related: true,
    mutation: 'source',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && node scripts/../tmp/scripts/check-x.mjs`)), {
    related: true,
    mutation: 'source',
  })
  assert.deepEqual(pick(classifyBashCommand(`cd ${repo} && node apps/web/scripts/generate-mdx.mjs`)), {
    related: true,
    mutation: 'verify',
  })
})

test('classifyBashCommand rejects pnpm script forms with trailing arguments', () => {
  const repo = ROOT
  const allowed = [
    `cd ${repo} && pnpm lint`,
    `cd ${repo} && pnpm test`,
    `cd ${repo} && pnpm build`,
    `cd ${repo} && pnpm typecheck`,
    `cd ${repo} && pnpm lint:oxlint`,
    `cd ${repo} && pnpm lint:oxfmt`,
    `cd ${repo} && pnpm --filter web test`,
    `cd ${repo} && pnpm --filter web lint:tsc`,
    `cd ${repo} && pnpm run test`,
    `cd ${repo} && pnpm -s lint`,
  ]
  for (const command of allowed) {
    assert.deepEqual(pick(classifyBashCommand(command)), { related: true, mutation: 'verify' }, command)
  }
  const blocked = [
    `cd ${repo} && pnpm lint:oxlint --fix`,
    `cd ${repo} && pnpm lint:oxfmt --write README.md`,
    `cd ${repo} && pnpm test -u`,
    `cd ${repo} && pnpm --filter web test -u`,
    `cd ${repo} && pnpm test -- -u`,
    `cd ${repo} && pnpm run test --update`,
    `cd ${repo} && pnpm build -- --foo`,
    `cd ${repo} && pnpm typecheck --watch`,
    `cd ${repo} && pnpm lint --fix`,
    `cd ${repo} && pnpm --filter web lint:oxlint --fix`,
  ]
  for (const command of blocked) {
    assert.deepEqual(pick(classifyBashCommand(command)), { related: true, mutation: 'source' }, command)
  }
  assert.deepEqual(pick(classifyBashCommand('pnpm test -u', { cwd: repo })), { related: true, mutation: 'source' })
  assert.deepEqual(pick(classifyBashCommand('pnpm test', { cwd: repo })), { related: true, mutation: 'verify' })
})

test('classifyBashCommand rejects git read-only output options and branch mutations', () => {
  const repo = ROOT
  const blocked = [
    `git -C ${repo} diff --output=README.md`,
    `git -C ${repo} diff --output README.md`,
    `git -C ${repo} log -o README.md`,
    `git -C ${repo} log -oREADME.md`,
    `git -C ${repo} log --output=README.md`,
    `git -C ${repo} log --output README.md`,
    `git -C ${repo} show --output=README.md HEAD`,
    `git -C ${repo} show --output README.md HEAD`,
    `git -C ${repo} show -oREADME.md HEAD`,
    `cd ${repo} && git diff --output=README.md`,
    `cd ${repo} && git diff --output README.md`,
    `cd ${repo} && git log -o README.md`,
    `cd ${repo} && git show --output=README.md HEAD`,
    `git -C ${repo} branch newbranch`,
    `git -C ${repo} branch -d old`,
    `git -C ${repo} branch -D old`,
    `git -C ${repo} branch -m old new`,
    `git -C ${repo} branch -M old new`,
    `git -C ${repo} branch -c old new`,
    `git -C ${repo} branch -C old new`,
    `git -C ${repo} branch -f new HEAD`,
    `git -C ${repo} branch -u origin/main`,
    `git -C ${repo} branch --delete old`,
    `git -C ${repo} branch --move old new`,
    `git -C ${repo} branch --copy old new`,
    `git -C ${repo} branch --force new HEAD`,
    `git -C ${repo} branch --set-upstream-to=origin/main`,
    `git -C ${repo} branch --unset-upstream`,
    `git -C ${repo} branch --edit-description`,
    `cd ${repo} && git branch newbranch`,
    `cd ${repo} && git branch -D old`,
  ]
  for (const command of blocked) {
    assert.deepEqual(pick(classifyBashCommand(command)), { related: true, mutation: 'source' }, command)
  }
  const allowed = [
    `git -C ${repo} diff`,
    `git -C ${repo} diff --stat`,
    `git -C ${repo} log --oneline -5`,
    `git -C ${repo} show --stat HEAD`,
    `git -C ${repo} branch`,
    `git -C ${repo} branch -a`,
    `git -C ${repo} branch -r`,
    `git -C ${repo} branch -l`,
    `git -C ${repo} branch -vv`,
    `git -C ${repo} branch --list`,
    `git -C ${repo} branch --show-current`,
    `git -C ${repo} branch --contains HEAD`,
    `git -C ${repo} branch --merged main`,
    `git -C ${repo} branch --sort=-committerdate`,
    `git -C ${repo} branch --format=%(refname:short)`,
    `git -C ${repo} grep -o foo`,
    `git -C ${repo} grep -o README.md`,
    `cd ${repo} && git grep -o TODO`,
    `git -C ${repo} grep -o -e foo -e bar`,
  ]
  for (const command of allowed) {
    assert.deepEqual(pick(classifyBashCommand(command)), { related: true, mutation: 'none' }, command)
  }
})

test('PreToolUse blocks unsafe pnpm exec, process substitution, and node --test paths before a claim', () => {
  const dir = tempDir('issue-workflow-guard-adversarial-')
  try {
    const statePath = path.join(dir, 'state.json')
    const runBash = (command) => evaluatePreToolUse(preToolUseEvent('mvs_test', 'bash', { command }), { statePath })
    const allowed = [
      `cd ${ROOT} && pnpm exec oxlint`,
      `cd ${ROOT} && pnpm exec oxfmt --check README.md`,
      `cd ${ROOT} && pnpm exec tsc --noEmit`,
      `cd ${ROOT} && pnpm exec vitest run`,
      `cd ${ROOT} && pnpm exec prisma validate`,
      `cd ${ROOT} && pnpm exec prisma format --check`,
      `cd ${ROOT} && node --test scripts/issue-workflow.test.mjs`,
      `cd ${ROOT} && node --test --test-reporter spec scripts/issue-workflow.test.mjs`,
      `cd ${ROOT} && node --test --test-reporter-destination=stdout scripts/issue-workflow.test.mjs`,
      `cd ${ROOT} && pnpm --filter web test`,
      `cd ${ROOT} && git -C ${ROOT} branch --show-current`,
      `cd ${ROOT} && git -C ${ROOT} diff --stat`,
      `cd ${ROOT} && cat <(git log -1)`,
    ]
    for (const command of allowed) {
      const result = runBash(command)
      assert.equal(result.exitCode, 0, command + ' -> ' + result.stderr)
    }
    const blocked = [
      `cd ${ROOT} && pnpm exec oxfmt --write README.md`,
      `cd ${ROOT} && pnpm exec oxlint --fix`,
      `cd ${ROOT} && pnpm exec node -e "require('fs').writeFileSync('README.md','x')"`,
      `cd ${ROOT} && pnpm exec sh -c "rm README.md"`,
      `cd ${ROOT} && pnpm --filter web exec prisma migrate dev`,
      `cd ${ROOT} && pnpm dlx create-next-app`,
      `cd ${ROOT} && node --test`,
      `cd ${ROOT} && node --test --test-reporter-destination=README.md scripts/issue-workflow.test.mjs`,
      `cd ${ROOT} && node --test tmp/evil.test.mjs`,
      `cd ${ROOT} && node --test scripts/../tmp/evil.test.mjs`,
      `cd ${ROOT} && node --test /tmp/evil.test.mjs`,
      `cd ${ROOT} && pnpm test -u`,
      `cd ${ROOT} && pnpm lint:oxlint --fix`,
      `cd ${ROOT} && pnpm test -- -u`,
      `cd ${ROOT} && git diff --output=README.md`,
      `cd ${ROOT} && git log -o README.md`,
      `cd ${ROOT} && git branch newbranch`,
      `cd ${ROOT} && git branch -D old`,
      `cat <(rm -f ${ROOT}/README.md)`,
      `cd ${ROOT} && cat <(git commit -m x)`,
      `cd ${ROOT} && cat <(git add README.md)`,
    ]
    for (const command of blocked) {
      const result = runBash(command)
      assert.equal(result.exitCode, 2, command + ' -> ' + result.stdout)
      assert.match(result.stderr, /issue claim/)
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('PreToolUse task gate only allows the claimed issue or its children, or the union when caller owns none', () => {
  const dir = tempDir('issue-workflow-guard-task-allowed-')
  try {
    const statePath = path.join(dir, 'state.json')
    const claimA = makeClaim({
      issue: 58,
      parent: null,
      mode: 'orchestrated',
      ownerSession: 'mvs_a',
      children: [59, 60],
    })
    const claimB = makeClaim({
      issue: 72,
      parent: null,
      mode: 'orchestrated',
      ownerSession: 'mvs_b',
      ownerCwd: '/tmp/b-workspace',
      claimedAt: '2026-01-02T00:00:00.000Z',
      children: [73],
    })
    writeState({ claims: [claimA, claimB], mutations: {} }, statePath)
    const task = (sessionId, prompt, cwd = '/tmp/session-workspace') =>
      evaluatePreToolUse(preToolUseEvent(sessionId, 'task', { agent_name: 'worker', prompt }, cwd), { statePath })

    assert.equal(task('mvs_a', 'handle #58').exitCode, 0)
    assert.equal(task('mvs_a', 'handle #59 and #60: run gh issue view 59').exitCode, 0)
    const foreign = task('mvs_a', 'handle #72')
    assert.equal(foreign.exitCode, 2)
    assert.match(foreign.stderr, /#72/)
    assert.match(foreign.stderr, /#58/)
    assert.match(foreign.stderr, /#59/)
    const mixed = task('mvs_a', 'handle #59 then #72')
    assert.equal(mixed.exitCode, 2)
    assert.match(mixed.stderr, /#72/)
    assert.equal(task('mvs_b', 'handle #72 and #73').exitCode, 0)
    assert.equal(task('mvs_b', 'handle #58').exitCode, 2)

    // A session owning no claim may reference the union of all active claims and their children.
    assert.equal(task('mvs_stranger', 'handle #58 and #59').exitCode, 0)
    assert.equal(task('mvs_stranger', 'handle #72 and #73').exitCode, 0)
    const outsideUnion = task('mvs_stranger', 'handle #99')
    assert.equal(outsideUnion.exitCode, 2)
    assert.match(outsideUnion.stderr, /#99/)
    assert.match(outsideUnion.stderr, /#58/)
    assert.match(outsideUnion.stderr, /#72/)
    assert.match(outsideUnion.stderr, /#73/)

    // Arbitrary #digits are rejected; a real reference plus an arbitrary one is rejected too.
    assert.equal(task('mvs_a', 'handle issue number sixty').exitCode, 2)
    assert.equal(task('mvs_a', 'handle #59 and #999').exitCode, 2)

    // Sub-agent markers on the event make the caller own no claim, so the union applies.
    const subagentEvent = {
      ...preToolUseEvent('mvs_a', 'task', { agent_name: 'worker', prompt: 'handle #72' }),
      agent_id: 'agent-1',
      agent_type: 'worker',
    }
    assert.equal(evaluatePreToolUse(subagentEvent, { statePath }).exitCode, 0)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('PreToolUse evaluates each session claim and lets any active claim cover workers', () => {
  const dir = tempDir('issue-workflow-guard-multiclaim-')
  try {
    const statePath = path.join(dir, 'state.json')
    const claimA = makeClaim({
      issue: 58,
      parent: null,
      mode: 'orchestrated',
      ownerSession: 'mvs_a',
      ownerCwd: '/tmp/a-workspace',
      children: [59, 60],
    })
    const claimB = makeClaim({
      issue: 72,
      parent: null,
      mode: 'solo',
      ownerSession: 'mvs_b',
      ownerCwd: '/tmp/b-workspace',
      claimedAt: '2026-01-02T00:00:00.000Z',
      children: [],
    })
    writeState({ claims: [claimA, claimB], mutations: {} }, statePath)
    const write = (sessionId, cwd) =>
      evaluatePreToolUse(preToolUseEvent(sessionId, 'write', { path: `${ROOT}/scripts/x.mjs` }, cwd), { statePath })

    // Owner A is gated by its own orchestrated claim; the denial lists every active claim.
    const ownerABlocked = write('mvs_a', '/tmp/a-workspace')
    assert.equal(ownerABlocked.exitCode, 2)
    assert.match(ownerABlocked.stderr, /orchestrated/)
    assert.match(ownerABlocked.stderr, /#58/)
    assert.match(ownerABlocked.stderr, /#72/)
    assert.match(ownerABlocked.stderr, /mvs_b/)

    // Owner B has a solo claim, so the same edit is allowed even though A's claim exists.
    assert.equal(write('mvs_b', '/tmp/b-workspace').exitCode, 0)

    // A session owning no claim is a non-owner worker covered by any active claim.
    assert.equal(write('mvs_worker', '/tmp/worker-workspace').exitCode, 0)
    assert.equal(write('mvs_worker', '/tmp/a-workspace').exitCode, 0)

    // Replacing B's claim with an orchestrated one gates B on it.
    const claimBOrch = { ...claimB, mode: 'orchestrated', children: [74] }
    writeState({ claims: [claimA, claimBOrch], mutations: {} }, statePath)
    const ownerBBlocked = write('mvs_b', '/tmp/b-workspace')
    assert.equal(ownerBBlocked.exitCode, 2)
    assert.match(ownerBBlocked.stderr, /#72/)
    assert.match(ownerBBlocked.stderr, /#74/)
    assert.match(ownerBBlocked.stderr, /#58/)
    assert.match(ownerBBlocked.stderr, /#59/)

    // Removing A's claim leaves B gated by its own claim and workers still allowed.
    writeState({ claims: [claimBOrch], mutations: {} }, statePath)
    assert.equal(write('mvs_b', '/tmp/b-workspace').exitCode, 2)
    assert.equal(write('mvs_a', '/tmp/a-workspace').exitCode, 0)
    assert.equal(write('mvs_worker', '/tmp/worker-workspace').exitCode, 0)

    // Cwd fallback identifies the owner when session ids are missing on either side.
    writeState(
      { claims: [{ ...claimA, ownerSession: 'unknown', ownerCwd: '/tmp/a-workspace' }], mutations: {} },
      statePath,
    )
    assert.equal(write('unknown', '/tmp/a-workspace').exitCode, 2)
    assert.equal(write('mvs_worker', '/tmp/worker-workspace').exitCode, 0)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('PostToolUse keeps every active claim and skips writes when a tracked claim disappears', () => {
  const dir = tempDir('issue-workflow-guard-post-multi-')
  try {
    const statePath = path.join(dir, 'state.json')
    const claimA = makeClaim({
      issue: 58,
      parent: null,
      mode: 'solo',
      ownerSession: 'mvs_a',
      ownerCwd: '/tmp/a-workspace',
    })
    const claimB = makeClaim({
      issue: 72,
      parent: null,
      mode: 'solo',
      ownerSession: 'mvs_b',
      ownerCwd: '/tmp/b-workspace',
      claimedAt: '2026-01-02T00:00:00.000Z',
    })
    const event = {
      ...preToolUseEvent('mvs_worker', 'write', { path: `${ROOT}/scripts/x.mjs` }, '/tmp/worker-workspace'),
      hook_event_name: 'PostToolUse',
    }
    writeState({ claims: [claimA, claimB], mutations: {} }, statePath)
    evaluatePostToolUse(event, { statePath })
    const recorded = readState(statePath)
    assert.deepEqual(recorded.claims, [claimA, claimB])
    assert.ok(recorded.mutations.mvs_worker)

    // Legacy injected state still matches the fresh list and merges mutations.
    writeState({ claims: [claimA, claimB], mutations: { mvs_prev: '2026-01-01T00:00:05.000Z' } }, statePath)
    evaluatePostToolUse(event, { statePath, state: { claim: claimA, mutations: {} } })
    const merged = readState(statePath)
    assert.deepEqual(merged.claims, [claimA, claimB])
    assert.equal(merged.mutations.mvs_prev, '2026-01-01T00:00:05.000Z')
    assert.ok(merged.mutations.mvs_worker)

    // If a claim present in the evaluated state is released while the tool runs, skip the write.
    writeState({ claims: [claimB], mutations: { mvs_prev: 'keep' } }, statePath)
    evaluatePostToolUse(event, { statePath, state: { claims: [claimA], mutations: {} } })
    const untouched = readState(statePath)
    assert.deepEqual(untouched.claims, [claimB])
    assert.deepEqual(untouched.mutations, { mvs_prev: 'keep' })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('Stop evaluates the claim owned by the calling session and lists active claims', () => {
  const dir = tempDir('issue-workflow-guard-stop-multi-')
  try {
    const statePath = path.join(dir, 'state.json')
    const claimA = makeClaim({
      issue: 58,
      parent: null,
      title: 'parent A',
      mode: 'solo',
      ownerSession: 'mvs_a',
      ownerCwd: '/tmp/a-workspace',
      claimedAt: '2026-01-01T00:00:00.000Z',
    })
    const claimB = makeClaim({
      issue: 72,
      parent: null,
      title: 'homepage',
      mode: 'solo',
      ownerSession: 'mvs_b',
      ownerCwd: '/tmp/b-workspace',
      claimedAt: '2026-01-02T00:00:00.000Z',
    })
    writeState({ claims: [claimA, claimB], mutations: { mvs_a: 't-a' } }, statePath)
    const stop = (sessionId, cwd) =>
      evaluateStop(
        { hook_event_name: 'Stop', session_id: sessionId, cwd, stop_hook_active: false },
        { statePath, statusProvider: () => ' M README.md\n' },
      )
    // B has no recorded mutation of its own, so A's mutation and the dirty tree must not nudge B.
    assert.equal(stop('mvs_b', '/tmp/b-workspace').exitCode, 0)
    assert.equal(stop('mvs_worker', '/tmp/worker-workspace').exitCode, 0)
    const blockedA = stop('mvs_a', '/tmp/a-workspace')
    assert.equal(blockedA.exitCode, 2)
    assert.match(blockedA.stderr, /issue #58/)
    assert.match(blockedA.stderr, /node scripts\/issue\.mjs release 58/)
    assert.match(blockedA.stderr, /#58/)
    assert.match(blockedA.stderr, /#72/)

    // Once B records its own mutation, B's Stop blocks and lists all active claims.
    writeState({ claims: [claimA, claimB], mutations: { mvs_a: 't-a', mvs_b: 't-b' } }, statePath)
    const blockedB = stop('mvs_b', '/tmp/b-workspace')
    assert.equal(blockedB.exitCode, 2)
    assert.match(blockedB.stderr, /issue #72/)
    assert.match(blockedB.stderr, /Closes #72/)
    assert.match(blockedB.stderr, /node scripts\/issue\.mjs release 72/)
    assert.match(blockedB.stderr, /#58/)
    assert.match(blockedB.stderr, /#72/)

    // Releasing B's claim stops B's nudge but leaves A's nudge intact.
    releaseIssue(72, { statePath, session: 'mvs_b', stdout: writer() })
    assert.equal(stop('mvs_b', '/tmp/b-workspace').exitCode, 0)
    assert.equal(stop('mvs_a', '/tmp/a-workspace').exitCode, 2)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('Hook context messages list every active claim', () => {
  const dir = tempDir('issue-workflow-guard-context-multi-')
  try {
    const statePath = path.join(dir, 'state.json')
    const claimA = makeClaim({
      issue: 58,
      parent: null,
      title: 'parent A',
      mode: 'orchestrated',
      ownerSession: 'mvs_a',
      ownerCwd: '/tmp/a-workspace',
      children: [59, 60],
    })
    const claimB = makeClaim({
      issue: 72,
      parent: null,
      title: 'homepage',
      mode: 'solo',
      ownerSession: 'mvs_b',
      ownerCwd: '/tmp/b-workspace',
      claimedAt: '2026-01-02T00:00:00.000Z',
    })
    writeState({ claims: [claimA, claimB], mutations: {} }, statePath)

    const start = evaluateSessionStart({ hook_event_name: 'SessionStart' }, { statePath })
    assert.equal(start.exitCode, 0)
    assert.match(start.stdout, /#58/)
    assert.match(start.stdout, /#72/)
    assert.match(start.stdout, /gh issue view 58/)
    assert.match(start.stdout, /gh issue view 72/)
    assert.match(start.stdout, /release 58/)
    assert.match(start.stdout, /release 72/)

    const prompt = evaluateUserPromptSubmit({ hook_event_name: 'UserPromptSubmit' }, { statePath })
    assert.equal(prompt.exitCode, 0)
    assert.match(prompt.stdout, /#58/)
    assert.match(prompt.stdout, /#72/)
    assert.match(prompt.stdout, /mvs_a/)
    assert.match(prompt.stdout, /mvs_b/)
    assert.match(prompt.stdout, /gh issue view 58/)
    assert.match(prompt.stdout, /gh issue view 72/)

    const subagent = evaluateSubagentStart(
      {
        hook_event_name: 'SubagentStart',
        session_id: 'mvs_a',
        cwd: '/tmp/a-workspace',
        agent_id: 'a1',
        agent_type: 'worker',
      },
      { statePath },
    )
    assert.equal(subagent.exitCode, 0)
    const payload = JSON.parse(subagent.stdout)
    const context = payload.hookSpecificOutput.additionalContext
    assert.match(context, /#58/)
    assert.match(context, /#72/)
    assert.match(context, /gh issue view 58/)
    assert.match(context, /#59/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('Legacy single-claim state is migrated by readState and rewritten as claims by guard mutations', () => {
  const dir = tempDir('issue-workflow-legacy-guard-')
  try {
    const statePath = path.join(dir, 'state.json')
    const claim = makeClaim({
      issue: 58,
      parent: null,
      mode: 'orchestrated',
      ownerSession: 'mvs_owner',
      children: [59, 60],
    })
    writeFileSync(
      statePath,
      `${JSON.stringify({ version: 1, claim, mutations: { mvs_old: 't' }, updatedAt: '2026-01-01T00:00:00.000Z' }, null, 2)}\n`,
    )

    const loaded = readState(statePath)
    assert.deepEqual(loaded.claims, [claim])
    assert.equal(loaded.mutations.mvs_old, 't')

    const ownerDenied = evaluatePreToolUse(
      preToolUseEvent('mvs_owner', 'write', { path: `${ROOT}/scripts/x.mjs` }, '/tmp/owner-workspace'),
      { statePath },
    )
    assert.equal(ownerDenied.exitCode, 2)
    const workerAllowed = evaluatePreToolUse(
      preToolUseEvent('mvs_worker', 'write', { path: `${ROOT}/scripts/x.mjs` }, '/tmp/worker-workspace'),
      { statePath },
    )
    assert.equal(workerAllowed.exitCode, 0)

    evaluatePostToolUse(
      {
        ...preToolUseEvent('mvs_worker', 'write', { path: `${ROOT}/scripts/x.mjs` }, '/tmp/worker-workspace'),
        hook_event_name: 'PostToolUse',
      },
      { statePath },
    )
    const raw = JSON.parse(readFileSync(statePath, 'utf8'))
    assert.deepEqual(raw.claims, [claim])
    assert.equal(Object.prototype.hasOwnProperty.call(raw, 'claim'), false)
    assert.ok(raw.mutations.mvs_worker)
    assert.equal(raw.mutations.mvs_old, 't')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('classifyRunCode treats globalThis, window, aliased, and computed tools access as indirect', () => {
  const blocked = [
    `await globalThis.tools.bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
    `await globalThis.tools.write({ path: '${ROOT}/README.md', content: '' })`,
    `await window.tools.bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
    `await globalThis['tools'].write({ path: '${ROOT}/README.md', content: '' })`,
    `const t = globalThis['tools']\nawait t.bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
    `const g = globalThis\nawait g.tools.bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
    `const g = globalThis\nconst h = g\nawait h['tools'].write({ path: '${ROOT}/README.md', content: '' })`,
    `const root = globalThis\nconst g = root\nawait g.tools.bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
    `await globalThis?.['tools'].bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
    `const { read } = globalThis.tools\nawait read({ path: '${ROOT}/README.md' })`,
    `const k = 'bash'\nawait globalThis.tools[k]({ command: 'rm -rf ${ROOT}/apps/web' })`,
  ]
  for (const program of blocked) {
    const result = classifyRunCode(program, '/tmp')
    assert.equal(result.related, true, program)
    assert.equal(result.mutation, 'source', program)
  }
  // Indirect global tools access is source when the repository signal comes from the cwd too.
  assert.deepEqual(pick(classifyRunCode(`await globalThis.tools.bash({ command: 'rm README.md' })`, ROOT)), {
    related: true,
    mutation: 'source',
  })
  // Direct calls and safe read-only destructuring keep their existing classification.
  const directTmpWrite = `await tools.write({ path: '${ROOT}/tmp/note.md', content: '' })`
  assert.deepEqual(pick(classifyRunCode(directTmpWrite, '/tmp')), { related: true, mutation: 'none' })
  const directLint = `await tools.bash({ command: 'cd ${ROOT} && pnpm lint' })`
  assert.deepEqual(pick(classifyRunCode(directLint, '/tmp')), { related: true, mutation: 'verify' })
  const directReadDestructure = `const { read, grep, glob } = tools\nconst R = '${ROOT}'\nawait read({ path: R + '/README.md' })`
  assert.deepEqual(pick(classifyRunCode(directReadDestructure, '/tmp')), { related: true, mutation: 'none' })
  const directBracketCall = `await tools['bash']({ command: 'cd ${ROOT} && pnpm lint' })`
  assert.deepEqual(pick(classifyRunCode(directBracketCall, '/tmp')), { related: true, mutation: 'verify' })
  // Indirect tools access with no repository signal stays unrelated.
  const outside = `const { write } = tools\nawait write({ path: '/tmp/scratch/note.md', content: '' })`
  assert.deepEqual(pick(classifyRunCode(outside, '/tmp')), { related: false, mutation: 'none' })
})

test('write/edit and bash file mutations canonicalize tmp symlinks before repo scratch decisions', () => {
  const scratchDir = path.join(ROOT, 'tmp')
  mkdirSync(scratchDir, { recursive: true })
  const token = `issue-workflow-link-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const fileLink = path.join(scratchDir, token)
  const dirLink = path.join(scratchDir, `${token}-dir`)
  const outsideLink = path.join(scratchDir, `${token}-outside`)
  const brokenLink = path.join(scratchDir, `${token}-broken`)
  const relativeFileLink = path.join('tmp', token)
  const outsideDir = tempDir('issue-workflow-outside-')
  try {
    writeFileSync(path.join(outsideDir, 'target.txt'), 'outside\n')
    symlinkSync(path.join(ROOT, 'README.md'), fileLink)
    symlinkSync(path.join(ROOT, 'scripts'), dirLink)
    symlinkSync(path.join(outsideDir, 'target.txt'), outsideLink)
    symlinkSync(path.join(ROOT, 'scripts', `${token}-target.mjs`), brokenLink)

    for (const rawPath of [
      fileLink,
      relativeFileLink,
      path.join(dirLink, 'issue-workflow.mjs'),
      path.join('tmp', `${token}-dir`, 'issue-workflow.mjs'),
    ]) {
      assert.deepEqual(
        pick(classifyToolInput('write', { path: rawPath }, ROOT)),
        { related: true, mutation: 'source' },
        rawPath,
      )
      assert.deepEqual(
        pick(classifyToolInput('edit', { file_path: rawPath }, ROOT)),
        { related: true, mutation: 'source' },
        rawPath,
      )
    }
    // A symlink under tmp/ pointing outside the repository is not a repository source mutation.
    assert.deepEqual(pick(classifyToolInput('write', { path: outsideLink }, ROOT)), {
      related: false,
      mutation: 'none',
    })
    assert.deepEqual(pick(classifyToolInput('edit', { path: outsideLink }, ROOT)), {
      related: false,
      mutation: 'none',
    })
    // A symlink under tmp/ pointing at a not-yet-existing repo file is still an escape.
    assert.deepEqual(pick(classifyToolInput('write', { path: brokenLink }, ROOT)), {
      related: true,
      mutation: 'source',
    })
    assert.deepEqual(pick(classifyBashCommand(`echo x > ${brokenLink}`, { cwd: '/tmp' })), {
      related: true,
      mutation: 'source',
    })
    // Non-existent files under the real repository tmp/ remain scratch.
    assert.deepEqual(pick(classifyToolInput('write', { path: `tmp/${token}-new.md` }, ROOT)), {
      related: true,
      mutation: 'none',
    })

    for (const command of [
      `rm ${fileLink}`,
      `rm ${relativeFileLink}`,
      `touch ${fileLink}`,
      `rm -rf ${dirLink}`,
      `echo x > ${fileLink}`,
      `echo x >> ${relativeFileLink}`,
      `cat /dev/null > ${path.join(dirLink, 'issue-workflow.mjs')}`,
      `cd ${ROOT} && echo x > ${relativeFileLink}`,
    ]) {
      assert.deepEqual(
        pick(classifyBashCommand(command, { cwd: ROOT })),
        { related: true, mutation: 'source' },
        command,
      )
    }
    // Mutating or redirecting through a tmp symlink that resolves outside the repo is scratch-safe.
    assert.deepEqual(pick(classifyBashCommand(`rm ${outsideLink}`, { cwd: '/tmp' })), {
      related: true,
      mutation: 'none',
    })
    assert.deepEqual(pick(classifyBashCommand(`echo x > ${outsideLink}`, { cwd: '/tmp' })), {
      related: true,
      mutation: 'none',
    })
  } finally {
    for (const link of [fileLink, dirLink, outsideLink, brokenLink]) {
      try {
        unlinkSync(link)
      } catch {
        // Ignore links that were never created.
      }
    }
    rmSync(outsideDir, { recursive: true, force: true })
  }
})

test('ISSUE_WORKFLOW_STATE env assignments cannot target repo sources or dynamic paths', () => {
  const dir = tempDir('issue-workflow-env-state-')
  try {
    const statePath = path.join(dir, 'state.json')
    const blocked = [
      `ISSUE_WORKFLOW_STATE=${ROOT}/README.md node scripts/issue.mjs claim 58`,
      `ISSUE_WORKFLOW_STATE=${ROOT}/README.md node scripts/issue.mjs status`,
      `ISSUE_WORKFLOW_STATE=${ROOT}/apps/web/page.tsx node scripts/issue.mjs claim 59`,
      `env ISSUE_WORKFLOW_STATE=${ROOT}/README.md node scripts/issue.mjs claim 58`,
      `export ISSUE_WORKFLOW_STATE=${ROOT}/README.md && node scripts/issue.mjs claim 58`,
      `export ISSUE_WORKFLOW_STATE=${ROOT}/README.md; node scripts/issue.mjs claim 58`,
      `ISSUE_WORKFLOW_STATE=${ROOT}/tmp/../README.md node scripts/issue.mjs claim 58`,
      `ISSUE_WORKFLOW_STATE=README.md node scripts/issue.mjs claim 58`,
      `ISSUE_WORKFLOW_STATE=$(mktemp) node scripts/issue.mjs claim 58`,
      `env ISSUE_WORKFLOW_STATE="$(mktemp)" node scripts/issue.mjs claim 58`,
      `export ISSUE_WORKFLOW_STATE=$(mktemp) && node scripts/issue.mjs claim 58`,
      'ISSUE_WORKFLOW_STATE=$STATE node scripts/issue.mjs claim 58',
      'ISSUE_WORKFLOW_STATE=${STATE} node scripts/issue.mjs claim 58',
      'ISSUE_WORKFLOW_STATE=`mktemp` node scripts/issue.mjs claim 58',
      'ISSUE_WORKFLOW_STATE=<(mktemp) node scripts/issue.mjs claim 58',
    ]
    for (const command of blocked) {
      assert.deepEqual(
        pick(classifyBashCommand(command, { cwd: ROOT })),
        { related: true, mutation: 'source' },
        command,
      )
      const result = evaluatePreToolUse(preToolUseEvent('mvs_test', 'bash', { command }, ROOT), { statePath })
      assert.equal(result.exitCode, 2, command)
    }
    const allowed = [
      `ISSUE_WORKFLOW_STATE=${ROOT}/tmp/issue-workflow/test-state.json node scripts/issue.mjs claim 58`,
      `ISSUE_WORKFLOW_STATE=tmp/issue-workflow/test-state.json node scripts/issue.mjs claim 58`,
      `env ISSUE_WORKFLOW_STATE=${ROOT}/tmp/state.json node scripts/issue.mjs claim 58`,
      `export ISSUE_WORKFLOW_STATE=${ROOT}/tmp/state.json && node scripts/issue.mjs claim 58`,
      `export ISSUE_WORKFLOW_STATE=tmp/state.json; node scripts/issue.mjs status`,
      `ISSUE_WORKFLOW_STATE=/tmp/state.json node scripts/issue.mjs claim 58`,
      `ISSUE_WORKFLOW_STATE=/private/tmp/state.json node scripts/issue.mjs claim 58`,
      `ISSUE_WORKFLOW_STATE=/Users/max/.minimax/sessions/mvs_env/workspace/state.json node scripts/issue.mjs claim 58`,
      `export ISSUE_WORKFLOW_STATE=/tmp/state.json && node scripts/issue.mjs claim 58`,
    ]
    for (const command of allowed) {
      const classified = classifyBashCommand(command, { cwd: ROOT })
      assert.equal(classified.related, true, command)
      assert.equal(classified.mutation, 'integration', command)
      assert.equal(classified.allowPreClaim, true, command)
      assert.equal(
        evaluatePreToolUse(preToolUseEvent('mvs_test', 'bash', { command }, ROOT), { statePath }).exitCode,
        0,
        command,
      )
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('claimIssue does not clobber a known-session claim from an unknown-session claim at the same cwd', () => {
  const dir = tempDir('issue-workflow-claim-unknown-')
  try {
    const statePath = path.join(dir, 'state.json')
    const known = makeClaim({ issue: 58, title: 'known', ownerSession: 'mvs_KNOWN', ownerCwd: dir })
    writeState(
      { claims: [known], mutations: { mvs_KNOWN: '2026-01-01T00:00:01.000Z', mvs_other: 't-other' } },
      statePath,
    )
    withEnv({ MINIMAX_SESSION_ID: undefined, OLDPWD: undefined, PWD: undefined }, () => {
      const code = claimIssue(60, {
        cwd: dir,
        statePath,
        fetch: (number) => childIssue({ number }),
        stdout: writer(),
        stderr: writer(),
      })
      assert.equal(code, 0)
      const state = readState(statePath)
      assert.equal(state.claims.length, 2)
      assert.deepEqual(
        state.claims.find((claim) => claim.ownerSession === 'mvs_KNOWN'),
        known,
      )
      const unknownClaim = state.claims.find((claim) => claim.ownerSession === 'unknown')
      assert.ok(unknownClaim)
      assert.equal(unknownClaim.issue, 60)
      assert.equal(unknownClaim.ownerCwd, dir)
      assert.equal(state.mutations.mvs_KNOWN, '2026-01-01T00:00:01.000Z')
      assert.equal(state.mutations.mvs_other, 't-other')

      // Another unknown-session claim from the same cwd replaces only the unknown claim.
      const again = claimIssue(61, {
        cwd: dir,
        statePath,
        fetch: (number) => childIssue({ number }),
        stdout: writer(),
        stderr: writer(),
      })
      assert.equal(again, 0)
      const after = readState(statePath)
      assert.equal(after.claims.length, 2)
      assert.deepEqual(
        after.claims.find((claim) => claim.ownerSession === 'mvs_KNOWN'),
        known,
      )
      assert.equal(after.claims.filter((claim) => claim.ownerSession === 'unknown').length, 1)
      assert.equal(after.claims.find((claim) => claim.ownerSession === 'unknown').issue, 61)
      assert.equal(after.mutations.mvs_KNOWN, '2026-01-01T00:00:01.000Z')

      // An unknown-session claim from a different cwd stays a separate claim.
      const otherCwd = path.join(dir, 'other-workspace')
      const other = claimIssue(62, {
        cwd: otherCwd,
        statePath,
        fetch: (number) => childIssue({ number }),
        stdout: writer(),
        stderr: writer(),
      })
      assert.equal(other, 0)
      const withOther = readState(statePath)
      assert.equal(withOther.claims.length, 3)
      assert.equal(withOther.claims.filter((claim) => claim.ownerSession === 'unknown').length, 2)
      assert.equal(withOther.claims.filter((claim) => claim.ownerSession === 'mvs_KNOWN').length, 1)
    })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('CLI entry checks resolve symlinked paths for issue.mjs, issue-guard.mjs, and check-issue-commits.mjs', () => {
  const dir = tempDir('issue-workflow-entry-symlink-')
  try {
    const issueLink = path.join(dir, 'issue-link.mjs')
    const guardLink = path.join(dir, 'guard-link.mjs')
    const checkLink = path.join(dir, 'check-link.mjs')
    symlinkSync(ISSUE_CLI, issueLink)
    symlinkSync(GUARD_CLI, guardLink)
    symlinkSync(CHECK_CLI, checkLink)
    const env = { ...process.env, ISSUE_WORKFLOW_STATE: path.join(dir, 'state.json') }

    const help = spawnSync(process.execPath, [issueLink, 'help'], { encoding: 'utf8', env })
    assert.equal(help.status, 0)
    assert.match(help.stdout, /Usage:/)

    const status = spawnSync(process.execPath, [issueLink, 'status'], { encoding: 'utf8', env })
    assert.equal(status.status, 0)
    assert.match(status.stdout, /No active issue claim/)

    const guard = spawnSync(process.execPath, [guardLink], {
      encoding: 'utf8',
      env,
      input: JSON.stringify({ hook_event_name: 'SessionStart', session_id: 'mvs_test', cwd: dir }),
    })
    assert.equal(guard.status, 0)
    assert.match(guard.stdout, /工作流提醒/)

    const checkHelp = spawnSync(process.execPath, [checkLink, '--help'], { encoding: 'utf8', env })
    assert.equal(checkHelp.status, 0)
    assert.match(checkHelp.stdout, /Usage:/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('classifyRunCode rejects reflection and dynamic global access in repository programs', () => {
  const blocked = [
    `const tools = Reflect.get(globalThis, 'tools')\nawait tools.bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
    `await Reflect.get(globalThis, 'tools').write({ path: '${ROOT}/README.md', content: '' })`,
    `await Object.getOwnPropertyDescriptor(globalThis, 'tools').value.bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
    `const names = Object.getOwnPropertyNames(globalThis)\nawait tools.write({ path: '${ROOT}/README.md', content: names.length })`,
    `const proto = Object.getPrototypeOf({})\nawait tools.write({ path: '${ROOT}/README.md', content: String(Boolean(proto)) })`,
    `eval('tools.bash({ command: "rm -rf ${ROOT}/apps/web" })')`,
    `const f = new Function('return tools')\nconst t = f()\nawait t.bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
    `Function('return tools')().bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
    `const t = ({}).constructor.constructor('return tools')()\nawait t.bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
    `const values = Object.values(globalThis)\nawait tools.write({ path: '${ROOT}/README.md', content: String(values.length) })`,
    `const mod = await import('node:fs')\nmod.writeFileSync('${ROOT}/README.md', 'x')`,
    `const fs = require('node:fs')\nfs.writeFileSync('${ROOT}/README.md', 'x')`,
  ]
  for (const program of blocked) {
    assert.deepEqual(pick(classifyRunCode(program, '/tmp')), { related: true, mutation: 'source' }, program)
  }
  // Reflection without a literal repo path is still source when the cwd is inside the repo.
  for (const program of [
    `const mod = await import('node:fs')`,
    `const fs = require('node:fs')`,
    `Function('return tools')()`,
    `Object.values(globalThis)`,
  ]) {
    assert.deepEqual(pick(classifyRunCode(program, ROOT)), { related: true, mutation: 'source' }, program)
  }
})

test('classifyRunCode keeps ordinary JavaScript and direct read-only tools calls allowed', () => {
  const ordinary = `const items = [1, 2, 3]
const doubled = items.map((n) => n * 2).filter((n) => n > 2)
const label = 'total=' + doubled.reduce((a, b) => a + b, 0)
const data = { a: 1, nested: { b: 'two' }, list: [true, null] }
const serialized = JSON.stringify(data)
const stamp = new Date(0).toISOString()
const lookup = new Map([['a', 1]])
const unique = new Set(items)
const resolved = await Promise.resolve(Math.max(...doubled))
const matches = /^total=\\d+$/.test(label)
const text = 'hello'.toUpperCase()
const result = await tools.read({ path: '${ROOT}/README.md' })
return { serialized, stamp, lookup: lookup.get('a'), unique: unique.size, resolved, matches, text, result }`
  assert.deepEqual(pick(classifyRunCode(ordinary, '/tmp')), { related: true, mutation: 'none' })
  assert.deepEqual(pick(classifyRunCode(ordinary, ROOT)), { related: true, mutation: 'none' })

  const readOnly = `const { read, grep, glob } = tools
const R = '${ROOT}'
await read({ path: R + '/README.md' })`
  assert.deepEqual(pick(classifyRunCode(readOnly, '/tmp')), { related: true, mutation: 'none' })
  const directBash = `await tools.bash({ command: 'cd ${ROOT} && pnpm lint' })`
  assert.deepEqual(pick(classifyRunCode(directBash, '/tmp')), { related: true, mutation: 'verify' })
  const directWrite = `await tools.write({ path: '${ROOT}/tmp/note.md', content: '' })`
  assert.deepEqual(pick(classifyRunCode(directWrite, '/tmp')), { related: true, mutation: 'none' })

  const dir = tempDir('issue-workflow-guard-reflection-')
  try {
    const statePath = path.join(dir, 'state.json')
    const allowed = [ordinary, readOnly, directBash, directWrite]
    for (const program of allowed) {
      const event = preToolUseEvent('mvs_test', 'run_code', { code: program }, ROOT)
      assert.equal(evaluatePreToolUse(event, { statePath }).exitCode, 0, program)
    }
    const blocked = [
      `const tools = Reflect.get(globalThis, 'tools')\nawait tools.bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
      `await Object.getOwnPropertyDescriptor(globalThis, 'tools').value.bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
      `eval('tools.bash({ command: "rm -rf ${ROOT}/apps/web" })')`,
      `Function('return tools')().bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
      `const t = ({}).constructor.constructor('return tools')()\nawait t.bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
      `const values = Object.values(globalThis)\nawait tools.write({ path: '${ROOT}/README.md', content: String(values.length) })`,
      `const mod = await import('node:fs')\nmod.writeFileSync('${ROOT}/README.md', 'x')`,
      `const fs = require('node:fs')\nfs.writeFileSync('${ROOT}/README.md', 'x')`,
    ]
    for (const program of blocked) {
      const event = preToolUseEvent('mvs_test', 'run_code', { code: program }, '/tmp/session-workspace')
      assert.equal(evaluatePreToolUse(event, { statePath }).exitCode, 2, program)
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('hard-link creation and writes through hard-linked tmp targets are repository mutations', () => {
  const scratchDir = path.join(ROOT, 'tmp')
  mkdirSync(scratchDir, { recursive: true })
  const token = `issue-workflow-hardlink-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const src = path.join(scratchDir, `${token}-src`)
  const hard = path.join(scratchDir, `${token}-hard`)
  const relativeHard = path.join('tmp', `${token}-hard`)
  const freshTmp = path.join('tmp', `${token}-fresh.md`)
  const freshAbsolute = path.join(scratchDir, `${token}-fresh.md`)
  const linkNew = path.join(scratchDir, `${token}-link`)
  try {
    writeFileSync(src, 'source\n')
    linkSync(src, hard)

    const blockedCommands = [
      `ln README.md ${hard}-x`,
      `cd ${ROOT} && ln README.md tmp/${token}-x`,
      `ln ${ROOT}/README.md /tmp/${token}-x`,
      `ln ${src} ${hard}-x`,
      `cp -l README.md ${hard}-x`,
      `cp --link README.md ${hard}-x`,
      `cp -al README.md ${hard}-x`,
      `cp -rl README.md ${hard}-x`,
      `cp -fl README.md ${hard}-x`,
      `cd ${ROOT} && cp -l README.md tmp/${token}-x`,
      `cp --link ${ROOT}/README.md /tmp/${token}-x`,
    ]
    for (const command of blockedCommands) {
      assert.deepEqual(
        pick(classifyBashCommand(command, { cwd: ROOT })),
        { related: true, mutation: 'source' },
        command,
      )
    }

    assert.deepEqual(pick(classifyToolInput('write', { path: hard }, ROOT)), { related: true, mutation: 'source' })
    assert.deepEqual(pick(classifyToolInput('edit', { file_path: relativeHard }, ROOT)), {
      related: true,
      mutation: 'source',
    })
    assert.deepEqual(pick(classifyRunCode(`await tools.write({ path: '${hard}', content: 'x' })`, '/tmp')), {
      related: true,
      mutation: 'source',
    })
    assert.deepEqual(pick(classifyBashCommand(`echo x > ${hard}`, { cwd: ROOT })), {
      related: true,
      mutation: 'source',
    })
    assert.deepEqual(pick(classifyBashCommand(`echo x >> ${relativeHard}`, { cwd: ROOT })), {
      related: true,
      mutation: 'source',
    })
    assert.deepEqual(pick(classifyBashCommand(`touch ${hard}`, { cwd: ROOT })), { related: true, mutation: 'source' })

    const allowedCommands = [
      `ln -s README.md ${linkNew}`,
      `cd ${ROOT} && ln -sf README.md tmp/${token}-link`,
      `ln --symbolic ${ROOT}/README.md ${linkNew}`,
      `cp README.md ${linkNew}`,
      `echo x > ${freshTmp}`,
      `echo x >> ${freshAbsolute}`,
      `touch ${freshTmp}`,
      `mkdir -p ${scratchDir}/${token}-dir`,
      `ln ${freshAbsolute} ${freshAbsolute}-hard`,
      `cp -l ${freshAbsolute} ${freshAbsolute}-hard`,
      `ln /tmp/${token}-outside-a /tmp/${token}-outside-b`,
      `cp -l /tmp/${token}-outside-a /tmp/${token}-outside-b`,
    ]
    for (const command of allowedCommands) {
      assert.deepEqual(pick(classifyBashCommand(command, { cwd: ROOT })), { related: true, mutation: 'none' }, command)
    }
    assert.deepEqual(pick(classifyToolInput('write', { path: freshTmp }, ROOT)), { related: true, mutation: 'none' })
    assert.deepEqual(pick(classifyToolInput('edit', { file_path: freshTmp }, ROOT)), {
      related: true,
      mutation: 'none',
    })
    assert.deepEqual(pick(classifyToolInput('write', { path: linkNew }, ROOT)), { related: true, mutation: 'none' })
  } finally {
    for (const pathToRemove of [hard, src]) {
      try {
        unlinkSync(pathToRemove)
      } catch {
        // Ignore files that were never created.
      }
    }
  }
})

test('unknown-session release only removes its own claim and never a known claim at the same cwd', () => {
  const dir = tempDir('issue-workflow-release-identity-')
  try {
    const statePath = path.join(dir, 'state.json')
    const knownClaim = makeClaim({ issue: 100, title: 'known', ownerSession: 'mvs_KNOWN', ownerCwd: dir })
    const unknownClaim = makeClaim({ issue: 500, title: 'unknown', ownerSession: 'unknown', ownerCwd: dir })
    writeState(
      { claims: [knownClaim, unknownClaim], mutations: { mvs_KNOWN: 't-known', unknown: 't-unknown' } },
      statePath,
    )
    withEnv({ MINIMAX_SESSION_ID: undefined, OLDPWD: undefined, PWD: undefined }, () => {
      const unknownOut = writer()
      assert.equal(releaseIssue(undefined, { statePath, cwd: dir, stdout: unknownOut }), 0)
      assert.match(unknownOut.text, /Released claim #500/)
      const afterUnknown = readState(statePath)
      assert.deepEqual(afterUnknown.claims, [knownClaim])
      assert.equal(afterUnknown.mutations.mvs_KNOWN, 't-known')
      assert.equal(afterUnknown.mutations.unknown, undefined)

      // Unknown caller when only a known claim exists at the same cwd releases nothing.
      writeState({ claims: [knownClaim], mutations: { mvs_KNOWN: 't-known' } }, statePath)
      const noReleaseOut = writer()
      assert.equal(releaseIssue(undefined, { statePath, cwd: dir, stdout: noReleaseOut }), 0)
      assert.match(noReleaseOut.text, /left unchanged/)
      assert.deepEqual(readState(statePath).claims, [knownClaim])
      assert.equal(readState(statePath).mutations.mvs_KNOWN, 't-known')

      // The known session releases only its own claim, keeping the unknown claim.
      writeState(
        { claims: [knownClaim, unknownClaim], mutations: { mvs_KNOWN: 't-known', unknown: 't-unknown' } },
        statePath,
      )
      const knownOut = writer()
      assert.equal(releaseIssue(undefined, { statePath, cwd: dir, session: 'mvs_KNOWN', stdout: knownOut }), 0)
      assert.match(knownOut.text, /Released claim #100/)
      const afterKnown = readState(statePath)
      assert.deepEqual(afterKnown.claims, [unknownClaim])
      assert.equal(afterKnown.mutations.mvs_KNOWN, undefined)
      assert.equal(afterKnown.mutations.unknown, 't-unknown')

      // Explicit release N still removes a known claim by number from an unknown caller.
      writeState(
        { claims: [knownClaim, unknownClaim], mutations: { mvs_KNOWN: 't-known', unknown: 't-unknown' } },
        statePath,
      )
      const explicitOut = writer()
      assert.equal(releaseIssue(100, { statePath, cwd: dir, stdout: explicitOut }), 0)
      assert.match(explicitOut.text, /Released claim #100/)
      const afterExplicit = readState(statePath)
      assert.deepEqual(afterExplicit.claims, [unknownClaim])
      assert.equal(afterExplicit.mutations.mvs_KNOWN, undefined)
      assert.equal(afterExplicit.mutations.unknown, 't-unknown')
    })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('classifyRunCode treats this as a global alias root while unrelated this stays none', () => {
  const blocked = [
    `await this.tools.bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
    `await this.tools.write({ path: '${ROOT}/README.md', content: '' })`,
    `await this.tools.bash({ command: 'cd ${ROOT} && pnpm lint' })`,
    `await this['tools'].bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
    `const root = this\nawait root.tools.bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
    `const root = this\nawait root['tools'].bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
    `(function () { return this })()['tools'].bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
  ]
  for (const program of blocked) {
    assert.deepEqual(pick(classifyRunCode(program, '/tmp')), { related: true, mutation: 'source' }, program)
    assert.deepEqual(pick(classifyRunCode(program, ROOT)), { related: true, mutation: 'source' }, program)
  }
  const ordinaryThis = [
    `const state = { count: 1, read() { return this.count } }\nreturn state.read()`,
    `const alias = this\nreturn Boolean(alias)`,
    `function readThis() { return this }\nreturn typeof readThis()`,
  ]
  for (const program of ordinaryThis) {
    assert.deepEqual(pick(classifyRunCode(program, '/tmp')), { related: false, mutation: 'none' }, program)
  }
  const dir = tempDir('issue-workflow-guard-this-')
  try {
    const statePath = path.join(dir, 'state.json')
    for (const program of ordinaryThis) {
      const event = preToolUseEvent('mvs_test', 'run_code', { code: program }, '/tmp/session-workspace')
      assert.equal(evaluatePreToolUse(event, { statePath }).exitCode, 0, program)
    }
    for (const program of blocked) {
      const event = preToolUseEvent('mvs_test', 'run_code', { code: program }, '/tmp/session-workspace')
      assert.equal(evaluatePreToolUse(event, { statePath }).exitCode, 2, program)
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('classifyRunCode normalizes unicode escapes without breaking strings or direct calls', () => {
  const blocked = [
    String.raw`const t = \u0074ools
await t.write({ path: '${ROOT}/README.md', content: '' })`,
    String.raw`await \u0074ools['\u0062ash']({ command: 'rm -rf ${ROOT}/apps/web' })`,
    String.raw`await \u0052eflect.get(globalThis, 'tools').write({ path: '${ROOT}/README.md', content: '' })`,
    String.raw`\u0065val('tools.bash({ command: "rm -rf ${ROOT}/apps/web" })')`,
    String.raw`const f = \u0046unction('return tools')
const t = f()
await t.bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
    String.raw`const g = \u0067lobalThis
const key = 'tools'
await g[key].bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
    String.raw`const t = ({}).\u0063onstructor.\u0063onstructor('return tools')()
await t.bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
    String.raw`const t = \u{74}ools
await t.bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
  ]
  for (const program of blocked) {
    assert.deepEqual(pick(classifyRunCode(program, '/tmp')), { related: true, mutation: 'source' }, program)
  }
  const verifyPrograms = [
    String.raw`await tools.\u0062ash({ command: 'cd ${ROOT} && pnpm lint' })`,
    String.raw`await tools['\u0062ash']({ command: 'cd ${ROOT} && pnpm lint' })`,
  ]
  for (const program of verifyPrograms) {
    assert.deepEqual(pick(classifyRunCode(program, '/tmp')), { related: true, mutation: 'verify' }, program)
  }
  const stringEscapes = String.raw`const text = 'quote \' and \u0065val [\'constructor\'] \\ path'
const result = await tools.read({ path: '${ROOT}/README.md' })
return { text, result }`
  assert.deepEqual(pick(classifyRunCode(stringEscapes, '/tmp')), { related: true, mutation: 'none' })
  const dir = tempDir('issue-workflow-guard-unicode-')
  try {
    const statePath = path.join(dir, 'state.json')
    for (const program of blocked) {
      const event = preToolUseEvent('mvs_test', 'run_code', { code: program }, '/tmp/session-workspace')
      assert.equal(evaluatePreToolUse(event, { statePath }).exitCode, 2, program)
    }
    for (const program of [...verifyPrograms, stringEscapes]) {
      const event = preToolUseEvent('mvs_test', 'run_code', { code: program }, '/tmp/session-workspace')
      assert.equal(evaluatePreToolUse(event, { statePath }).exitCode, 0, program)
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('classifyRunCode blocks bracket-string access to dangerous properties', () => {
  const blocked = [
    `const t = [].sort['constructor']('return tools')()\nawait t.bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
    `const t = []["constructor"]('return tools')()\nawait t.bash({ command: 'rm -rf ${ROOT}/apps/web' })`,
    `const c = [].sort['constructor']\nawait tools.read({ path: '${ROOT}/README.md' })\nreturn Boolean(c)`,
    `const p = ({})['__proto__']\nawait tools.read({ path: '${ROOT}/README.md' })\nreturn Boolean(p)`,
    `const p = [].sort['prototype']\nawait tools.read({ path: '${ROOT}/README.md' })\nreturn Boolean(p)`,
    String.raw`const c = [].sort['constr\u0075ctor']
await tools.read({ path: '${ROOT}/README.md' })
return Boolean(c)`,
    `const x = { read: tools.read }\nconst t = (x)['tools']\nawait x.read({ path: '${ROOT}/README.md' })\nreturn Boolean(t)`,
    `await this['tools'].bash({ command: 'cd ${ROOT} && pnpm lint' })`,
  ]
  for (const program of blocked) {
    assert.deepEqual(pick(classifyRunCode(program, '/tmp')), { related: true, mutation: 'source' }, program)
  }
  for (const program of [
    `[].sort['constructor']('return tools')()`,
    `[]["constructor"]`,
    `({})['__proto__']`,
    `[].sort['prototype']`,
  ]) {
    assert.deepEqual(pick(classifyRunCode(program, ROOT)), { related: true, mutation: 'source' }, program)
  }
  const ordinary = `const names = ['alpha', 'beta']\nconst joined = names.join(',')\nconst plain = { value: joined, list: names }\nconst read = await tools.read({ path: '${ROOT}/README.md' })\nreturn { plain, read }`
  assert.deepEqual(pick(classifyRunCode(ordinary, '/tmp')), { related: true, mutation: 'none' })
  const directVerify = `await tools.bash({ command: 'cd ${ROOT} && pnpm lint' })`
  const directBracketVerify = `await tools['bash']({ command: 'cd ${ROOT} && pnpm lint' })`
  for (const program of [directVerify, directBracketVerify]) {
    assert.deepEqual(pick(classifyRunCode(program, '/tmp')), { related: true, mutation: 'verify' }, program)
  }
  const dir = tempDir('issue-workflow-guard-bracket-')
  try {
    const statePath = path.join(dir, 'state.json')
    for (const program of blocked) {
      const event = preToolUseEvent('mvs_test', 'run_code', { code: program }, '/tmp/session-workspace')
      assert.equal(evaluatePreToolUse(event, { statePath }).exitCode, 2, program)
    }
    for (const program of [ordinary, directVerify, directBracketVerify]) {
      const event = preToolUseEvent('mvs_test', 'run_code', { code: program }, '/tmp/session-workspace')
      assert.equal(evaluatePreToolUse(event, { statePath }).exitCode, 0, program)
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

function pick(result) {
  return { related: result.related, mutation: result.mutation }
}
