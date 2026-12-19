# Switch from Next.js to TanStack Start

Status: accepted

The personal website was originally built on the Next.js 16 App Router, making heavy use of RSC, Server Actions, and next-intl. We decided to migrate the whole site to TanStack Start (Router + Vite + Nitro), adopting the stable data paradigm of "route Loader + Server Function + TanStack Query" and holding off on its still-experimental React Server Components. The reason is that TanStack Start provides per-route SSR/SSG control, type-safe Server Functions, and streaming capabilities, and the site does not need Next.js's vertically integrated caching system; content pages remain statically generated at build time, while dynamic interactions go through server functions.

Consequences: the app routing layer needs to be rewritten wholesale; RSC-related capabilities (direct data fetching in server components, generateMetadata/generateStaticParams) are temporarily replaced by TanStack's Loader/Head mechanisms.
