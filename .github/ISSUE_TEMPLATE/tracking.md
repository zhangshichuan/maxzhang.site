---
name: Tracking
about: A parent tracking issue for a multi-issue change
labels: tracking
---

Read the workflow contract in [docs/issue-workflow.md](../../docs/issue-workflow.md) first. Before running `node scripts/issue.mjs check <N>`, replace every placeholder with real content: `## Original request` needs at least 40 characters of the user's verbatim words, `## Child issues` needs real linked `#<number>` entries, and `## Acceptance criteria` needs at least one `- [ ]` checkbox.

## Original request

> <verbatim request>

## Goal

## Non-goals

-

## Acceptance criteria

- [ ]

## Child issues

Create each child with `gh issue create ... --parent <this-issue>` so GitHub links it as a real sub-issue, then list it here:

- [ ] #<number> <title>
