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
6. Close the parent after every child is closed, release the claim, and report
   to the user.

When the active claim is `orchestrated` (a parent with two or more open linked
children), the orchestrator must not edit repository files directly: the
PreToolUse hook blocks its direct source edits. It stays allowed to delegate via
`task`, run git commands (`git add`, `git commit`, `git push`), run `gh` issue
commands, run `node scripts/issue.mjs ...`, run verification commands, and write
scratch files under `tmp/`.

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
which `node scripts/issue.mjs release` clears the claim.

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
   replaces any previous claim, and writes `tmp/issue-workflow/state.json`. A
   claimed parent with two or more open linked children runs in `orchestrated`
   mode; a single issue, a directly claimed child, or a parent with fewer than
   two open children runs in `solo` mode. The session id is resolved from
   `--session <id>`, then `MINIMAX_SESSION_ID`, then `PWD`/`OLDPWD` (or the
   working directory) matching `/sessions/<mvs_id>/workspace`.
4. **Delegate one `task` worker per child issue.** In `orchestrated` mode the
   orchestrator spawns one worker per child using the `task` tool with
   `agent_name: "worker"`. The prompt must be self-contained: the worker has a
   fresh context and never sees the orchestrator's conversation. Every worker
   prompt names the child issue number, the parent issue number, and the child's
   write set, and instructs the worker to read `gh issue view <N>`, stay inside
   the write set, run the verification commands, comment evidence on the issue,
   and not commit, push, or close. Use the template in Section 7.1.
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
   summary evidence comment, run `node scripts/issue.mjs release`, and report to
   the user with issue numbers, commit SHAs, and CI results.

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
requires for `worker` tasks.

## 8. Recovery after compaction

- Durable state is the GitHub issue tree plus the active claim in
  `tmp/issue-workflow/state.json`. Chat history, summaries, and model memory are
  not requirements.
- After a context compaction or in a new session, before continuing:
  1. Run `node scripts/issue.mjs status` to see the active claim, its issue,
     parent, mode, and owning session; if there is no claim, run
     `gh issue list --state open`.
  2. Run `gh issue view <active-issue>` to re-read the parent or single issue
     body.
  3. Run `gh issue view <child>` for the active child and every remaining child
     issue; the requirements and acceptance criteria come from these bodies.
  4. Run `git status` and `git diff` to see what uncommitted work exists.
- Never rely on chat memory for requirements. If the user's original wording
  seems missing or altered, re-read `## Original request` on the parent issue.
- A worker resumed after compaction re-reads its child and parent issues first
  with `gh issue view` before editing anything.
- If the active claim belongs to another session, do not take over its work;
  check the issue for progress or wait for it to be released.

## 9. Workflow CLI

`scripts/issue.mjs` is a dependency-free Node 24 ESM CLI that reads GitHub
through the authenticated `gh` CLI and keeps the active claim in gitignored
scratch state.

| Command                              | Behavior                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `node scripts/issue.mjs check <N>`   | Lints issue `<N>`'s body. A parent needs `## Original request` (at least 40 characters), `## Goal`, `## Non-goals`, `## Acceptance criteria` (at least one `- [ ]`), and `## Child issues` (at least one `#<number>`). A child needs `## Context`, `## Scope` (containing `In:`, `Out:`, and `Write set:`), `## Acceptance criteria` (at least one `- [ ]`), and `## Verification` (at least one `- [ ]`). Exits non-zero and lists the missing requirements on failure.                                                                                                                                                                                                                                                                                                         |
| `node scripts/issue.mjs claim <N>`   | Refuses closed issues and runs `check <N>`. For a parent, requires at least one real linked GitHub sub-issue, validates every open child with the child rules, and sets mode `orchestrated` when there are two or more open linked children, otherwise `solo`. A standalone issue or a child claimed directly is `solo`. Replaces any previous claim. Writes state atomically on success; on failure exits non-zero with actionable messages and leaves state untouched. Session id comes from `--session <id>`, then `MINIMAX_SESSION_ID`, then `PWD`/`OLDPWD` matching `/sessions/<mvs_id>/workspace`. `ownerCwd` is stored as the session workspace `/Users/max/.minimax/sessions/<mvs_id>/workspace` when the session id was auto-detected, otherwise the current directory. |
| `node scripts/issue.mjs release [N]` | Clears the active claim (matching `<N>` when given).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `node scripts/issue.mjs status`      | Prints the active claim (issue, parent, mode, owner session, timestamps), or says there is no active claim.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `node scripts/issue.mjs help`        | Prints usage.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |

State lives in `tmp/issue-workflow/state.json`. It is gitignored scratch: do not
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

| Event              | Matcher                                     | Behavior                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------------ | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SessionStart`     | —                                           | Always prints the short workflow reminder on stdout as plain text (exit 0; the runtime injects it as model context), plus the active claim summary when a claim exists.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `UserPromptSubmit` | —                                           | Emits only the active claim summary (issue, title, mode, session, children) on stdout as plain text (exit 0; injected as model context) when a claim exists; stays silent when there is no claim.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `PreToolUse`       | `run_code`, `bash`, `write`, `edit`, `task` | Without a claim, blocks repository source mutations and git integration (`git add`/`commit`/`push`), but allows read-only commands, `gh` issue/PR operations, `node scripts/issue.mjs ...`, verification commands (`pnpm lint`/`test`/`build`, `node --test`, `node scripts/check-*.mjs`, `node scripts/generate-mdx.mjs`, `go test`/`vet`/`build`, `bash -n`), and scratch writes under `tmp/`. With a claim in `orchestrated` mode, blocks the claiming orchestrator's direct source edits, forcing `task` delegation, while allowing `task` delegation, git integration, `gh` issue commands, `node scripts/issue.mjs ...`, and verification commands. Requires a `#<number>` reference in the prompt of `task` calls with `agent_name: "worker"`. Treats only writes and commands touching `tmp/` or the session scratch workspace as free. |
| `PostToolUse`      | `run_code`, `bash`, `write`, `edit`         | Records which session performed an allowed repository mutation, so `Stop` can detect unfinished work.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `SubagentStart`    | `worker`                                    | When a claim is active, emits JSON `{"hookSpecificOutput":{"hookEventName":"SubagentStart","additionalContext":"..."}}` carrying the worker contract reminder.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `Stop`             | —                                           | Nudges once (blocks the stop with an explanatory message; never when `stop_hook_active` is `true`) if this session mutated the repository under an unfinished claim and the working tree is dirty or the claim was not released.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |

Output contract: `SessionStart` and `UserPromptSubmit` print plain text to
stdout and exit 0; the runtime injects that text as model context. Only
`SubagentStart` emits JSON, in the form
`{"hookSpecificOutput":{"hookEventName":"SubagentStart","additionalContext":"..."}}`.
The reminder and claim text is short Chinese, like other agent-facing hook
messages, while repository documentation stays English.

PreToolUse classification details:

- Native `write` and `edit` calls are classified by path fields (`path`,
  `file_path`).
- Native `bash` calls are classified by command text.
- `run_code` (PTC) is inspected for `tools.write` and `tools.edit` path
  arguments and `tools.bash` command strings; unresolved writes are treated as
  mutations.
- Read-only commands (`ls`, `cat`, `rg`, `git status`, `git log`, `git diff`,
  `git show`, `git branch`, `gh issue view`/`list`/`search`,
  `node scripts/issue.mjs ...`, and similar) are never blocked, with or without
  a claim.
- Owner matching: `session_id` is compared first and takes precedence; the
  `ownerCwd` fallback applies only when either side lacks a real session id.
  PreToolUse payloads carrying `agent_id` or `agent_type` are sub-agent calls
  and are never the claiming owner. `ownerCwd` is the session workspace
  (`/Users/max/.minimax/sessions/<mvs_id>/workspace`) when the session id was
  auto-detected at claim time, otherwise the directory `claim` ran from.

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
