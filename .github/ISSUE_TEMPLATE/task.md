---
name: Task
about: A scoped, verifiable child issue in the issue-first workflow
labels: enhancement
---

Read the workflow contract in [docs/issue-workflow.md](../../docs/issue-workflow.md) first. Before running `node scripts/issue.mjs check <N>`, replace every placeholder with real content: `## Context`, `## Scope` (`In:`, `Out:`, `Write set:`), `## Acceptance criteria` (at least one `- [ ]` checkbox), and `## Verification` (at least one `- [ ]` checkbox) are required; `## Dependencies` is optional.

## Context

Part of #<parent>. Why this change is needed.

Parent: #<parent>

## Scope

- In:
  -
- Out:
  -
- Write set:
  -

## Acceptance criteria

- [ ]

## Verification

- [ ] `pnpm lint`
- [ ] `pnpm test`
- [ ] `pnpm build`
- [ ] Visual checks (desktop/mobile, dark/light) when relevant

## Dependencies

None.
