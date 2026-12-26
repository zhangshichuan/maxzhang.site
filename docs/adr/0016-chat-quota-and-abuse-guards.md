# Night Banquet quotas and abuse protection

Status: updated in part by [ADR-0022](0022-round-table-host-routing.md) (Round Table charges one credit per round and caps history at 120 messages / 30,000 characters).

Night Banquet keeps the DeepSeek key inside the chat service, but `/chat` is a public entry point; if you only rate-limit by "request count," a round at a three-guest table calls the model three times, and long context costs far more than short questions, so 100 rounds/day alone cannot stop quota abuse. This decision splits protection into four layers: first prove it is a "real visit," then limit per-client frequency, and finally use the global budget as a backstop.

## Decision

### 1. Entry: a real visit record is required

- Requests must carry a browser fingerprint, and that fingerprint must have a record in `ViewLog` (has visited an article).
- Fingerprints cannot be forged out of thin air, but they can still be reused, so this is only the first threshold, not a security boundary.

### 2. Per-client fair use (web layer, in memory)

- One fingerprint may have only one stream at a time; one IP may have at most three concurrent streams. Exceeding either returns `BUSY`.
- At most 30 requests per hour (fingerprint and IP are counted separately).
- Daily quota is charged by guest count: 1 credit for a one-on-one chat, 2 for a two-guest table, 3 for a three-guest table. By default, each fingerprint/IP gets 100 credits per day, i.e. 100 one-on-one chats or 33 three-guest tables.
- Message limits: 2,000 characters per user message; 20,000 characters per assistant message; 60,000 characters of total history; at most 200 history messages; at most 3 guests per table.
- These counters are in memory and reset on restart; they handle fair use, while the real quota backstop is in the next layer.

### 3. Global hard budget (chat service, persistable)

- Each request first estimates characters using a "worst case": each guest's system prompt + full history + earlier guests' turns estimated from `max_tokens` + its own output limit.
- The amount is reserved atomically from the day's global budget; if the budget is insufficient, the request returns `SERVICE_DAILY_LIMIT` directly without calling upstream.
- After the request ends, settlement uses actual input/output character counts, refunding the excess or charging the difference.
- Default `CHAT_DAILY_BUDGET_CHARS=5,000,000`, roughly 60 one-on-one chats or 20 three-guest tables; adjust to your own quota.
- Global concurrency defaults to 6; exceeding it returns `SERVICE_BUSY`. The daily request cap `DEEPSEEK_DAILY_LIMIT=1000` serves as a second backstop.
- The day's budget state is written to `CHAT_STATE_FILE` (Docker mounts the `chat_data` volume), so a process restart does not reset already-spent quota to zero.

### 4. Output and context limits

- One-on-one chats use `max_tokens=1400`, group chats use `max_tokens=900` per guest, capping output cost.
- A group-chat round makes at most 3 upstream calls, and total history is only 60k characters; longer conversations should move to a new table rather than piling up history indefinitely.
- Budget estimation uses a conservative factor of 3 characters/token, and actual settlement is filled in by character count.

### Error codes and UI

- `BUSY`: a stream is already running for the same fingerprint/IP.
- `SERVICE_BUSY`: global concurrency is full.
- `DAILY_LIMIT`: the client's daily credits are used up.
- `SERVICE_DAILY_LIMIT`: the global budget or daily request cap is used up.
- The page shows `Quota used / 100`; when selecting a table it shows "N credits per round." If a request is rejected before streaming actually starts, the user's message returns to the input box and is not counted in the client-side quota display.

## Trade-offs and known limitations

- Per-client fingerprint/IP counters are in memory and reset on process restart. Global budget state is persisted, so restarts do not restore quota indefinitely.
- Fingerprints can be reused and IPs rotated; rotation will eventually hit the global budget and global concurrency limits.
- The budget is "estimated character count," not DeepSeek's exact bill; its goal is to prevent quota from being drained, not financial reconciliation. If token-level precision is needed later, upstream `usage` can be parsed and the budget switched to tokens.
- No CAPTCHA / Turnstile was introduced. If sustained attacks occur, prefer adding human verification at the Cloudflare/WAF layer, or temporarily lowering `CHAT_DAILY_BUDGET_CHARS` / `CHAT_MAX_CONCURRENCY`.
- To share per-client quota across multiple instances, the web layer's in-memory counters would need to move to SQLite (e.g. a `ChatUsage` table) or Redis; the current single-instance deployment does not need this.

## Considered Options

- **Rate-limit by request count only**: a three-guest table round makes three calls, effectively tripling the quota; rejected.
- **Rate-limit by IP only**: proxy pools can bypass it; a global budget backstop is required.
- **Put persona prompts and the key in the frontend**: the client can be tampered with and the key would leak; rejected.
- **Adopt Turnstile now**: too much friction for normal readers of a personal site; keep it as a contingency option in case of attack.

Status: accepted
