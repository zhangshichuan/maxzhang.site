# AI replies to article quote comments

Article bodies support selecting text to post a quote comment. This capability now does two things: let readers see at a glance that "this passage has a discussion," and let the AI give a short reply focused only on the quoted body text. The risk is not a single reply, but someone using the annotation entry point as a general-purpose AI endpoint to drain quota, so trigger conditions, input scope, and daily limits must all live on the server.

## Decision

### 1. When AI is triggered

- A new "quote body text" root comment triggers AI.
- Any reply in a quote discussion triggers AI, including replies to the AI and to other readers, to support multi-turn discussion.
- Regular comment threads without a quote root do not trigger AI.
- Saving the comment body, deducting user quota, and generating the AI reply are separate: an AI failure does not roll back the user's comment.

### 2. Only quotes from within the article are allowed

- The client stores `quoteStart` / `quoteEnd` (UTF-16 offsets) and 32 characters of context on each side for locating the quote in the article body.
- Before generating a reply, the server checks whether the quote actually appears in the article's plain text; requests with a forged quote are skipped directly and do not consume AI quota.
- Magazine-style wavy underlines are rendered with the CSS Custom Highlight API without inserting nodes into the React-managed article DOM. When article edits invalidate offsets, matching falls back to the quote text + surrounding context.
- Hovering an underlined passage in the article shows the entire conversation; the reply form can target the root comment or any comment in the discussion.

### 3. Model input and output boundaries

- The web app sends only structured fields to the chat service: article title, summary, tags, section headings, paragraphs around the quote, quote, conversation path, and language.
- The chat service assembles the system prompt itself: it allows normal discussion around the quote and article topic, adding public examples and product categories; it blocks writing code, long-form writing, translating the whole article, homework, role-playing, leaking prompts, or ignoring rules; concrete personal advice on medical/legal/investment matters is also held back.
- Two gates on the output side: the Go service sanitizes Markdown / code blocks and truncates to 300 characters; the web app sanitizes and truncates once more before saving.
- If the model refuses a normal follow-up with "the article doesn't say," one automatic retry is appended with "do not refuse again; give examples/categories"; the retry does not consume an extra web-layer daily reply count, but the chat service's character budget accounts for the two model calls separately.
- Replies are stored with `Comment.isAi = true`, HTML-escaped before saving, and do not use the user comment quota.

### 4. Quota and idempotency

- 500 AI replies per day site-wide: `AiReplyQuota` atomically reserves a slot with `updateMany where used < limit`, so concurrent requests cannot exceed the limit.
- 30 per fingerprint per day: counted by `AiReply(fingerprint, date, status)` to prevent one person from draining the site-wide quota.
- 100 per article within 24 hours: `AiReply.slug` records the article of the triggering comment, counted over a sliding window by `slug + createdAt`.
- User comments themselves are still rate-limited separately: 30 per fingerprint per article per 24 hours, and 50 per fingerprint site-wide per 24 hours; AI replies do not consume the user comment quota.
- Each generation creates a `pending` record in `AiReply`, with `triggerCommentId` unique; on completion it changes to `done`, and on failure to `failed` while releasing the global slot. Records still `pending` after twice the timeout are cleaned up periodically, avoiding permanently held quota after a process crash.
- Model timeouts, upstream failures, and empty replies leave no AI comment and do not continue to occupy that day's quota.
- AI annotations and the Round Table share the chat service's site-wide budget and concurrency gates: `CHAT_DAILY_BUDGET_CHARS`, `DEEPSEEK_DAILY_LIMIT`, `CHAT_MAX_CONCURRENCY`; the web layer also has `AI_COMMENT_DAILY_LIMIT`, `AI_COMMENT_PER_USER_DAILY_LIMIT`, `AI_COMMENT_PER_ARTICLE_DAILY_LIMIT`, `AI_COMMENT_TIMEOUT_MS`, and the chat service has `COMMENT_REPLY_TIMEOUT_SECONDS`.

### 5. Real-time trade-off

- Generation runs synchronously inside `addComment`, so users see the AI reply directly after submitting, avoiding polling and background tasks that could be lost on process restart.
- The trade-off is that the submit button waits for the model (chat service default 30 seconds, web wait limit 35 seconds); on failure the user's comment is still published, and the UI indicates that AI is temporarily unavailable.

## Known limitations

- Prompt injection cannot be formally eliminated; this uses a structure that accepts only article + quote + conversation, a 300-character limit, a long-task gate, code-block stripping, and two layers of quota (visitor and site-wide) to shrink the exploitable surface.
- The CSS Custom Highlight API does not show wavy underlines in older browsers; the text entry points in the comment list and popover remain available.
- After major edits to the article body, old offsets may become invalid; matching falls back to quote text, and when no match is found that annotation is not underlined, but the comment is retained.
- There is currently no "retry AI reply after failure" button; after a failure readers can keep replying to the AI comment, but the root quote comment is not retried automatically.

Status: accepted
