# Go for the Chat Service, the Repository's Second Service Language

Status: accepted

The repository's existing microservice (tts) is built entirely on the Python + uv template, but the chat service is positioned as a streaming forwarding proxy: it receives the full message history from the web client, calls DeepSeek, and translates the SSE stream back to the client. The user explicitly chose Go. Go's concurrency model and standard library (net/http, io) fit this scenario very naturally, and single-binary deployment is also simple; the cost is that the repository's service layer gains a second language and build template (go.mod + multi-stage Dockerfile), and local development requires installing the Go toolchain.

Considered Options:

- Python + FastAPI + uv: consistent with the existing service and requires no new toolchain, but the user chose Go.
