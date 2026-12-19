# Switch Voice Playback to a Real-Time TTS Service

Status: accepted

The 54 pre-generated MP3 files in the repository (about 750MB) bloated the repo, and articles had to be manually regenerated after updates. We decided to delete these files and rewrite the git history, and to add `apps/services/tts` (Python + FastAPI + edge-tts, with dependencies managed by uv) to generate audio on demand: the web side extracts plain text from MDX, and the TTS service streams MP3 back in chunks; automatic invalidation is achieved by using content hashes as cache keys, and the runtime cache supports Range requests and automatic cleanup. The player's existing interactions (progress, seeking, playback speed) are preserved, and the cache is stored only in the runtime volume and never enters the repository.
