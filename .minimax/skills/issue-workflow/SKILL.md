---
name: issue-workflow
description: Applies to any change to maxzhang.site — feature, bug fix, refactor, docs, CI, config, dependency, or content edit. Triggers when modifying repository files, creating or claiming issues, delegating child issues to workers, committing, pushing, or closing issues.
---

# Issue-First Workflow for maxzhang.site

Every repository change must follow the normative contract in
[docs/issue-workflow.md](../../../docs/issue-workflow.md). If `git status`
would show anything outside `tmp/`, an issue tree must exist first.

## 1. Create the issue tree

- Draft bodies under `tmp/issue-workflow/`.
- Parent tracking issue (`--label tracking`): `## Original request` (the user's
  wording verbatim, never paraphrased), `## Goal`, `## Non-goals`,
  `## Acceptance criteria`, and `## Child issues`.
- One child issue per change, created with `gh issue create --parent <parent>`
  so GitHub records a real sub-issue link, using `## Context`, `## Scope`
  (`In:`, `Out:`, `Write set:`), `## Acceptance criteria`, and
  `## Verification`.

## 2. Validate and claim

```bash
node scripts/issue.mjs check <N>     # lint the parent and every child
node scripts/issue.mjs claim <N>     # writes tmp/issue-workflow/state.json
node scripts/issue.mjs status
node scripts/issue.mjs release [N]   # only after the issue is closed
```

## 3. Execute

- **Orchestrated mode** (parent claimed with two or more open children): the
  orchestrator must not edit repository files directly. After claim, delegate
  every child with the `task` tool, `agent_name: "worker"`. The prompt must be
  self-contained, name `#<child>` and `#<parent>`, include the write set, and
  tell the worker to run `gh issue view <child>`.
- **Workers**: read `gh issue view <child>` and the parent first, edit only the
  child's `Write set`, run every `## Verification` command, comment evidence
  with `gh issue comment <child>`, never commit, push, close issues, or
  delegate, and return a concise report.
- **Orchestrator**: review each worker diff, independently run the verification
  commands, commit only the child's files with a Conventional Commit subject
  and `Closes #<N>` in the body, push to `main`, watch CI, comment evidence,
  close the child, then close the parent and run
  `node scripts/issue.mjs release`.
- **Solo mode** (single issue or directly claimed child): implement directly,
  verify, commit with `Closes #<N>`, push, close with evidence, and release.

## 4. Enforcement

- MiniMax Code hooks (`.minimax/hooks.json` → `scripts/issue-guard.mjs`) block
  repository mutations without an active claim and force delegation in
  orchestrated mode.
- `.husky/commit-msg` runs commitlint and `scripts/check-issue-commits.mjs`;
  every non-exempt commit needs `Closes|Fixes|Resolves|Refs #<n>`.
- The CI `verify` job repeats the commit-range check and blocks deploy on
  failure.
- Never bypass a guard (`git commit --no-verify`, disabling hooks). Fix the
  workflow state instead: claim or re-claim the issue, narrow the change to the
  write set, or delegate to a worker.

## Reference

- Normative contract: [docs/issue-workflow.md](../../../docs/issue-workflow.md)
- Issue templates: `.github/ISSUE_TEMPLATE/tracking.md`, `.github/ISSUE_TEMPLATE/task.md`
