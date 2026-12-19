# Browser-Owned Session, Stateless Chat Service

Status: accepted

Fortune-telling is a multi-turn conversation, but the chat service stores no session state: the frontend carries the full message array on every request, and the server inserts the array as-is into the DeepSeek request and then forgets it. Session history is stored by the browser in localStorage by date (keeping only the most recent 3 days), survives page refreshes, and automatically starts a new session the next day. This keeps the service stateless, horizontally scalable, and free of side effects on restart; the cost is that conversations cannot continue across devices, and rate-limiting logic must remain in the web layer (counted by browser fingerprint: 100 turns per day and 50 messages per hour per fingerprint).

Considered Options:

- Store sessions server-side by fingerprint: zero frontend changes, but stateful, loses memory on restart, and requires expiration cleanup.
- Single-turn with no memory: simplest service, but fortune-telling cannot hold a continuous conversation.
