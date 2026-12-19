# Self-Hosted Lightweight i18n Layer Replacing next-intl

Status: accepted

next-intl's middleware, server API, and navigation utilities are tightly coupled to Next.js, and TanStack Start has no official adapter. We decided to keep the URL convention and the `messages/{locale}.json` files and build our own thin i18n layer: an unprefixed layout for en as the default + a layout route under the `/zh` prefix that injects the zh locale + lightweight locale detection + a client-side `useTranslations`.

Language is determined entirely by the URL: unprefixed paths are always English (the default language), and `/zh` paths are always Chinese; switching languages only changes the URL, does not write any local preference, and does not auto-redirect based on browser language. In this way, the default entry point, shared links, and search engine crawling all reliably land on the English version. We do not introduce i18next or a third-party TanStack integration, because the site's copy is simple and the whole site is static; a heavy library would only add integration cost.
