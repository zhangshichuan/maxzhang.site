# Build-Time MDX Compilation

Status: accepted

Article rendering previously relied on `next-mdx-remote/rsc`, but the project has decided to abandon experimental RSC. We chose to precompile the 56 MDX articles into TSX modules (lazy loading + code splitting) at build time using `scripts/generate-mdx.mjs` (based on `@mdx-js/mdx`), for use with static prerendering; `remark-gfm` and custom Mermaid components continue to be supported. There is zero parsing overhead at runtime, and the site is no longer bound to the Next.js ecosystem.
