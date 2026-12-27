# Issue-First Multi-Agent Workflow

This document is the normative contract for every change to maxzhang.site. It
defines when a GitHub issue is required, the issue tree and its body schema, the
definition of ready and done, how an orchestrator delegates work to isolated
worker sub-agents, how to recover after context compaction, the workflow CLI,
and the enforcement layers that make skipping the workflow fail.

Related files: [AGENTS.md](../AGENTS.md) (short enforceable summary),
[README.md](../README.md) (contributor entry point), the issue templates
[tracking.md](../.github/ISSUE_TEMPLATE/tracking.md) (parent) and
[task.md](../.github/ISSUE_TEMPLATE/task.md) (child), and the enforcement
files `.husky/commit-msg`, `.github/workflows/deploy.yml`, `.minimax/hooks.json`,
and `~/.minimax/hooks.json`.

## 1. Principles

- **The issue tree is the durable source of truth; the conversation is
  disposable.** Model context is compacted and sessions end. Anything written in
  a GitHub issue survives; anything only in chat does not.
- **Every repository modification starts with issues.** A feature, bug fix,
  refactor, doc update, CI change, dependency bump, config change, or content
  edit all follow this workflow. The issue is written before the work, never
  copied from the commit afterwards.
- **Verbatim requirements live in the parent issue.** The user's original words
  are kept in `## Original request` and are never paraphrased, summarized, or
  translated. Workers read the issues, not a summary of them.
- **One child issue is one isolated context.** Each child is implemented by a
  fresh worker sub-agent with a bounded write set, so quality does not depend on
  one context surviving a long multi-part request.
- **Enforcement is external.** MiniMax Code hooks, the git hook, and CI hold
  the workflow in place; it does not rely on memory or goodwill. Skipping the
  workflow makes repository mutation or deployment fail.

## 2. When an issue is required

| Situation                                                                                                 | Issue required?                                                                  |
| --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Any repository modification: feature, bug fix, refactor, docs, CI, config, dependency, design, or content | Yes — create the issue tree before editing                                       |
| A request containing two or more changes                                                                  | Yes — a parent tracking issue with one linked child issue per change             |
| A single small change (one file or one focused slice)                                                     | Yes — a single issue that satisfies the child schema, claimed directly as `solo` |
| A question, a pure explanation, or read-only investigation                                                | No                                                                               |
| Scratch files under `tmp/` or the session scratch workspace                                               | No                                                                               |

Rule of thumb: if `git status` would show a change outside `tmp/`, an issue
must exist first. When in doubt, create an issue.

## 3. Roles

### 3.1 Orchestrator

The main (root) session. It owns the workflow from request to close:

1. Intake the request and perform read-only exploration only.
2. Create the parent tracking issue and the linked child issues.
3. Claim the issue tree with `node scripts/issue.mjs claim <N>`.
4. Delegate each child issue to a `task` worker sub-agent with a self-contained
   prompt.
5. Review each returned diff, independently verify it, commit and push only the
   child's files, watch CI, and close the child with evidence.
6. Close the parent after every child is closed, release its claim, and report
   to the user.

Claims are per session. When this session's claim is `orchestrated` (a parent
with two or more open linked children), the orchestrator must not edit
repository files directly: the PreToolUse hook blocks its direct source edits.
It stays allowed to delegate via `task`, run git commands (`git add`,
`git commit`, `git push`), run `gh` issue commands, run
`node scripts/issue.mjs ...`, run verification commands, and write scratch
files under `tmp/`. Each owner session is gated only by its own claim.

### 3.2 Worker sub-agent

One worker is spawned per child issue, with a fresh context and no access to the
orchestrator's chat history. A worker:

- First runs `gh issue view <child>` and `gh issue view <parent>` and treats the
  issue bodies as the contract.
- Works only inside the child's `## Scope` → `Write set`. If a required change
  falls outside it, the worker stops and reports the gap instead of widening
  scope.
- Makes the smallest coherent change that satisfies the acceptance criteria and
  follows existing repository conventions.
- Runs every command in the child's `## Verification` section and records the
  real results.
- Comments evidence on the issue: files changed, validation run, observed
  results, assumptions, and blockers.
- Never runs `git add`, `git commit`, `git push`, opens or merges pull requests,
  or closes issues. Integration belongs to the orchestrator.
- Never delegates further and never contacts the user; it returns its report to
  the orchestrator.

### 3.3 Verifier

A fresh, read-only reviewer that checks the acceptance criteria against the
actual diff and verification evidence. The verifier makes no edits; it reports
pass or fail per criterion with `file_path:line` references and observed command
output. Use the built-in `verifier` sub-agent for risky or multi-file changes;
for small changes the orchestrator may verify directly, but it must still run
the verification commands itself. A worker's own report is not verification.

## 4. Issue tree

A change is represented by an issue tree: one parent tracking issue plus child
issues linked as **real GitHub sub-issues**. A plain `#<number>` mention in a
body is only a reference; the link must exist in GitHub's sub-issue
relationship, created with `gh issue create ... --parent <parent>`.

- Parent label: `tracking`.
- Child labels: the default set, for example `enhancement` or `documentation`
  (or `bug`).
- `node scripts/issue.mjs check <N>` treats an issue as a parent when it has
  linked sub-issues or the `tracking` label; otherwise it lints it as a child.
- Heading matching accepts `##` or `###` and is case-insensitive. Use the exact
  `##` headings below so humans and the linter agree.

### 4.1 Parent tracking issue body schema

| Heading                  | Required | Rule                                                                                                                                               |
| ------------------------ | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `## Original request`    | Yes      | The user's words verbatim, typically a blockquote with date and session noted; at least 40 characters. Never paraphrase, translate, or tidy it up. |
| `## Goal`                | Yes      | The outcome the batch delivers, in one paragraph.                                                                                                  |
| `## Non-goals`           | Yes      | Explicit exclusions so scope does not creep.                                                                                                       |
| `## Acceptance criteria` | Yes      | At least one `- [ ]` checkbox; testable end-state criteria. Every item must be covered by at least one child.                                      |
| `## Child issues`        | Yes      | A `- [ ] #<number> <title>` checklist naming every child issue. Every listed issue must be a real linked sub-issue.                                |

### 4.2 Child issue body schema

| Heading                  | Required | Rule                                                                                              |
| ------------------------ | -------- | ------------------------------------------------------------------------------------------------- |
| `## Context`             | Yes      | Why the change is needed and the parent link (`Part of #<parent>`, `Parent: #<parent>`).          |
| `## Scope`               | Yes      | Must contain `In:`, `Out:`, and `Write set:`. `Write set:` lists every path the worker may touch. |
| `## Acceptance criteria` | Yes      | At least one `- [ ]` checkbox; concrete, testable outcomes.                                       |
| `## Verification`        | Yes      | At least one `- [ ]` checkbox; exact commands or checks and what passing means.                   |
| `## Dependencies`        | No       | `None.` or `Depends on #<N>` with a one-line reason.                                              |

### 4.3 Granularity

- Size each child by INVEST: one observable outcome, independently verifiable,
  shippable in one commit or a narrow pull request. If the title needs "and",
  or the change cannot be verified on its own, split it.
- Open design questions become their own time-boxed research child that states
  the timebox and the decision or document it delivers.
- Write sets of concurrently active children must be disjoint; when they cannot
  be, `## Dependencies` must order the children explicitly.

## 5. Definition of Ready

A batch is ready to claim and build only when all of the following hold:

- [ ] The parent issue exists and passes `node scripts/issue.mjs check <parent>`:
      verbatim `## Original request` (at least 40 characters), `## Goal`,
      `## Non-goals`, `## Acceptance criteria`, and `## Child issues`.
- [ ] Every child issue exists, is linked as a real GitHub sub-issue, and passes
      `node scripts/issue.mjs check <child>` (the child schema above).
- [ ] The children collectively cover every parent acceptance criterion; nothing
      in the parent is left without an owner.
- [ ] Write sets are disjoint, or `## Dependencies` orders the children so no
      two active workers touch the same path or shared generated artifact.
- [ ] Open design questions are resolved or split into a time-boxed research
      child; no build child carries an unresolved "how".
- [ ] Each child's `## Verification` commands are concrete and runnable
      locally.

## 6. Definition of Done

A child issue is done only when all of the following hold:

- [ ] Every acceptance criterion checkbox in the issue body is ticked.
- [ ] The verification commands pass, and the exact commands and observed
      results are commented on the issue as evidence.
- [ ] Documentation is updated when behavior or contracts change:
      [DESIGN.md](../DESIGN.md) first for visual work, plus `AGENTS.md`,
      `docs/`, or templates for workflow changes.
- [ ] The work is committed with a Conventional Commit subject
      (`type(scope): summary`) and `Closes #<N>` in the commit body.
- [ ] The commit is pushed to `main` and CI is green (`verify`, plus `go` for
      service changes).
- [ ] The child issue is closed with an evidence comment naming the commit SHA
      and the commands run (if GitHub auto-closed it via `Closes #<N>`, add the
      evidence comment to confirm it).

The parent tracking issue is done only when every child issue is closed and its
own acceptance criteria are checked; it is closed with a summary comment, after
which `node scripts/issue.mjs release` clears the session's claim.

## 7. Multi-agent execution protocol

1. **Intake and read-only exploration.** Read the request and inspect the code
   and docs as needed. No repository writes happen before the claim. Questions
   and pure explanations are answered directly and stop here.
2. **Create the issue tree.** Draft the parent and child bodies under
   `tmp/issue-workflow/` (gitignored), then:
   - create the parent with `--label tracking`;
   - create each child with `--parent <parent>` so GitHub records a real
     sub-issue link;
   - update the parent's `## Child issues` checklist with the real numbers;
   - run `node scripts/issue.mjs check` on the parent and on every child.
3. **Claim.** Run `node scripts/issue.mjs claim <parent-or-single-issue>`.
   `claim` verifies the structure with `check`, validates every open linked
   child of a parent with the child rules, refuses closed or malformed issues,
   and upserts this session's claim in `tmp/issue-workflow/state.json`,
   replacing only this session's previous claim and keeping other sessions'
   claims. A claimed parent with two or more open linked children runs in
   `orchestrated` mode; a single issue, a directly claimed child, or a parent
   with fewer than two open children runs in `solo` mode. The session id is
   resolved from `--session <id>`, then `MINIMAX_SESSION_ID`, then
   `PWD`/`OLDPWD` (or the working directory) matching
   `/sessions/<mvs_id>/workspace`.
4. **Delegate one `task` worker per child issue.** In `orchestrated` mode the
   orchestrator spawns one worker per child using the `task` tool with
   `agent_name: "worker"`. The prompt must be self-contained: the worker has a
   fresh context and never sees the orchestrator's conversation. Every worker
   prompt names the child issue number, the parent issue number, and the child's
   write set, and instructs the worker to read `gh issue view <N>`, stay inside
   the write set, run the verification commands, comment evidence on the issue,
   and not commit, push, or close. The hook requires the prompt's `#<number>`
   reference to be the caller's claimed issue or one of its linked children
   (when the caller owns no claim, any issue referenced by an active claim or
   its children); an unrelated `#<number>` is rejected. Use the template in
   Section 7.1.
5. **Respect dependencies and parallelism.** Parallel workers are allowed only
   when their write sets are disjoint and they share no generated artifact (for
   example `apps/web/src/routeTree.gen.ts`,
   `apps/web/src/features/posts/generated/`, the generated Prisma client, or
   the lockfile). Otherwise run the children in `## Dependencies` order, one
   worker at a time. Never let two workers edit the same path concurrently.
6. **Review and verify independently.** When a worker returns, the orchestrator
   inspects `git status` and the diff to confirm that only the child's write set
   changed, runs the child's `## Verification` commands itself (plus relevant
   repository checks such as `pnpm lint`, `pnpm test`, `pnpm build`,
   `node scripts/check-ai-style.mjs`, or `go test ./...`), and for risky or
   multi-file changes asks a fresh `verifier` sub-agent to check the acceptance
   criteria against the diff. The worker's report alone is not acceptance.
7. **Commit, push, and close the child.** Stage only that child's files, commit,
   push, watch CI, and close the issue with evidence:

   ```bash
   git add <only the files from the child's write set>
   git commit -m "type(scope): summary" -m "Closes #<child>"
   git push origin main
   gh run list --branch main --limit 1
   gh issue comment <child> --body "Verified in <sha>: <commands and results>"
   gh issue close <child> --comment "Verified in <sha> (CI <run-id>)."
   ```

   `Closes #<child>` makes GitHub close the issue when the commit lands on
   `main`; confirm the close and make sure the evidence comment is present
   either way. If CI fails, fix within the same claim and push a follow-up
   commit that references the issue.

8. **Close the parent and release.** Only after every child is closed, tick the
   parent's `## Child issues` and acceptance criteria, close the parent with a
   summary evidence comment, run `node scripts/issue.mjs release` to clear this
   session's claim, and report to the user with issue numbers, commit SHAs, and
   CI results.

A `solo` claim follows the same steps without delegation: the orchestrator
implements the single issue directly, then verifies, commits, pushes, closes
with evidence, and releases. For a multi-child request, every child is still
delegated to a worker even if one worker would have been faster.

### 7.1 Worker prompt template

```text
You are the worker for GitHub issue #<child> (parent #<parent>) in /Users/max/github/maxzhang.site.

The GitHub issue is the source of truth; this prompt only points you at it.
1. First run `gh issue view <child>` and `gh issue view <parent>` and read both bodies completely.
2. Work only on the Write set from the issue: <write-set>. Do not create, edit, or delete any other file. Any scratch files go under tmp/issue-workflow/ only.
3. Read the surrounding code and conventions before changing anything; make the smallest coherent change that satisfies every acceptance criterion. No unrelated refactors, and do not touch files owned by another worker.
4. Run every command in the issue's `## Verification` section and record the real results.
5. Comment evidence on the issue when done:
   gh issue comment <child> --body "Files changed: ... / Verification: ... / Assumptions: ... / Blockers: ..."
6. Do NOT run git add, git commit, git push, open or merge pull requests, or close any issue. The orchestrator integrates, verifies, and closes.
7. Return a concise final report: result, files changed with paths, validation run and observed results, assumptions, and blockers.
```

Spawn it with the `task` tool using `agent_name: "worker"` and the prompt above
filled in. The prompt includes the `#<child>` reference the PreToolUse hook
requires for `worker` tasks: it must be the caller's claimed issue or one of its
children, so replace `#<child>` (and `#<parent>`) with the real numbers from the
issue tree.

## 8. Recovery after compaction

- Durable state is the GitHub issue tree plus the active claims in
  `tmp/issue-workflow/state.json`. Chat history, summaries, and model memory are
  not requirements.
- After a context compaction or in a new session, before continuing:
  1. Run `node scripts/issue.mjs status` to list all active claims (issue,
     parent, mode, owner session, owner cwd, children, timestamps) and find the
     one owned by this session; if there is no claim for this session, run
     `gh issue list --state open`.
  2. Run `gh issue view <active-issue>` to re-read the parent or single issue
     body of this session's claim.
  3. Run `gh issue view <child>` for the active child and every remaining child
     issue; the requirements and acceptance criteria come from these bodies.
  4. Run `git status` and `git diff` to see what uncommitted work exists.
- Never rely on chat memory for requirements. If the user's original wording
  seems missing or altered, re-read `## Original request` on the parent issue.
- A worker resumed after compaction re-reads its child and parent issues first
  with `gh issue view` before editing anything.
- Claims from other sessions are kept independently: do not take over or
  release another session's claim; check its issue for progress or leave it
  alone.

## 9. Workflow CLI

`scripts/issue.mjs` is a dependency-free Node 24 ESM CLI that reads GitHub
through the authenticated `gh` CLI and keeps active claims in gitignored
scratch state, one claim per owning session so concurrent sessions do not
overwrite each other.

| Command                              | Behavior                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `node scripts/issue.mjs check <N>`   | Lints issue `<N>`'s body. A parent needs `## Original request` (at least 40 characters), `## Goal`, `## Non-goals`, `## Acceptance criteria` (at least one `- [ ]`), and `## Child issues` (at least one `#<number>`). A child needs `## Context`, `## Scope` (containing `In:`, `Out:`, and `Write set:`), `## Acceptance criteria` (at least one `- [ ]`), and `## Verification` (at least one `- [ ]`). Exits non-zero and lists the missing requirements on failure.                                                                                                                                                                                                                                                                                                                                                                                                  |
| `node scripts/issue.mjs claim <N>`   | Refuses closed issues and runs `check <N>`. For a parent, requires at least one real linked GitHub sub-issue, validates every open child with the child rules, and sets mode `orchestrated` when there are two or more open linked children, otherwise `solo`. A standalone issue or a child claimed directly is `solo`. Upserts only the calling session's claim, replacing that session's previous claim and keeping other sessions' claims. Writes state atomically on success; on failure exits non-zero with actionable messages and leaves state untouched. Session id comes from `--session <id>`, then `MINIMAX_SESSION_ID`, then `PWD`/`OLDPWD` matching `/sessions/<mvs_id>/workspace`. `ownerCwd` is stored as the session workspace `/Users/max/.minimax/sessions/<mvs_id>/workspace` when the session id was auto-detected, otherwise the current directory. |
| `node scripts/issue.mjs release [N]` | With no argument, releases only the calling session's own claim using strict session identity: the same real session id, or both sides lack a real session id and the cwd matches. An unknown-session caller never releases a known-session claim at the same cwd. With `<N>`, releases the claim matching `<N>`. Other sessions' claims are kept.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `node scripts/issue.mjs status`      | Lists all active claims (issue, parent, mode, owner session, owner cwd, children, timestamps) plus a working-tree summary, or says there is no active claim.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `node scripts/issue.mjs help`        | Prints usage.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |

State lives in `tmp/issue-workflow/state.json`. It holds a list of claims keyed
per owning session plus per-session mutation records; a legacy single-claim
file is migrated automatically when read. It is gitignored scratch: do not
commit it and do not edit it by hand. Use the CLI so claim, release, and status
stay consistent.

## 10. Enforcement layers

The workflow is enforced in depth so skipping it fails even when one layer is
missing:

1. **MiniMax Code hooks** block repository source mutations and git integration
   by an agent without a claim, and force delegation for multi-child work.
2. **Git hook** `.husky/commit-msg` rejects commits that do not reference an
   issue.
3. **CI `verify` job** rejects pushes and pull requests containing commits
   without a compliant issue reference, which blocks image builds and deploy.

### 10.1 MiniMax Code hooks

Hook contract: hooks are configured in two places in MiniMax Code, both
invoking `scripts/issue-guard.mjs`:

- **User hooks:** `~/.minimax/hooks.json` runs the guard for every session on
  this machine. The file needs top-level `"enabled": true` and mode `600`, and
  changes take effect from the next turn. User hooks cover the default session
  workspace, including the `sessions/<mvs_id>/workspace` paths agents run from.
- **Project hooks:** `<repo>/.minimax/hooks.json` runs the same guard. Project
  hooks load only when the conversation's project directory is the repository,
  so they must be turned on in Settings → Hooks → Project; user hooks cover
  sessions whose project directory is elsewhere.

The guard is active only for `/Users/max/github/maxzhang.site` and fails open on
malformed hook input. It reads one JSON payload from stdin and dispatches on
`hook_event_name`:

| Event              | Matcher                                     | Behavior                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------ | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SessionStart`     | —                                           | Always prints the short workflow reminder on stdout as plain text (exit 0; the runtime injects it as model context), plus the active claims summary when any claim exists.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `UserPromptSubmit` | —                                           | Emits only the active claims summary (issue, title, mode, owner session, children) on stdout as plain text (exit 0; injected as model context) when at least one claim exists; stays silent when there is no active claim.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `PreToolUse`       | `run_code`, `bash`, `write`, `edit`, `task` | With no active claim, blocks repository source mutations and git integration (`git add`/`commit`/`push`), but allows read-only commands, `gh` issue/PR operations, `node scripts/issue.mjs ...`, verification commands (`pnpm lint`/`test`/`build`, `node --test` on repo test files, `node scripts/check-*.mjs`, `node apps/web/scripts/generate-mdx.mjs`, `go test`/`vet`/`build`, `bash -n`, and safe `pnpm exec` forms), and scratch writes under `tmp/`. With at least one active claim, a non-owner worker session may edit repository files; an owner session is governed by its own claim, so an `orchestrated` owner's direct source edits are blocked (forcing `task` delegation) while `task` delegation, git integration, `gh` issue commands, `node scripts/issue.mjs ...`, and verification commands stay allowed. A `task` call with `agent_name: "worker"` requires a `#<number>` reference in its prompt naming the caller's claimed issue or one of its children (any active claim's issue or child when the caller owns none), and delegation is blocked when there is no active claim. Treats only writes and commands touching `tmp/` or the session scratch workspace as free. |
| `PostToolUse`      | `run_code`, `bash`, `write`, `edit`         | Records which session performed an allowed repository mutation, so `Stop` can nudge that session's unfinished claim.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `SubagentStart`    | `worker`                                    | When at least one claim is active, emits JSON `{"hookSpecificOutput":{"hookEventName":"SubagentStart","additionalContext":"..."}}` carrying the worker contract reminder.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `Stop`             | —                                           | Nudges once (blocks the stop with an explanatory message; never when `stop_hook_active` is `true`) only when this session recorded its own repository mutation under its own unfinished claim; other sessions' mutations or shared-tree dirtiness alone do not trigger it.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

Output contract: `SessionStart` and `UserPromptSubmit` print plain text to
stdout and exit 0; the runtime injects that text as model context. Only
`SubagentStart` emits JSON, in the form
`{"hookSpecificOutput":{"hookEventName":"SubagentStart","additionalContext":"..."}}`.
The reminder and claim text is short Chinese, like other agent-facing hook
messages, while repository documentation stays English. Hook context and
denial messages list all active claims.

PreToolUse classification details:

- Native `write` and `edit` calls are classified by path fields (`path`,
  `file_path`).
- Native `bash` calls are classified by command text: commands are split into
  segments, and command substitution `$(...)` plus process substitution `<(...)`
  are inspected recursively, so a hidden mutating command inside either is
  classified as a mutation.
- `run_code` (PTC) enforcement is layered. **Static inspection of the
  top-level program (defense in depth):** for repository-related `run_code`,
  the program is inspected for direct `tools.write(...)`, `tools.edit(...)`,
  and `tools.bash(...)` calls, which are classified by their path arguments
  and command strings; safe read-only destructuring of `tools` is recognized.
  Common non-direct, reflection, and dynamic forms are treated as source
  mutations: global-object aliases (`globalThis`, `window`, `self`, `global`,
  `this`), bracket or computed access (including unresolved access to `tools`),
  Unicode-escaped identifiers (`\uXXXX` and `\u{XXXX}` are normalized before
  analysis), `eval` / `Function` / `Reflect`, property descriptors and
  prototype accessors such as `getOwnPropertyDescriptor` and `getPrototypeOf`,
  `constructor` / `prototype` / `__proto__` property access including the
  bracket-string form (for example `[...]['constructor']`), and dynamic
  `import(` or `require(`. Unresolved write paths and unparseable bash commands
  that reference the repository are unresolved mutations. General JavaScript
  obfuscation can still evade static scanning, so this static layer is
  defense-in-depth, not the sole gate. **Authoritative gate:** MiniMax Code
  fires `PreToolUse` for every inner `tools.bash`, `tools.write`, and
  `tools.edit` call made from `run_code`, and each inner call is classified
  independently by the same bash, write, and edit rules above — blocked
  without an active claim, or for an orchestrated owner. This inner-call hook
  behavior is verified live in the current runtime.
- `node --test` counts as verification only with at least one explicit non-flag
  argument, and every such argument must be a repo test file: a path ending in
  `.test.mjs`, `.test.js`, or `.test.ts`, with no `tmp/` segment, no `..`, and
  not an absolute path outside the repository. Zero-argument default discovery
  (`node --test`) and any other target (for example `tmp/evil.test.mjs`) are a
  source mutation. `--test-reporter-destination` is allowed only with the value
  `stdout` or `stderr`; any other destination is a source mutation.
- `pnpm exec` (including `pnpm --filter ... exec`) counts as verification only
  for an explicit safe allowlist, such as `oxlint` without `--fix`,
  `oxfmt --check` without `--write`, `tsc --noEmit`, `vitest run` without
  update flags, `prisma format --check`, or `prisma validate`; every other
  `pnpm exec` form and every `pnpm dlx` form is a source mutation.
- The `pnpm` script forms `test`, `lint`, `build`, `typecheck`, and their
  `:`-suffixed variants (with or without `--filter`) count as verification only
  when no trailing arguments follow the script name. Trailing arguments such as
  `pnpm lint:oxlint --fix`, `pnpm lint:oxfmt --write`, or `pnpm test -u` make
  the command a source mutation.
- Git read-only commands (`git status`, `git log`, `git diff`, `git show`,
  `git grep`, `git branch`, and similar) are never blocked, with two
  exceptions: `git diff`, `git log`, and `git show` with `--output` or `-o`
  are source mutations (`-o` is an output-file option only for those
  subcommands), and `git branch` is read-only only for pure listing forms — a
  positional branch name or a mutating flag such as `-d`, `-D`, `-m`, or `-f`
  makes it a source mutation. `git grep -o` is a read-only option and is never
  blocked.
- Other read-only commands (`ls`, `cat`, `rg`, `gh issue view`/`list`/`search`,
  `node scripts/issue.mjs ...`, and similar) are never blocked, with or without
  a claim.
- Paths are canonicalized (symlinks resolved via the longest existing ancestor)
  before the `tmp/` scratch versus repository-path decision for writes, edits,
  bash mutations, and redirection targets. A symlink under `tmp/` that points
  into the repository is therefore treated as a repository mutation.
- Hard links are treated as repository mutations: `ln` without `-s` and `cp -l`
  or `cp --link` touching repository files are source mutations, and an existing
  `tmp/` target with multiple hard links (`nlink > 1`) is treated as a
  repository path in write, edit, and redirection classification. Symlinks
  remain canonicalized and allowed, as do legitimate `tmp/` writes.
- `ISSUE_WORKFLOW_STATE` (the workflow CLI's state-file override) is allowed
  only as an explicit path under `tmp/` or outside the repository. An override
  that resolves inside the repository outside `tmp/`, or whose value is dynamic
  or otherwise unresolvable, is treated as a source mutation.
- Owner matching: each claim is owned by the session that created it.
  `session_id` is compared first and takes precedence; the `ownerCwd` fallback
  applies only when either side lacks a real session id. PreToolUse payloads
  carrying `agent_id` or `agent_type` are sub-agent calls and are never an
  owner. `ownerCwd` is the session workspace
  (`/Users/max/.minimax/sessions/<mvs_id>/workspace`) when the session id was
  auto-detected at claim time, otherwise the directory `claim` ran from. A
  session that owns no claim is a non-owner worker session.

A blocked tool call exits with status 2 and explains the fix on stderr (usually:
claim the issue, narrow the edit to the write set, or delegate to a worker).

### 10.2 Git hook

Git hook contract: [.husky/commit-msg](../.husky/commit-msg) runs commitlint,
then `node scripts/check-issue-commits.mjs --message-file "$msg_file"`. The
check:

- ignores comment lines;
- exempts `Merge ...` and `Revert "..."` subjects;
- requires at least one issue reference: a `Closes`, `Fixes`, `Resolves`, or
  `Refs` keyword followed by whitespace and `#<n>`, with an optional colon
  before the number (`Closes #5`, `Closes: #5`, `Refs: #5`; case-insensitive).
  Whitespace before `#` is required, so `Closes#5` does not count;
- exits 1 with a clear message when no reference is present.

A local git hook can be skipped with `git commit --no-verify` by a human, which
is why CI repeats the check.

### 10.3 CI `verify` job

CI contract: in [.github/workflows/deploy.yml](../.github/workflows/deploy.yml),
the `verify` job on `push` to `main` and on `pull_request` (skipped for
`workflow_dispatch`) runs a prior step that computes `<base>` and `<head>` from
`github.event_name` — `pull_request` uses
`github.event.pull_request.base.sha` and `github.event.pull_request.head.sha`;
`push` uses `github.event.before` and `github.sha` — then runs
`node scripts/check-issue-commits.mjs --base <base> --head <head>` with the
`issues: read` permission and `GH_TOKEN: ${{ github.token }}`.

- Merge commits, revert commits, bot-authored commits (`dependabot[bot]`, any
  author containing `[bot]`), and empty or zero base SHAs are skipped.
- Every remaining commit must reference an issue in its message.
- Each referenced issue must exist, be an issue rather than a pull request, and
  have been created before the commit's committer date. Citing an issue created
  after the commit fails.
- A failure fails `verify`, and `build-images` and `deploy` depend on `verify`,
  so the push cannot deploy.

The `verify` job's CI tooling test step also runs
`scripts/issue-workflow.test.mjs`, so the CLI, guard, and commit checks are
exercised on every run.

### 10.4 Manual escape and limits

The hooks are guardrails for agents, not a security boundary. A human can still
edit files, run `git commit --no-verify`, or push directly. That does not bypass
the workflow's final gate: CI rejects any non-exempt commit in the range whose
issue reference is missing, points to a nonexistent issue or a pull request, or
cites an issue created after the commit, and the deploy job stays blocked until
the history is fixed (amend or revert, or open the issue and land a compliant
commit).

Agents must not look for or use a bypass flag. If the guard blocks an action
that seems legitimate, the resolution is to claim or re-claim the issue, narrow
the change to the write set, delegate to a worker, or ask the user; never
disable the hooks to skip the workflow.

## 11. Quick reference

```bash
# 1. Create the issue tree (draft bodies under tmp/issue-workflow/ first)
gh issue create --title "..." --body-file tmp/issue-workflow/parent.md --label tracking
gh issue create --title "..." --body-file tmp/issue-workflow/child.md --label enhancement --parent 58
gh issue list --state open

# 2. Validate and claim
node scripts/issue.mjs check 58
node scripts/issue.mjs claim 58
node scripts/issue.mjs status

# 3. Delegate each child with the task tool (agent_name: "worker"), then integrate
git add <child write-set paths>
git commit -m "type(scope): summary" -m "Closes #<child>"
git push origin main
gh run list --branch main --limit 1
gh issue comment <child> --body "Verified in <sha>: <commands and results>"
gh issue close <child> --comment "Verified in <sha> (CI <run-id>)."

# 4. Close the parent last, then release
gh issue close 58 --comment "All children closed: ..."
node scripts/issue.mjs release
```
