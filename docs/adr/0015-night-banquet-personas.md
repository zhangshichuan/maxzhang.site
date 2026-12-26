# Night Banquet: turning Tree Hollow into an optional roundtable of distilled personas

Status: superseded in part by [ADR-0022](0022-round-table-host-routing.md) (twenty seated guests, host routing, one credit per round).

`/chat` was originally a single "Tree Hollow" listener. It is now "Night Banquet": users choose 1 of 14 distilled personas for a one-on-one conversation, or choose 2–3 to start a table; each guest speaks in order, can see what earlier guests have said, and can rebut one another.

## Decision

- Keep the `/chat` route and local session mechanism; rename the module and navigation to "Night Banquet."
- Persona prompts are adapted from the public examples (MIT) in [alchaincyf/nuwa-skill](https://github.com/alchaincyf/nuwa-skill), keeping only identity, mental models, decision heuristics, communication style, and blind spots; runtime-irrelevant content such as tool calling, research workflows, and case indexes is removed.
- Prompts live in `apps/services/chat/personas/*.md` and are loaded by the Go service via `go:embed`; the web app keeps only display information such as the roster, fields, and short blurbs, and does not bundle the prompts into the client.
- One-on-one and group chats share a single event stream: `guest_start` → `delta` → `guest_end` → `done`. Group chat is orchestrated serially by the chat service: one DeepSeek call per guest, and later guests can see earlier messages (other guests' messages are converted to the user role with the guest's name in brackets as a prefix).
- A table seats at most 3 guests. Each group-chat round makes at most 3 upstream calls, with a total request timeout of 180 seconds; each guest's answer limit is shorter than in a one-on-one chat.
- The web app stores sessions by "table" (the sorted guest combination) + date, keeping them for at most 3 days; switching tables does not clear another table. Requests include only context from the most recent 200 messages and within 150,000 characters, to keep group chats from becoming endlessly more expensive.
- The page always displays: "All guests are AI perspectives distilled from public material; they are not the person themselves and do not represent this site's position." The system prompt also carries a shared safety baseline.
- Group-chat order defaults to the user's selection order; when the user names a specific guest, that guest still appears in selection order, but all guests can see the named content.

## Rationale

- The single Tree Hollow's "listening only" positioning had stabilized, but the user wanted more proactive, opinionated conversation; a celebrity roundtable makes "who you talk to" part of the product.
- A single call asking the model to play multiple people tends to produce converging voices, format drift, and fragile parsing; calling guest by guest is closer to a real dinner table and also allows accurate speaker attribution.
- Keeping persona prompts server-side controls context and cost and prevents client-side tampering or bypass.

## Trade-offs

- Group-chat cost and latency are N times those of a one-on-one chat (N = number of guests), so the cap is set to 3 and group-chat answers have a shorter token limit.
- Persona prompts are second-hand distillations of public material, with limitations around timeliness, misreading, and "public statements ≠ real thoughts"; this must be clearly labeled in both the UI and the prompts.
- The old Tree Hollow prompt (listening without judging) is no longer used as a standalone persona; if needed later, it can be reintroduced as a 15th special guest.

## Considered Options

- **Keep Tree Hollow + add a separate page**: two entry points, two sets of sessions and quotas, and a split positioning; rejected.
- **Have the model output multiple name-prefixed sections in one call**: cheaper, but multiple voices tend to converge and streaming parsing is fragile; rejected.
- **Put prompts in the web app and send them to Go**: the frontend bundle grows, and the server cannot prevent arbitrary system prompts; rejected.

Status: accepted
