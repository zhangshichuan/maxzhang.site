# ADR-0021: Asynchronous AI Moderation with Subtree Hard Delete

Status: accepted

Date: 2026-12-26

## Context

Comments are open on articles, collection works, and cast plates. Spam and abusive comments are rare enough that synchronous review on submit would be wasteful, yet the categories that must not stay in the database are clear: Chinese politics and leaders, sexual content, violence and terrorism, cults, and a small `other` bucket for drugs, gambling, fraud and harassment. Moderation must not block posting or the page response, must cost fractions of a cent per comment, and must remove a blocked thread completely instead of hiding it behind a flag.

The site already has a Go chat service that holds the DeepSeek key and enforces budgets and concurrency. Adding a separate moderation service or language would duplicate credentials, deployment steps, and limits for one short classification call.

## Decision

1. **Queue in the database, same transaction as the comment.** Every comment creates a `CommentModeration` row in the same Prisma transaction as the `Comment`. The row stores status, attempts, `nextAttemptAt`, last error, and timestamps; it does not copy the comment body, so there is a single source of truth and no extra text retention. Posting returns immediately and never waits for moderation. AI-authored comments do not enter the queue.
2. **Background worker in the web process.** A poller every 5 seconds (batch of 4, unref'd timer, one in-flight run per process) claims queued rows atomically with `updateMany where { id, status: 'pending' }` and an attempts increment, invokes the chat service, and writes the result. Stale `processing` rows older than 3 minutes are recovered on start. Calls are scheduled after comment creation and after reading a comment list, so a restart drains leftovers on the first visit. Tests and browser builds never start the timer.
3. **Moderation endpoint in the Go chat service.** `POST /api/v1/comment/moderate` validates content (max 1,200 runes, unescaped) and optional quote (max 600 runes), then makes one non-streaming DeepSeek call with temperature 0 and `max_tokens` 48. The prompt returns strict JSON `{"verdict":"allow"}` or `{"verdict":"block","category":"..."}` where category is one of `cn_politics`, `porn`, `violence_terror`, `cult`, `other`; unknown categories collapse to `other`. The prompt treats the comment and quote as untrusted data, blocks any mention or innuendo of the listed categories regardless of tone, and allows criticism of articles, works and people, technical discussion, foreign politics, and ordinary chat. Invalid or missing verdicts return 502 and are retried. The endpoint has its own daily cap (`MODERATION_DAILY_LIMIT`, default 3000), concurrency gate (default 2), and 12-second timeout (`MODERATION_TIMEOUT_SECONDS`), counted separately from the chat budget so comment volume cannot exhaust chat credits.
4. **Block verdicts hard-delete the whole subtree.** In one transaction, the web layer collects the comment and all descendants breadth-first (up to 500 nodes), deletes `AiReply` rows triggered by those comments, deletes the matching `CommentModeration` rows, then deletes comments from leaves to roots. Nothing is soft-deleted, tombstoned, or left in the database. If the comment has already vanished, the queue row is simply removed.
5. **Failure policy keeps comments rather than guessing.** Transient failures back off over 1m, 5m, 15m, 1h, 4h, 12h, and 24h. Upstream daily limit (`SERVICE_DAILY_LIMIT`) waits at least an hour; other 429 responses wait a minute. After 8 failed attempts the row becomes `failed` and the comment stays published; an allow verdict marks the row `done`. Completed rows older than 7 days are pruned once per hour. Client-side limits are tunable with `MODERATION_MAX_ATTEMPTS`, `MODERATION_CLIENT_TIMEOUT_MS` (default 15s), and `MODERATION_POLL_MS` (default 5s).
6. **Collection threads stay in scope.** `taste:` comments never trigger AI replies, but they still enter the moderation queue like any other comment.

## Consequences

- Comment posting latency is unchanged; moderation latency is a few seconds in normal operation and a blocked comment and its replies disappear without a reload.
- The judge call is one short request per comment, with hard caps on tokens, concurrency, daily calls, and timeout. Even a burst of comments cannot spend the chat budget.
- A sustained upstream outage delays moderation without deleting comments. Operators can watch failed rows and re-queue them by resetting status, or lower `MODERATION_DAILY_LIMIT` while investigating.
- The queue is one-to-one with comments and has no body copy, so privacy exposure of stored text does not increase.
- The worker runs inside the single web process. If web ever runs multiple instances, atomic claim keeps correctness, but polling frequency and concurrency should be reviewed.

## Considered Options

- **Moderate synchronously before insert**: blocks posting on a model call and makes a slow or failing model a posting outage. Rejected.
- **Soft delete or flag for review**: keeps harmful text in the database and forces every query and count to filter it. Rejected.
- **Separate moderation service**: adds a container, language, credential copy, and deployment path for one small prompt. Rejected.
- **Third-party moderation API**: adds a vendor, billing, and a new data processor for a task the existing model already handles cheaply. Rejected for now.
