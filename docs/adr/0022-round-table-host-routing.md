# ADR-0022: Round Table with Twenty Seated Guests and Host Routing

Status: accepted

Date: 2026-12-26

Supersedes in part: [ADR-0015](0015-night-banquet-personas.md) (guest picking and three-guest tables), [ADR-0016](0016-chat-quota-and-abuse-guards.md) (per-guest credit cost and history limits)

## Context

`/chat` began as a single listener, then became Night Banquet: the reader picked one of 14 personas for a one-on-one chat or two to three for a table, and the table spoke in selection order. The picking flow asked the reader to make a choice before saying anything, and group replies tended to talk over each other. The product direction is a Round Table: everyone sits around one table from the start, the reader only speaks, the table decides who answers, and the conversation stays short and opinionated.

## Decision

1. **Rename and fixed seating.** The product is the Round Table (Chinese: 圆桌), route `/chat` unchanged. Twenty guests are seated in a fixed order from the first paint; there is no lobby, no guest picker, and no table size. The web app keeps only display data (`apps/web/src/features/chat/model/guests.ts`); prompts stay server-side in `apps/services/chat/personas/*.md`.
2. **One conversation per browser, one credit per round.** The web app stores a single conversation in `localStorage` under `maxzhang.roundtable.session` and daily credits under `maxzhang.roundtable.credits.<date>`. Every accepted round costs one credit regardless of how many guests reply. Old `maxzhang.banquet.*` keys are pruned on load.
3. **Host routing inside the chat service.** Before streaming, the Go service makes one non-streaming JSON call to DeepSeek (system prompt with all twenty ids, names and fields; at most the last ten messages and 6,000 runes of transcript; `max_tokens` 80; temperature 0.2; 8-second timeout). Rules: first round picks at most one guest, later rounds at most two; unclear topics return `{"responders":["random"]}`; explicit names take priority; replies avoid repeating the same speaker unless the reader is following up; two responders are chosen only when both fit and can add or disagree, never two similar voices from the same field.
4. **Local fallback and validation.** If the host call fails, times out, or returns invalid JSON, `chooseResponders` falls back the same way without failing the turn: named guests first, then keyword matches, then a random guest that avoids the last two speakers. Unknown or duplicate ids are dropped before applying the responder limit. The router extracts the first JSON object from raw output, so a fenced or chatty reply still parses.
5. **Streaming and limits.** Each selected guest streams through the existing SSE events `guest_start`, `delta`, `guest_end`, `done`. A second guest sees the first guest's reply and is instructed to add or disagree instead of repeating. Guest output is capped at 520 tokens; history is capped at 120 messages, 30,000 characters, 4,000 characters per assistant message, and 2,000 per user message. The daily budget estimate reserves the host call plus worst-case two guests, and actual usage is settled after the turn.
6. **Stage.** The page shows a Three.js round table with twenty seats and HTML monogram plates projected from 3D positions, dynamically imported in the client. Pointer parallax is restrained, device pixel ratio is capped at 2, rendering pauses offscreen or hidden, and theme tokens are re-read on theme change. SSR, no WebGL, failed imports, and `prefers-reduced-motion` use a CSS ellipse with the same twenty plates. The active speaker is also announced as text under the stage.
7. **Runtime costs.** The host call is capped at 80 tokens and 8 seconds. The service estimates the router prompt once at startup, and the local fallback means a host outage degrades selection quality rather than availability.

## Consequences

- The reader sends a message and gets a reply without picking anyone. Related guests join over two or three turns because the host sees recent context and recent speakers.
- Two guests can disagree in one round, while the two-guest cap and persona prompt rules limit chatter, flattery, and long-winded answers.
- Web history validation is stricter (120 messages / 30,000 characters) and matches the Go limits; old local tables are discarded.
- The one-credit-per-round model removes the guest-count multiplier from the UI while keeping the 100-credit daily cap and the service-side global budget.
- Three.js adds a client-only chunk loaded after paint; the 2D fallback keeps the page usable without WebGL or JavaScript animation.

## Considered Options

- **Keep the guest picker and three-guest tables**: predictable selection, but it makes the reader configure the table before talking and splits attention across a lobby. Rejected.
- **One model call voicing several guests**: cheaper, but voices converge, attribution is fragile, and replies are hard to parse. Rejected.
- **Random speaker for every round**: simple, but ignores context after the first turn and makes the table feel arbitrary. Rejected.
- **Static 2D only**: simpler, but the brief asked for a real round table when the device can render it; the CSS fallback covers constrained devices. Accepted as fallback, not as the only stage.
