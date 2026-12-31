# Design System: Max Zhang

> **Source of truth:** this document plus the Night Instrument implementation in
> `apps/web/src/styles/instrument.css`, `instrument-pages.css`, `mdx.css`,
> `article-figures.css`, and the components named in
> [§11 Implementation Map](#11-implementation-map). When code and this document
> disagree, update this document first, then bring the code in line.
>
> **Status:** Night Instrument is the site-wide theme. `/` and `/zh` are the
> reference implementation; every other route uses the same shell, rail, meta
> row, hairlines, type scale, and Day/Night tokens.
>
> **Replaces:** Fashion Editorial, AI Native, Flow Field, MZ/OS, Kinetic Index,
> Glitch Core, Liquid Glass.
>
> **Design-change protocol:** every visual change starts here. Update the
> affected tokens, layout, typography, component, motion, or page template in
> this file before editing CSS/TSX; then implement the code, verify both
> Day/Night modes and `prefers-reduced-motion`, and include the doc update in
> the same change.

---

## 1. Product Context

- **What this is:** Max Zhang's personal site, a TanStack Start monolith with
  writing (`/posts`), a daily AI news brief (`/news`), the collection
  (`/taste`), and about.
- **Who it is for:** hiring teams, AI product peers, readers of product writing,
  and photography/design peers.
- **Brand position:** Product-minded AI builder in Chengdu. Turning model
  capability into products people actually trust.
- **Job of the homepage:** within 30 seconds, show who you are, what you shipped,
  how you work, and make the next step obvious: send an email or read a note.
- **Languages:** English by default, Chinese under `/zh`. On a first visit to
  an unprefixed path, a stored `mz-locale` choice wins; otherwise the device's
  primary language decides (`zh-*` redirects to `/zh`, everything else stays
  English). Explicit `/zh` URLs always stay Chinese, and the URL is
  authoritative on every request. Both locales share one type system; Chinese
  never shrinks its type just to fit a Latin layout.

---

## 2. Direction

**A quiet instrument panel for a person who ships AI products.**

The page behaves like a well-used instrument: numbered sections, status lights,
measured bars, and hairline rules. The person and the judgment stay in front;
the interface only points attention at the right place.

### Principles visible in the implementation

1. **Person before system.** The hero slogan and portrait dominate `/`; other
   routes stay editorial and quiet.
2. **Instrument, not dashboard.** Bars, indices, and status dots explain
   something. They are never decoration.
3. **Hairlines, not cards.** Hierarchy comes from 1px rules, whitespace, and
   contrast. No shadows, glass panels, or large radii.
4. **Two lights, one instrument.** Day and Night share one layout and one set
   of roles. Light is not a color inversion.
5. **Hold still.** Motion is limited to color, rule drawing, short reveals, and
   pointer-reactive details confined to the hero.

### Non-negotiables

- No purple, aurora gradients, glassmorphism, neon glow, scanlines, or
  full-page glitch effects. The hero wordmark is the one sanctioned glitch
  gesture: a restrained mint/red chromatic echo revealed only near the pointer.
- No Bodoni, fashion mastheads, vermilion rules, or magazine issue numbers.
- No card shadows, large rounded corners, or floating glass toolbars.
- No fake live data, fake terminals, or fake monitoring walls.
- Artwork — album sleeves, screen stills, book covers — stays in full color.
  Never grayscale or invert it.
- Every animation has a `prefers-reduced-motion` fallback.

---

## 3. Modes and Tokens

### Modes

- `html[data-theme="dark"]` is the signature mode; light is a first-class daily mode.
- On a first visit the device's `prefers-color-scheme` decides the mode. A
  stored `mz-theme` choice wins, and a manual toggle writes that override.
- Each mode sets its own `color-scheme`.
- The Day/Night toggle sits next to the locale switch and uses the same box,
  size, and hover treatment. It is a single button whose icon shows the
  destination: moon in light mode, sun in dark mode.
- The choice is stored in `localStorage` under `mz-theme`.
- An inline boot script sets `data-theme` before first paint, so there is no
  flash. `?theme=light|dark` is supported for screenshots and overrides storage.
- When no override exists, live `prefers-color-scheme` changes update the page.

### Color roles

| Role       | Dark                    | Light                | Use                                     |
| ---------- | ----------------------- | -------------------- | --------------------------------------- |
| Background | `#000000`               | `#ffffff`            | Page canvas                             |
| Panel      | `#0a0a0a`               | `#ffffff`            | Case panel, personnel card, contact     |
| Panel 2    | `#050505`               | `#ffffff`            | Rail, secondary surface                 |
| Ink        | `#f4f4f4`               | `#0a0a0a`            | Primary text                            |
| Muted      | `rgba(244,244,244,.56)` | `rgba(10,10,10,.64)` | Secondary text, labels                  |
| Muted 2    | `rgba(244,244,244,.36)` | `rgba(10,10,10,.42)` | Meta, indices, disabled                 |
| Line       | `rgba(244,244,244,.17)` | `rgba(10,10,10,.16)` | Hairline borders                        |
| Line 2     | `rgba(244,244,244,.08)` | `rgba(10,10,10,.08)` | Inner rules, bar tracks                 |
| Mint       | `#8fe3c0`               | `#08705a`            | Primary accent, links, active, positive |
| Mint dim   | `rgba(143,227,192,.15)` | `rgba(8,112,90,.12)` | Halo, fills, tags                       |
| Amber      | `#ffb35c`               | `#8a5400`            | Cost, attention, caution                |
| Amber dim  | `rgba(255,179,92,.14)`  | `rgba(138,84,0,.12)` | Amber fills                             |
| Red        | `#ff6b5a`               | `#b42318`            | Errors only                             |
| On mint    | `#000000`               | `#ffffff`            | Text on a mint-filled button            |

### Rules

- Mint is the only primary accent. Amber marks cost or attention. Red is for
  errors and never decoration.
- Buttons filled with mint use the page background as their text color.
- Dark mode uses a pure black canvas with neutral near-black panels and neutral
  white text. Light mode uses a pure white canvas with pure white surfaces and
  neutral black text. Do not introduce warm cream, beige, pale yellow, or
  terracotta.
- Dark mode shows the 72px page grid at very low opacity; light mode uses a
  clean, grid-free canvas so it reads as pure white.
- Charts, bars, and track fills use role tokens, never one-off colors.

### Token block

```css
:root {
  --ni-bg: #000000;
  --ni-panel: #0a0a0a;
  --ni-panel-2: #050505;
  --ni-ink: #f4f4f4;
  --ni-muted: rgba(244, 244, 244, 0.56);
  --ni-muted-2: rgba(244, 244, 244, 0.36);
  --ni-line: rgba(244, 244, 244, 0.17);
  --ni-line-2: rgba(244, 244, 244, 0.08);
  --ni-mint: #8fe3c0;
  --ni-mint-dim: rgba(143, 227, 192, 0.15);
  --ni-amber: #ffb35c;
  --ni-amber-dim: rgba(255, 179, 92, 0.14);
  --ni-red: #ff6b5a;
  --ni-on-mint: #000000;
  --ni-grid: rgba(244, 244, 244, 0.03);
}

html[data-theme='light'] {
  --ni-bg: #ffffff;
  --ni-panel: #ffffff;
  --ni-panel-2: #ffffff;
  --ni-ink: #0a0a0a;
  --ni-muted: rgba(10, 10, 10, 0.64);
  --ni-muted-2: rgba(10, 10, 10, 0.42);
  --ni-line: rgba(10, 10, 10, 0.16);
  --ni-line-2: rgba(10, 10, 10, 0.08);
  --ni-mint: #08705a;
  --ni-mint-dim: rgba(8, 112, 90, 0.12);
  --ni-amber: #8a5400;
  --ni-amber-dim: rgba(138, 84, 0, 0.12);
  --ni-red: #b42318;
  --ni-on-mint: #ffffff;
  --ni-grid: rgba(10, 10, 10, 0.02);
}
```

---

## 4. Typography

### Families

- **Body and display:** Inter Variable, self-hosted through
  `@fontsource-variable/inter`.
- **Labels, indices, and data:** JetBrains Mono Variable, self-hosted through
  `@fontsource-variable/jetbrains-mono`.
- **Chinese:** the same stacks, falling back to PingFang SC / Noto Sans SC.
  Chinese headings keep normal letter-spacing and a slightly looser line height.

### Scale in use

| Role                       | Size                        | Weight    | Tracking   | Notes                                                                                                               |
| -------------------------- | --------------------------- | --------- | ---------- | ------------------------------------------------------------------------------------------------------------------- |
| Hero H1                    | `clamp(42px, 5.7vw, 84px)`  | 450 / 330 | `-0.042em` | Two-line uppercase slogan; line 2 mint and 330; line-height 0.95; mobile `clamp(34px, 10.8vw, 54px)`                |
| Hero H1 (zh pages)         | same                        | same      | same       | Slogan stays Latin with `lang="en"`; Chinese chrome never shrinks the hero                                          |
| Homepage section title     | `clamp(24px, 2.5vw, 32px)`  | 480       | `-0.04em`  | Homepage 2.0 `.ni-home .ni-section-head` title; 32px max                                                            |
| Lead note title            | `clamp(26px, 2.9vw, 38px)`  | 470       | —          | Homepage lead story title; line-height 1.15; zh line-height 1.24, tracking 0; max 30ch (zh 22em)                    |
| Index-row / dispatch title | `clamp(17px, 1.55vw, 21px)` | 470       | —          | Homepage index rows and numbered dispatch ledger; dispatch `letter-spacing: -0.02em`, zh 0; 17px at 700px and below |
| Homepage mono count/meta   | `9.5–10px`                  | 400       | `0.12em`   | JetBrains Mono in `--ni-muted-2`; contents-index counts, section counts, and meta rows                              |
| Page H1                    | `clamp(42px, 5.4vw, 70px)`  | 470       | `-0.055em` | Detail pages, max 16ch, line-height 1.02; zh `clamp(32px, 4.2vw, 54px)`                                             |
| Compact page H1            | `clamp(26px, 2.6vw, 34px)`  | 470       | `-0.045em` | Notes, News, Collection, About mastheads; zh `clamp(22px, 2.2vw, 28px)`                                             |
| Section title              | `clamp(22px, 2.3vw, 29px)`  | 470       | `-0.035em` | Section header, line-height 1.1                                                                                     |
| Case H3                    | `clamp(34px, 3.8vw, 50px)`  | 450       | `-0.055em` | Max 10ch                                                                                                            |
| Metric value               | `clamp(34px, 3.3vw, 50px)`  | 430       | `-0.06em`  | Tabular numerals                                                                                                    |
| Body                       | `15.5px`                    | 400       | `-0.012em` | Line-height 1.55                                                                                                    |
| Secondary body             | `12.5–13px`                 | 400       | 0          | Line-height 1.55                                                                                                    |
| Mono label                 | `9–10px`                    | 400       | `0.12em`   | Uppercase, JetBrains Mono; zh tracking `0.04em`                                                                     |
| Article prose (zh)         | `19px`                      | 400       | `0`        | Line-height 1.8, max 1120px                                                                                         |
| Article prose (en)         | `18px`                      | 400       | `0`        | Line-height 1.75, max 1040px                                                                                        |

- Mono labels are always uppercase in English and keep `0.04em` tracking in
  Chinese.
- Numbers use tabular figures (`font-variant-numeric: tabular-nums`).
- Do not use more than two weights per block.

---

## 5. Layout

### Shell

- **Page max width:** 1440px, centered.
- **Content inner max width:** 1160px.
- **Desktop rail:** 216px, fixed to the viewport, full viewport height.
- **Rail background:** `--ni-panel-2`; right border `1px solid --ni-line`.
- **Main column:** starts after the rail; inner content centered inside the
  1160px column with `clamp(22px, 4vw, 58px)` gutters and 34px top padding.
  There is no static path/year meta row above the page content.
- **Footer:** hairline top, mono brand, links, and dynamic copyright, always at
  the end of the content column; no location line.
- **Breakpoints:** `900px` legacy two-column blocks stack; `700px` hero stacks to
  one column. Below `1120px` or on touch-first tablets the desktop rail is
  replaced by the app shell described below.

### App shell (phone and tablet)

- **Trigger:** `(max-width: 1120px), (hover: none) and (pointer: coarse)`, so
  phones and iPads in portrait or landscape (including 1180–1366px landscape
  widths) get the app shell. Desktop screens wider than 1120px with a fine
  pointer keep the fixed left rail unchanged.
- **Top app bar:** replaces the rail; sticky at the top, 56px tall plus
  `env(safe-area-inset-top)`, `--ni-panel-2` surface, hairline bottom border.
  Left: `MZ®` wordmark. Right: 44px Day/Night toggle, 44px locale switch, and a
  44px square avatar link to `/about`. The avatar carries
  `aria-current="page"` and a mint border and underline when About is active.
  There is no hamburger menu and no meta breadcrumb row on app-shell pages.
- **Bottom tab bar:** fixed to the bottom, 58px tall plus
  `env(safe-area-inset-bottom)`, `--ni-panel-2` surface, hairline top border,
  four equal destinations: `Overview → /`, `Notes → /posts`,
  `Feed → /news` (`信息流` in Chinese), `Collection → /taste`. Each tab
  shows a 19px line icon above a mono label. The active tab uses `--ni-mint`,
  an inset 2px top rule, and `aria-current="page"`. About is the fifth primary
  destination and lives in the top-bar avatar instead of a fifth tab. The
  `/login` auth variant renders no tab bar.
- **Content plate:** `.ni-inner` uses `clamp(16px, 4vw, 32px)` gutters, 20px
  top padding, and bottom padding of `tab bar + safe-area + 32px`. Scroll
  padding accounts for both bars so anchors clear the app bar and the final
  comments clear the tab bar.
- **Floating controls:** the article TOC trigger and back-to-top sit 14px above
  the tab bar on the left and right edges. TOC sheets, selection comments, quote
  popovers, and dialogs keep their z-index above the tab bar (z-index 50).
- **Daily brief:** the report sits in one column inside the content gutter;
  date archive buttons stay compact mono labels with 44px touch targets, and the
  report never relies on hover. The page has no item list or category filters;
  the only outbound links are the source credits at the foot of the brief.
- **Horizontal strips:** at 700px and below the homepage collection shelf becomes
  a full-bleed scroll-snap row of cards sized `min(42vw, 156px)`. Hub tabs are
  full-bleed single-row scroll strips on the app shell, with 44px touch targets.
- **Footer:** the app shell tightens footer spacing into a single line and drops
  what the shell already shows: the brand line (app bar) and the nav links (tab
  bar). The row keeps only the GitHub and email links plus the copyright, so it
  never wraps on phones.
- **PWA:** `manifest.webmanifest` declares standalone display, theme and
  background `#000000`, and 192/512/maskable icons; the root document adds
  apple/mobile web-app meta tags, a 180px apple-touch-icon, and updates
  theme-color and iOS status-bar style with the active theme. No service worker
  is shipped, so pages are never served from a stale app cache.
- **Accessibility and touch:** all controls keep 44×44px targets, inputs stay at
  least 16px to prevent iOS zoom, and active states never rely on color alone.
  Under `prefers-reduced-motion: reduce` the tab bar and controls do not
  animate.

### Rail contents (top to bottom)

1. `MZ®` wordmark.
2. Primary navigation, each row numbered `01–05` and separated by hairlines:
   `01 Overview → /`, `02 Notes → /posts`, `03 Feed → /news`
   (`信息流` in Chinese), `04 Collection → /taste`, `05 About → /about`.
   The active destination uses `--ni-mint`, a 2px mint left rule, and
   `aria-current="page"`. Hover and focus are color-only—no translation, scale,
   or floating.
3. Bottom preferences: locale switch and Day/Night toggle (`ni-rail-prefs`).
4. On app-shell devices (see above): the rail is replaced by the sticky top app
   bar, and primary navigation moves to the fixed bottom tab bar.

### Page headers

No page renders a static path/year label above its content. Compact pages open
with the H1 and, where useful, real counts, dates, or links; no hardcoded year,
archive number, or repeated location is shown.

---

## 6. Homepage Anatomy (reference implementation)

**Homepage 2.0** composes `/` and `/zh` as a premium editorial cover inside the
Night Instrument shell. The homepage wraps its blocks in `<div class="ni-home">`;
every homepage-only rule is scoped under `.ni-home` so inner pages keep their
current section headers and lists. The page renders five numbered blocks inside
the shell, then the shared footer:

1. **Hero cover** — a composed cover with a left copy column, a framed portrait
   on the right, and a hairline contents index across the bottom.
   - **Grid:** `minmax(0, 1fr) clamp(280px, 32%, 348px)`, align center, gap
     `clamp(24px, 3.2vw, 46px)`; padding `clamp(34px, 4.2vw, 56px)` top and `0`
     bottom.
   - **Left copy column:** opens directly with the two-line
     uppercase slogan `BUILD HARDER.` (ink, weight 450) and `GLITCH LOUDER.`
     (mint, weight 330), `lang="en"` in both locales, at the Homepage 2.0 Hero
     H1 scale (`clamp(42px, 5.7vw, 84px)`, line-height 0.95, tracking
     `-0.042em`). The CTA row is unchanged: the outline mint contact button (7%
     mint wash, mono 11px uppercase, 48px minimum height, 44px arrow
     compartment) with the hairline extending to its right.
   - **Right portrait:** `<div class="ni-personnel-wrap">` wraps the animated
     `.ni-personnel` card. The wrapper carries an offset hairline plaque
     (`::before`, 1px `--ni-line`, 10px out on top/left and 10px in on
     right/bottom). The portrait crop is `4 / 5.15` on desktop and `4 / 4.3` on
     mobile (`object-position: 50% 22%`); caption name 26px desktop and 20px
     mobile. The existing dark top/bottom scrim, top row (`● Based in Chengdu`
     only; no figure number), caption name only (no role, location line, plate
     number, or tag), pointer spotlight, and pointer-reactive details stay.
   - **Contents index strip:** `<nav class="ni-hero-index"
     aria-label="{HomePage.hero.indexLabel}">` spans both columns as a third
     grid row with `margin-top: clamp(26px, 3vw, 38px)`. Three equal cells are
     bounded by 1px `--ni-line` top and bottom rules with 1px `--ni-line` left
     dividers. Each cell is an anchor to `#notes`, `#dispatches`, or
     `#collection` and holds a mint mono index (`02`), a 15px ink title, a
     right-aligned mono count in `--ni-muted-2`, and a mint `↗`. Cells have
     `min-height: 62px` and padding `12px 18px` (first cell flush left);
     hover/focus applies a 6% mint wash and nudges the arrow 3px up-right.
     Zero-count cells are omitted. At `700px` and below the strip switches to
     `auto 1fr` columns, hides the count and arrow, wraps the title at 12.5px,
     and sets `min-height: 54px`.
2. **Section header system** — every homepage block opens with
   `.ni-home .ni-section-head`.
   - A top hairline `--ni-line-2` carries a 5px tick ruler hanging below it
     (`repeating-linear-gradient(90deg, var(--ni-line) 0 1px, transparent 1px 12px)`,
     masked to fade out toward the right); the header closes with a 1px
     `--ni-line` bottom rule and padding `20px 0 18px`.
   - Order: mint mono index, title in the homepage section-title scale (32px
     max), the mono count (`{count} 篇/则/件`; EN `entries/items/works`) pushed
     right with `margin-left: auto`, then the section link (`全部笔记 ↗`) with
     `margin-left: 0`. At `700px` and below the count stays inline before the
     link, and the link may wrap to its own line.
3. **Selected notes (`#notes`) — lead story plus numbered index rows** — header
   index `02`, local title `Selected notes`, count `{count} 篇`, link
   `全部笔记 ↗` to `/posts`. Section index `01` is reserved for the hero.
   - **Lead story (first post):** one `<Link>` block with grid areas
     `"meta title arrow" "meta summary arrow" "meta more arrow"`, columns
     `92px minmax(0, 1fr) 26px`, gap `8px 22px`, padding `26px 0 30px`, and a
     1px `--ni-line` bottom rule. The meta column stacks mono 10px lines (`01`
     in mint, date, reading time). The title uses the lead-note scale
     (`clamp(26px, 2.9vw, 38px)`, weight 470, line-height 1.15; zh line-height
     1.24, tracking 0), max-width 30ch (zh 22em), turning mint on hover. The
     summary is 15px muted, line-height 1.68, max 64ch, clamped to 3 lines. The
     read link is mono 10px `阅读全文 ↗` with a 1px bottom hairline, turning
     mint on hover. The arrow cell holds a top-aligned mint `↗` that nudges 3px
     up-right on hover. At `760px` and below the grid becomes one content column
     with the meta row horizontal above the title, the summary clamped to 3
     lines, and the arrow beside the title.
   - **Index rows (remaining posts, 02–06):** an `<ol>` of links. Each row uses
     grid columns `44px minmax(0, 1fr) 16px`, `17px 0` padding, a 1px
     `--ni-line-2` bottom rule, and no border on the last row. The middle column
     is a flex row with a baseline-aligned title in the index-row scale
     (`clamp(17px, 1.55vw, 21px)`, weight 470) and mono meta
     (`date · reading time`). The title turns mint on hover/focus, and on
     hover/focus the row shifts 6px right. At `700px` and below the index
     column is 28px, the middle column stacks title above meta, and the arrow
     is 14px.
4. **Latest dispatches (`#dispatches`) — numbered ledger** — header index `03`,
   local title `Latest dispatches`, count `{count} 则`, link `全部资讯 ↗` to
   `/news`.
   - **Ledger rows:** an `<ol>` grid `40px minmax(0, 1fr)` with 16px gap,
     padding `18px 0 19px`, a 1px `--ni-line-2` bottom rule, and no border on
     the last row. The left column is the mono index `01`–`05` in
     `--ni-muted-2`.
   - **Main column:** a mono 10px meta row holds the existing category tag
     chip, the source in ink, and the timestamp right-aligned in
     `--ni-muted-2`; below it the dispatch title link at
     `clamp(17px, 1.55vw, 21px)` weight 470 with `letter-spacing: -0.02em` (zh
     `0`) and a mint `↗` at the right that nudges up-right on hover; then a
     13.5px muted summary clamped to 1 line on desktop and 2 lines at `700px`
     and below. The title link keeps a 44px touch height on the app shell. At
     `700px` and below the index column is 26px, the gap 10px, and the title
     17px. An empty feed still hides the whole block.
5. **Collection (`#collection`) — labelled plinth shelf** — header index `04`,
   title `Collection`, count `{count} 件`, link `浏览书影音 ↗` to `/taste`.
   - **Works:** each work opens with a mono 9px head row holding the index
     `01`–`05` on the left and the localized kind label from
     `TasteDetail.kind` on the right. The mat is `aspect-ratio: 4 / 5.35` with
     12px padding, a 1px `--ni-line` border, a `--ni-panel-2` ground,
     `overflow: hidden`, and the cover at `object-fit: contain`. Below: the
     title at 14.5px / weight 500 and a 12px muted meta line. Hover/focus turns
     the mat border mint, scales the cover 1.035 inside the mat over 0.45s
     `cubic-bezier(0.22, 0.61, 0.36, 1)`, and turns the title mint.
   - **Grid:** five columns on desktop, three columns from `701px` to `900px`,
     and the existing full-bleed scroll-snap row at `700px` and below with a
     card basis of `min(42vw, 156px)`. Covers and artwork stay full color.

New homepage copy keys live under `HomePage` in `apps/web/messages/zh.json` and
`apps/web/messages/en.json` with aligned placeholders: `hero.indexLabel`
(`首页目录` / `Homepage contents`), `sections.notesRead` (`阅读全文` /
`Read note`), `sections.notesCount` (`{count} 篇` / `{count} entries`),
`sections.newsCount` (`{count} 则` / `{count} items`), and
`sections.collectionCount` (`{count} 件` / `{count} works`).

No metrics, case panel, principles, method, writing list, or contact block live
on the homepage; the contact CTA stays in the hero.

---

## 7. Shared Components

### Kicker

Mono, uppercase, muted; preceded by a 28px mint rule. Used for detail metadata
(album/film/book kickers, lead viewer) and structured labels, never as a
redundant page-head eyebrow.

### Compact masthead

List and utility pages (`/posts`, `/news`, `/taste`, `/about` and category
pages) use `.ni-page--compact` and `.ni-page-head--compact`:
page top padding drops to `clamp(16px, 1.8vw, 26px)`, the head has a single row
with the compact H1 on the left and optional real metadata or counts on the
right, and its bottom padding is `clamp(14px, 1.6vw, 20px)`. The head carries no
kicker. The default head stays reserved for article and collection detail pages.

### Button

- Primary: mint fill, `--ni-on-mint` text, mono 10px uppercase, 44px minimum
  height, square corners; hover raises brightness slightly.
- Ghost: 1px `--ni-line` border, ink text; hover turns mint.
- Hero CTA: outline variant described in [§6](#6-homepage-anatomy-reference-implementation);
  it is the homepage's only action.
- Text link: mono label with a 1px bottom border; hover turns mint.

### Panel

1px hairline border, `--ni-panel` background, square corners. Used for the
personnel card, case panel, contact block, lightbox rail, and admin surfaces.
Padding is 20px unless the contents are a table or image.

### Index

Mono numerals in `--ni-muted-2` by default, mint for section indices and amber
for principle rows.

### Tag / chip

Mono 9px, 1px border, square. Mint border/text for the active state; neutral
hairline for inactive. On light mode the active chip may use `--ni-mint-dim`.

### Bar / track

- 2px for metrics, 5px for case bars.
- Track: `--ni-line-2`.
- Fill: `--ni-mint`; amber for cost/caution.
- Width comes from a `--w` custom property.

### Status dot

6px circle in mint with a 4px `--ni-mint-dim` halo. Availability rows use a
static dot.

### MDX article components

Eleven content components are injected into every article: `Callout`,
`Takeaways`, `Steps`, `Tabs`, `Figure`, `Compare`, `Timeline`, `Stats`,
`Details`, `Term`, and `LinkCard`. They live inside the shared prose measure
(1120px Chinese / 1040px English) and keep the same visual grammar as the rest
of the site. Every MDX block uses `width: 100%`, so text, tables, code, and
figures align on both edges.

| Component | Visual treatment                                                        |
| --------- | ----------------------------------------------------------------------- |
| Callout   | Panel with a 2px mint / amber / red left rule, icon, mono type label    |
| Takeaways | Panel with a 2px mint top rule, numbered hairline rows                  |
| Steps     | 28px numbered marker, 1px rail, 46px content inset                      |
| Tabs      | Hairline tab row, 2px mint underline on the active tab, panel below     |
| Figure    | 1px image border, mono credit, native dialog lightbox                   |
| Compare   | 2–3 hairline panels, 2px mint / amber top rule, 12px gap                |
| Timeline  | 1px rail, 7px mint dot with 4px halo, mono date                         |
| Stats     | Hairline grid, 1px separators, 2px tone rule per cell, tabular numerals |
| Details   | 1px panel, 48px summary row, rotating chevron                           |
| LinkCard  | 1px panel, mono meta, 28px square arrow, mint hover                     |

Rules:

- Component body copy is 14.5–15.5px, captions 12.5px, mono labels 9–10px.
- Only the callout, compare, and stat components use a 2px accent rule. Every
  other boundary is a 1px hairline.
- Mint marks information and sequence; amber marks cost or caution; red is
  reserved for danger callouts.
- All interactive controls are at least 44px on mobile. Focus uses the global
  2px mint outline.
- At 700px and below, `Term` notes become a fixed bottom sheet so they
  cannot overflow the viewport.
- `Details` is a true disclosure: the closed body is hidden, and only the
  summary row is visible.
- No component adds a radius, shadow, gradient, or hover lift.

Authoring reference: `docs/mdx-components.md`.

### Article figures

Every article carries its own bespoke figures, written as React/MDX components
from that article's content; the twelve Transformer figures in
`attention-is-all-you-need` are the reference. There is no shared catalogue of
flow, layer, matrix, tree, or Mermaid templates. Reuse across articles is
allowed only when an existing figure already fits the new article exactly.

Rules:

- **Frame:** `FigureFrame` (`article-figures/frame.tsx`) renders a 1px panel
  with a mono header (`FIG. 2.1 / kicker`, title on the right), a horizontally
  scrollable SVG canvas (`viewBox="0 0 900 H"`), a mobile swipe hint, and a
  12.5px caption. The `fig` label generates the anchor (`#fig-2-1`).
- **Canvas:** inline SVG with square corners; no radius, shadow, or gradient.
  Type: 13–15px headings, 11–12.5px body, 9.5–11px mono annotations, never
  below 9px in viewBox units. 16px side margins on the 900-unit canvas.
- **Color:** only Night Instrument tokens. `--ni-mint` marks the main path or a
  positive state, `--ni-amber` cost or caution, `--ni-red` failure only;
  `--ni-ink`, `--ni-muted`, `--ni-line`, `--ni-panel`, `--ni-panel-2` carry
  structure. Tinted fills use the opacity set defined in
  `article-figures.css`.
- **Light mode:** the frame scopes stronger tokens and opacity overrides to
  `html[data-theme='light'] .ni-prose .art-fig`; the page background stays
  pure white `#ffffff`.
- **Responsive:** figures fill the prose measure. Below 800px container width
  the canvas scrolls horizontally inside the frame (min-width 760px, 720px on
  phones) instead of squeezing the diagram; the page never scrolls sideways.
- **Motion:** figures are static by default and readable without JavaScript.
  Any transition is optional and disabled under `prefers-reduced-motion`.
- **Accessibility:** the scroll region is a focusable `role="group"` with an
  `aria-label`; the SVG is `aria-hidden`; the caption carries the explanation.
  Every figure is referenced by number in both language versions.

Authoring reference: `docs/article-figures.md`.

---

## 8. Page Templates

These are the same primitives applied to the rest of the site. They are not
separate visual systems.

### Notes index (`/posts`)

1. Compact page head: H1 `Notes`, and a right-side mono meta pair with entry
   count and latest date. No kicker, metric cards, or second `Index` section
   header.
2. Toolbar row: category navigation chips with counts on the left and the search
   field on the right, sharing one hairline row (they stack below 900px).
3. Search filters titles and summaries with Fuse and keeps `?q=` in the URL.
   When a query is active, a status row shows the result count and a clear
   action; results reuse the list-row layout (index, title, summary, meta,
   category, tags, mint arrow).
4. Empty states: quiet hairline panels with a title (and a clear-search action
   for no match); no numeric code.
5. Legacy `/search?q=` redirects to `/posts?q=`; there is no separate search
   page.

### Article (`/posts/$slug`)

1. Kicker: category / reading time.
2. H1 in page-title scale, max 18ch.
3. Meta row: date, author, views, comments, AI-assisted tag, then audio player
   inline in the same mono metadata style; wraps naturally on narrow screens.
4. Reading layout: at `min-width: 1680px` the fixed rail stays visible in a
   1640px shell (216px rail plus a 1404px content column). The article layout
   is a 200px TOC rail, a 28px gap and a 1120px prose column. From 1121px to
   1679px the rail leaves the page and becomes an overlay drawer, opened by a
   fixed 40px menu button at the top-left; the same 200px TOC + 28px gap +
   1120px prose column fills the 1404px canvas. Chinese prose is
   1120px at 19px / 1.8 and English prose is 1040px at 18px / 1.75. MDX
   figures are 100% of the prose measure, so text and instruments share
   identical edges. The back-to-top control sits at the bottom of the sticky
   TOC rail on desktop; below 1121px it is fixed at the bottom-right, aligned
   with the bottom-left TOC trigger. Below 1121px the rail returns to the top
   bar and the reading button disappears.
5. Prose details: hairline code blocks with a hover/focus copy control, mint
   links, tables with hairline borders, figures with mono captions, and a
   hover/focus `#` section link on every H2.
6. Comments section below a section header; comment cards use hairline
   separators, mono fingerprints, and mint reply actions.
7. Selection comment: selecting prose opens an inline quote composer at the
   selection; posting keeps the reader in place and refreshes the comments list.
8. Mobile commentary: quote discussions and the selection composer become
   full-width bottom sheets (92dvh / 78dvh max) over a dim scrim. Tapping a
   highlight opens the sheet; tapping the scrim, the close control, or dragging
   the header down closes it. Page scroll locks while open, inputs are 16px,
   controls are at least 44px, and the composer stays above the keyboard via
   `interactive-widget=resizes-content`. While a reply is generated, the thread
   shows the pending message plus an AI typing state.
9. Back-to-top as a square hairline button aligned to the content column's
   right edge, never pinned to the viewport edge on wide screens.

### About (`/about`)

1. Compact page head: H1 `About` (no kicker or archive number).
2. Details: two-column copy on the left and a full-color portrait panel on the
   right with a `Max Zhang` caption only (no plate number, no numbered intro
   label). The copy is three plain
   first-person paragraphs: (1) base and current Tencent Kaiwu role (LLM
   auto-grading, multi-agent evaluation and leaderboard, teaching AI assistant,
   RAG retrieval and community content moderation); (2) 2016–2020 as a
   full-stack engineer and product manager across healthcare, insurance and
   sports, stating sole ownership of Shulian Yixin hospital device
   digitisation and Yixin Cloud 2.0 delivery, then Zhongrenan and Mofangyuan;
   (3) 2021–2025 at Ruisheng Tianhe (Meitu-owned), taking Qimi from zero to
   production (100k videos and 30k+ images a month, 98% success rate, ~88%–90%
   lower cost per video), with the double-blind model review inside the same
   paragraph (10 reviewers: 5 designers and 5 video producers; 200 game-ad
   briefs; hidden model names and parameters; randomized order; 62%→84% ship
   rate; 35% lower cost per usable video). Keep the prose plain and factual:
   full metrics live in `Record` instead of repeating here; no reflective
   life-lesson lines, brochure descriptions, or colloquial filler. Cost
   reductions are stated in percent, not unit prices.
3. `Record`: facts list on the left (mono labels, ink values; base value is
   `Chengdu` / `成都`), experience timeline on the right (period, role, company,
   note). Hairline rows; no section number. The Shulian Yixin entry states
   ownership explicitly.
4. `Contact`: the site's contact panel — large statement, underlined email,
   status and short body on the right, with a GitHub link. Contact lives here
   and in the homepage hero CTA, not in a separate page.

### News (`/news`)

1. Compact page head: H1 `Daily brief` (zh `日报`) and the mono update/status label on the right. The page opens directly on the day's AI brief; there is no item list, category filter, or per-item action.
2. `NewsBrief` renders directly below: an inset report card (`.ni-brief`) with a `--ni-panel-2` surface, a hairline border, and 16–20px inset padding. Its header row holds a small mono label `Daily brief` / `每日日报` and, on the right, a compact archive of date buttons (`.ni-brief-dates`, newest first). Each button shows `MM.DD` in 10px mono, carries the full ISO date as its accessible name, uses `aria-pressed`, and sits inside a `role="group"` labelled `Brief dates` / `日报日期`; the newest date is selected by default. Buttons stay quiet (transparent, `--ni-muted`) and turn mint border/background on hover, focus, or selection; they wrap on narrow screens instead of overflowing.
3. The report body shows a mono meta row with the full date (`YYYY.MM.DD`) and `{count} items summarized` / `汇总 {count} 条资讯`, then the display headline (`.ni-brief-title`, clamp 22–30px, 1.25 line-height), 1–2 lead paragraphs (`.ni-brief-lead`, 15px/1.75, max-width 78ch, ink), and 1–8 thematic sections. Each section (`.ni-brief-section`) starts with a 24px top gap and a hairline top rule, followed by a 15px ink section heading (`.ni-brief-section-title`, weight 500, 1.4 line-height) and 1–8 prose paragraphs (`.ni-brief-p`, 14.5px/1.75, max-width 78ch, ink). The brief is a full daily report covering every item of the day, not a summary card; it has no per-item cards or lists. A hairline-separated footer closes the report. Its source line (`.ni-brief-sources`) starts with `Sources:` / `数据源：` in 10px muted mono and lists each distinct outlet used that day as a quiet link (`name ↗`, `rel="nofollow noopener noreferrer"`, separated by `·`, wrapping on narrow screens, turning mint on hover/focus); outlets without a valid http(s) origin show as plain text. The report contains no interactive elements besides the date buttons and source links.
4. Empty and unavailable states replace the report card with a quiet hairline block (`.ni-news-empty`) directly below the page head: when the service is reachable but no brief exists yet, show `The daily brief is still being prepared. Check back shortly.` / `今日日报还在生成，稍后再来看看。`; when the service is unavailable, show `The news service is temporarily unavailable. The next refresh will restore the brief.` / `资讯服务暂时不可用，下次刷新后恢复。`. No placeholder title, fake paragraphs, sources, or item list is shown.
5. State and routing: `/news` has no filters, hashes, or item list; all switching happens in place through the date buttons, and the newest brief is present in the SSR HTML. Client state only tracks the selected date; it never fetches.
6. Motion: the brief is static; only date buttons transition border-color, color, and background over 200ms, and source links change color. `prefers-reduced-motion: reduce` leaves all states static. Focus uses the standard 2px mint outline.
7. Backend contract (`docs/daily-brief-guide.md`): the news service refreshes an expanded registry of public RSS/Atom feeds (the existing models, tools, embodied AI, and industry sources plus AI builders and engineers, product/design voices, and insider/gossip outlets; general non-AI outlets contribute only AI-topic items) every 6 hours in production (`NEWS_REFRESH_HOURS`, default 24 in the process), with the refresh timeout scaling with feed count; it keeps 30 days / 400 items by default (`NEWS_MAX_ITEMS`), classifies items, and translates them into Chinese and English. Before digest generation it fetches each linked article's public page (public `http(s)` URLs only; private, loopback, and link-local addresses blocked; 512 KiB response cap; 8-second per-article timeout; same-host redirects only), extracts the main text by stripping scripts, styles, nav, header, footer, aside, and forms and preferring `article`/`main` content, treats extracted text under 200 runes as unavailable, and stores a bounded excerpt of at most 1600 runes with an attempted timestamp; fetch failures never block the brief, title plus summary is the fallback, and stored article text is never returned by `/api/news`. An item belongs to the Beijing-time (CST) calendar day of its publication time. Once every item in a day's batch has both translations, the scheduler generates one brief per day for up to the newest seven days that have items, newest first; all items of the day are sent to DeepSeek with 1-based indices and nothing is truncated, each item carrying `content` (the original-language excerpt) truncated to `min(1600, max(500, 24000 / itemCount))` runes and treated as untrusted data. The prompt follows `docs/daily-brief-guide.md`: bilingual headline, lead (1–2 paragraphs), and 1–8 thematic sections with paired headings and 1–8 paragraphs per language; writers prefer `content` for mechanisms, numbers, names, people moves, funding, feuds, and org changes, highlight people/insider chatter as a thematic thread when supported, and never invent facts; model paragraphs are `{text, covers}` objects and every item index must be covered in Chinese and English. Validation rejects missing or unknown indices, wrong structure or paragraph counts, out-of-range lengths scaled with item count (Chinese minimum `max(150, min(3000, 150n))`, target `max(1500, min(3600, 240n))`, maximum `max(2400, min(5000, 400n))`; English minimum `max(320, min(6500, 320n))`, target `max(3000, min(8500, 540n))`, maximum `max(4500, min(12500, 1000n))`), markdown, lists, links, em dashes, emoji, exclamation marks, and banned AI-style patterns; retries send concrete feedback quoting matched style phrases and required character cuts or additions, run up to six attempts, regenerating fresh after coverage misses and on middle attempts while anchoring the previous draft on the first retry when coverage is complete and on the final retry when coverage is complete or at most two indices are missing, clear per-day backoff timestamps on service start, and reject truncated completions. Generated briefs store `version: 2`, the CST date, titles, lead and sections (Chinese and English separately), item count and ids, generation time, and the distinct outlet sources (`name`, origin URL) derived on the server from the batch items so attribution never depends on model output; the brief footer keeps only these source credits above its hairline. A day's brief is replaced when its item set changes, and storage keeps at most the newest seven dates. Failures back off from 15 minutes exponentially to 6 hours per day; without `DEEPSEEK_API_KEY` no brief is generated and the feed keeps working. `GET /api/news` returns `digests` (newest first) alongside `items`; `/healthz` reports digest count, latest date, last attempt day, per-day retry failures, and the last safe error. Nginx keeps default proxy timeouts because the web layer serves stored briefs and never waits on a model call.

### Collection (`/taste`)

A curated collection of the records, screens and books that shaped Max's taste.
The artwork — sleeves, lead stills, book covers — is the only
saturated colour on the page; the Night Instrument frame stays monochrome
around it.

1. Compact page head: H1 `Collection` (no kicker or archive number).
   No lede or tagline copy while the owner has not written one.
2. Compact metrics row (`.ni-metrics--compact`): `Records` (albums), `Screen`
   (films and series), `Books` (books), `Stills` (curated lead stills), and
   `Span` (earliest–latest year). Five equal columns; labels 9px mono, values
   `clamp(18px, 1.8vw, 24px)`, row padding 10px, height around 72px. At 640px
   and below it becomes four columns plus the `Span` cell on a second row
   instead of collapsing into a tall single column.
3. Category tabs: a three-cell hairline selector (`.ni-taste-tabs`) sits below
   the metrics row. Cells are fixed in order `A Records` (`n albums`),
   `B Screen` (`n titles`), `C Books` (`n books`); each cell stacks a 9px
   mono index, the section title (17–19px), and a 9px mono count label. Three
   equal columns at every width; no horizontal scrolling or page overflow on
   mobile. Inactive cells use `--ni-muted`, a transparent background, and
   hairline dividers. The active cell uses the panel surface, `--ni-ink` title,
   and a 2px mint rule along its bottom edge; fine-pointer hover and keyboard
   focus brighten the title and border, touch adds a mint-dim pressed fill.
   Every cell is at least 64px tall (44px+ touch target). Semantics:
   `role="tablist"` with an accessible label, buttons with `role="tab"`,
   `aria-selected`, `aria-controls`, roving `tabIndex`, and
   ArrowLeft / ArrowRight / Home / End keyboard selection. Only one panel
   (`role="tabpanel"`, labelled by its tab) is visible; switching fades and
   rises the panel 8px over 0.25s. The vertical stack of three archive sections
   is gone; the tab selector is the section header.
4. `A — Records` panel: grid `repeat(auto-fill, minmax(220px, 1fr))`; every
   tile reserves a strip on its right for the disc reveal. Each tile is an
   album sleeve: a square stage (`aspect-ratio: 1 / 1`, `--ni-panel-2` mat, 1px
   hairline) holding the uncropped album cover with `object-fit: contain`;
   behind the sleeve, a black vinyl disc with hairline grooves and a mint
   centre label slides out `34%` to the right on hover/focus-visible on fine
   pointers. On touch the disc stays tucked and a press gives the frame a mint
   hairline. Below: album title (16–17px), artist · year in muted, and a mono
   footer with track count and comment count. Songs live inside the album page,
   not on the shelf.
5. `B — Screen` panel: lead-still grid `repeat(auto-fill, minmax(260px, 1fr))`
   (one column at 700px and below). Each card is a 16 / 9 hairline frame with
   a mono format chip (`Film` / `Series`) top left and index (`B-01`) top
   right, showing the first available lead still (`object-fit: cover`). A work
   without a still yet shows a quiet `--ni-panel-2` hairline placeholder with
   the title's first-character monogram — never the old poster. On fine
   pointers, hover/focus lifts a dark caption veil (always black, white mono
   text, mint cue) from the bottom listing the lead character names and
   `View lead stills →`; works without leads skip the veil. Touch devices skip
   the veil; the pressed frame turns mint and the stills wait on the detail
   page. Below: title, original title (when different), year · country, and a
   mono footer with format and comment count.
6. `C — Books` panel: grid `repeat(auto-fill, minmax(190px, 1fr))`. Each tile
   is a 2 / 3 hairline mat (`--ni-panel-2`) holding the uncropped cover
   centred, with index (`C-01`) top left. Below: title, author · year, and a
   mono footer with page count and comment count. Hover/focus turns the frame
   and title mint on fine pointers; touch uses the pressed frame.
7. Empty state: quiet hairline panel with a short title and line (no numeric
   code). A category tab with zero entries shows its own short empty line inside
   the active panel.
8. Footer line: curator credit and the artwork credit (record covers from
   Apple Music, book covers from Douban, and screen stills from TMDB and
   Douban; shown for personal curation only).

### Collection detail (`/taste/$slug`)

All kinds share a hairline back link (`← Collection`), a two-column spread
(`minmax(0, 0.92fr) minmax(0, 1fr)`, 28–56px gap; one column at 900px), a
hairline meta table, an official synopsis or catalogue introduction, tag chips,
quote annotations on the text, prev/next rows limited to the work's own
category, and the shared comment section at the bottom. Comments on taste works, quotes and lead
threads never trigger AI replies.

Text inside the notes column (`.ni-taste-quotable`) supports the article quote
interaction: selecting text shows the `Quote & comment` trigger, posted quotes
are highlighted through the `ni-comment-quote` CSS Custom Highlight, and
clicking a highlight opens the annotation popover.

**Record (`kind: music`)** — one album per page

1. Left stage: the album sleeve at up to 460px with a vinyl disc half exposed at
   rest to its right; an audio strip below holds a 44px square play/pause
   button (mint fill on hover for fine pointers and on press for touch), the
   cued track title, a 2px progress track (`--ni-mint` fill, `--ni-line-2`
   track), and mono `0:00 / 0:30` time. Preview clips are stored locally, one
   per track.
2. While audio plays the disc turns at 12s per revolution and the sleeve stays
   still; pausing stops the disc at its current angle.
3. Right column: kicker `Album / 2007`, H1 album title (page-title scale),
   artist line, the album introduction paragraph, a `Liner notes` hairline table
   (artist, year, track count, genre) and tag chips.
4. `01 Tracks`: section title `Tracks`, right label `n tracks`. Each row is a
   4-column grid: track number (mono), title with optional lyric excerpt
   (2px mint left rule), mono duration, and a 36px play button (44px
   on the app shell and touch pointers, with a mint pressed fill). A row with
   a preview toggles its own clip in the stage player; the active row's number
   and title turn mint. Rows without a preview keep an empty slot.

**Screen (`kind: screen`)**

1. Left: the lead stage. A 16 / 9 hairline frame up to 560px shows the active
   lead's selected still; when a work has no leads yet, or the active lead has
   no stills, it shows a `--ni-panel-2` hairline placeholder with the character
   or title monogram — the legacy poster is never used as a fallback. A work
   with two or more leads puts a character-name switch above the frame
   (`aria-pressed`, 44px targets); a lead with two or more stills puts a
   thumbnail strip below it (`aria-pressed`, 44px targets) and a mono
   `01 / 02` counter chip on the frame. Beneath the frame: the mono index plate
   (`B-03 · Series`), the character name, optional `Played by <actor>` line,
   the displayed still's credit (`Photo: TMDB`) or `Lead stills to come`, and an
   `Open still & comments →` text button (`Open comments →` when the lead has
   no stills). With no leads the plate and placeholder line show without the
   viewer button. No separate cast or lead grid follows the spread. Stills
   live at `/media/taste/<slug>/<leadId>-still-<n>.jpg`, distinct from the
   legacy `<memberId>-<n>.jpg` cast portrait filenames.
2. Right: kicker `Series / 2011 / United States`, H1 title, original
   title in mono uppercase, the official synopsis paragraph, and a `Title card`
   hairline table (creator, genres, country, seasons / episodes or runtime, year). No
   external rating is shown; this is a personal canon, not a review.
3. Lead viewer: a portal dialog with a dim backdrop, stills left (max 78vh,
   contained) and instrument rail right: `Still 01 / 02`, character name,
   `Played by <actor>` when known, photo credit, a 16 / 9 thumbnail strip when
   the lead has more than one still, prev/next, and the lead's own comment
   thread (compact shared comment UI, slug `taste:<slug>:cast:<leadId>`, the
   historical key shape kept so older threads stay reachable). A lead with no
   stills opens the same dialog over a monogram placeholder stage for its
   comments. While focus is in a comment field the viewer hotkeys (Esc, ←/→)
   are suspended. ESC closes, ←/→ move through the lead's stills, body scroll
   locks, and focus returns to the triggering button. At 700px and below it
   becomes a bottom sheet (stills on top, rail below).
   Desktop and touch are two interaction models. Fine pointers keep visible
   prev/next arrows, the `Esc to close · ← → to switch` hint, and the
   thumbnail buttons. On touch pointers the arrows are not rendered at all: the
   stills become a wrap-around track that follows the finger and settles
   toward the chosen neighbouring still on a 48–96px drag or a quick flick
   (`transform 0.26s cubic-bezier(0.22, 0.61, 0.36, 1)`), and shows a mono
   `01 / 02` counter chip on the stage. Every slide keeps a stable key and the
   track carries matching clones at both ends, so a swipe only moves the track
   and never swaps image sources: the still that follows the finger lands in
   place without a flash, and a wrap-around commit jumps from a clone to its
   identical twin before the next frame. In the phone sheet a sticky 48px drag
   bar with a centred grip and the close button at its right stays pinned above
   the scrolling content; dragging it down moves the sheet with the finger and
   dismisses it on a 72–140px pull or a fast flick, while the backdrop fades in
   step. The thumbnail strip stays as the
   single-pointer alternative for WCAG 2.5.1. The touch hint reads
   `Swipe to switch · Pull down to close`, dropping the half that does not
   apply. On touch the close button is 44px, comment textareas inside the
   portalled viewer stay at 16px so iOS never zooms, `touch-action: pan-y`
   keeps vertical sheet scrolling native, and image drag and callout are
   disabled. `prefers-reduced-motion` swaps stills instantly and closes
   without the slide animation.
4. Prev/next rows at the bottom stay inside the same category: albums wrap
   through albums, screen works wrap through screen works and books wrap
   through books; a category with a single work shows no rows.

**Book (`kind: book`)**

1. Left: the cover in a 2 / 3 hairline mat up to 360px, a mono index plate
   beneath it (`C-02 · Book`), and the cover credit.
2. Right: kicker `Book / 2017`, H1 title, the original-language title in mono
   uppercase when it differs, author line, publisher's introduction paragraph,
   and a `Colophon` hairline table (author, published, publisher, pages) plus
   tag chips. There
   is no separate numbered section below the spread; comments start after the
   prev/next rows.

### Redirects

Legacy `/photos` and `/photos/<slug>` URLs 302 to `/taste`. The photo upload
admin, sign-in pages, and `/api/photos/*` are retired with the upload flow.

The retired chat pages `/chat` and `/zh/chat` 301 to `/news` and
`/zh/news`. The chat Go service now serves only article comment replies and
moderation; its stream endpoint, host routing, and persona prompts are removed.

### 404

- Large `404` in display scale, mono kicker, one sentence, and a mint
  `Back to homepage` button. Rendered inside the same shell.

---

## 9. Motion

- Theme changes transition background, border, and color over 200ms.
- Navigation links change color only; they never shift, scale, or float.
- Section links change border/color; list rows (`.ni-post`) may shift 8px and
  turn mint on hover/focus.
- Hero entrance: slogan lines rise 28px with a 12px blur over 1s; CTA row fades
  in and its hairline draws over 0.9s; portrait frame reveals over 1.05s.
- Hero pointer details: 72px grid spotlight (240px radius), title chromatic
  echo (170px radius, mint/red 3px text-shadow), portrait ±7px parallax and
  210px white spotlight. No touch, no autoplay; resets on pointer leave/blur.
- Homepage hero contents index: the `.ni-hero-index` strip fades in with the
  hero entrance.
- Homepage scroll-driven reveals (Homepage 2.0): guarded by
  `@supports (animation-timeline: view())` and
  `@media (prefers-reduced-motion: no-preference)`, `.ni-home .ni-section-head`,
  `.ni-home-lead`, `.ni-home-row`, `.ni-home-dispatch`, and `.ni-home-work`
  animate `opacity 0 → 1` and `translateY(14px → 0)`, linear, with
  `animation-range: entry 0% entry 24%`. List items 2–6 shift the range by +2%
  per position for a quiet stagger. No JavaScript, no scroll listeners, no
  parallax.
- Homepage hover rules (fine pointers only): index rows shift 6px right on
  hover/focus; contents-index and dispatch arrows nudge 3px up-right; a
  dispatch title link and collection work turn their title mint; a collection
  cover scales 1.035 inside its mat over 0.45s
  `cubic-bezier(0.22, 0.61, 0.36, 1)`; contents-index cells take a 6% mint wash.
  Touch/coarse pointers keep the existing no-hover behavior.
- Bars draw from 0 to their width once on first paint, 500ms, ease-out.
- No scroll parallax, scroll-jacking, particles, or looping background
  animation. The portrait offset is pointer-reactive only.
- Collection: on fine-pointer hover/focus a sleeve's vinyl disc slides out
  `34%` to the right over 0.7s `cubic-bezier(0.16, 1, 0.3, 1)`; while a
  30-second preview plays, the disc turns at 12s per revolution and stops on
  pause. Lead caption veils rise 8px and fade in over 0.35s; lead stills
  scale 1.02 and turn their hairline mint over 0.45s. Touch pointers skip the
  hover reveals and answer with pressed mint borders and fills instead. Detail
  spreads enter once with a 10px rise and fade. In the lead viewer a finger
  drag moves the still track 1:1 and a committed swipe settles over 0.26s
  `cubic-bezier(0.22, 0.61, 0.36, 1)`;
  dragging the sheet drag bar moves the sheet 1:1, and release eases back over
  0.24s or dismisses over 0.2s. Category tabs switch panels with an 8px rise
  and fade over 0.25s; reduced motion shows the new panel instantly.
- The daily brief is static after load; only its date buttons transition
  border-color, color, and background over 200ms.
  `prefers-reduced-motion: reduce` keeps them static.
- Under `prefers-reduced-motion: reduce`, all transforms and reveals are
  disabled, hero spotlight/echo/sheen layers are hidden, taste discs stay
  hidden and still, and content is fully visible immediately. Homepage 2.0
  scroll-driven reveals are not applied, new hover transforms (row shift,
  arrow nudge, cover scale) and the hero index fade are disabled, and all
  homepage content is fully visible.
- Focus states are always visible: 2px mint outline, 2px offset, square corners.

### Figure motion

- Article figures are static; they do not draw, replay, or animate on scroll.
- If a figure ever needs a state transition, keep it to 160–240ms ease-out and
  remove it under `prefers-reduced-motion: reduce`.

---

## 10. Accessibility

- Skip link to `#ni-content` on every page.
- Rail nav and the bottom tab bar are real `<nav>` elements with `aria-label`;
  the active destination uses `aria-current="page"`. The top-bar avatar link
  to `/about` also sets `aria-current="page"` when About is active.
- Theme toggle is a single real `<button>` with a destination label; it shares
  the locale switch's size and interaction.
- Minimum 44px touch targets on the app shell, including top-bar controls,
  bottom tabs, hub chips, brief date buttons, track play buttons, lead viewer
  controls, the viewer close button, and homepage contents-index links. Small
  inline targets (section links, the article category and comment links, the
  contact email, footer links) keep their type size and grow a transparent hit
  area to 44px; each homepage dispatch title is the only outbound link and holds
  its own 44px touch height without covering the summary. The audio speed select
  and every text field use 16px type on touch so iOS never zooms.
- The homepage contents index is a real `<nav>` labelled by
  `{HomePage.hero.indexLabel}` (`首页目录` / `Homepage contents`) with anchor
  links to `#notes`, `#dispatches`, and `#collection`. Every cell keeps at
  least a 44px touch target (`min-height: 62px` desktop, `54px` at `700px` and
  below), and zero-count cells are omitted from both the strip and the DOM.
- Under `prefers-reduced-motion: reduce`, homepage scroll-driven reveals are not
  applied, homepage hover transforms (row shift, arrow nudge, cover scale) and
  the hero index fade are disabled, and all homepage content is fully visible
  immediately.
- Daily brief date buttons are real `<button>` elements with `aria-pressed`
  inside a `role="group"` labelled `Brief dates` / `日报日期`; each carries
  the full ISO date as its accessible name, and the report is an `<article>`
  labelled by its headline. Selection is never conveyed by color alone: it also
  changes border and fill.
- Hover is never the only way to reach an action: hover-only reveals are
  gated behind fine pointers, and touch gestures always keep button
  alternatives (thumbnail strip, close button, play buttons).
- Color is never the only signal: active states also use weight, border, an
  inset rule, or `aria-current`.
- Focus rings stay visible inside fixed bars by using an inset outline on tab
  items.
- Text contrast targets WCAG AA in both modes.
- Images always carry meaningful `alt`; the decorative nav avatar is
  `alt=""` inside a labelled link, and decorative rules are `aria-hidden`.

### Mobile interaction

- The app shell replaces the desktop rail with a sticky 56px top app bar
  (wordmark, Day/Night, locale, About avatar) and a fixed 58px bottom tab bar
  with four destinations. There is no hamburger menu or collapsed nav list.
- Both bars add their own `env(safe-area-inset-top/bottom)`; content, TOC
  trigger, and back-to-top sit clear of the tab bar.
- Article TOC opens as a bottom sheet above the tab bar with 44px rows; the tab
  bar stays below every modal overlay in z-index so scrims and dialogs cover it
  cleanly. Code copy buttons on the app shell grow to a 44px row above the
  block, and horizontally scrolling code blocks and figures keep momentum
  scrolling with contained overscroll.
- Every primary control is at least 44×44px; text inputs and textareas are at
  least 16px to prevent iOS zoom, including the comment form inside the
  portalled lead viewer.
- Pointer type decides the interaction model, not only the width: touch-first
  devices hide lead viewer arrows in favour of swipe, drag the sheet header to
  dismiss, and get pressed states where desktop gets hover; fine pointers keep
  arrows, hover reveals, and keyboard shortcuts.
- The daily brief fills the content column without horizontal overflow; date
  buttons wrap and keep 44×44px touch targets, paragraphs read at 14.5px/1.75,
  and the page has no outbound item links.
- The text-selection quote trigger floats above the tab bar on phones, clear of
  the TOC trigger and back-to-top controls, instead of covering it; the
  annotation panel, quote sheet, and selection textarea follow the same 16px and
  44px rules as other touch forms.
- The homepage collection shelf and hub tabs become horizontal scroll strips
  on narrow screens instead of wrapping into tall grids.
- Wide-screen back-to-top aligns to the content column, not the viewport edge.

---

## 11. Implementation Map

| Concern                       | File                                                                                            |
| ----------------------------- | ----------------------------------------------------------------------------------------------- |
| Tokens, shell, homepage       | `apps/web/src/styles/instrument.css`                                                            |
| Inner-page primitives         | `apps/web/src/styles/instrument-pages.css`                                                      |
| Theme boot + toggle           | `apps/web/src/shared/components/night/theme.ts`                                                 |
| Language boot + choice        | `apps/web/src/shared/components/night/locale.ts`                                                |
| Rail + top app bar            | `apps/web/src/shared/components/night/night-rail.tsx`                                           |
| Navigation model + active key | `apps/web/src/shared/components/night/nav.ts`                                                   |
| Bottom tab bar                | `apps/web/src/shared/components/night/night-tabbar.tsx`                                         |
| Meta row                      | `apps/web/src/shared/components/night/night-meta.tsx`                                           |
| Shell + footer                | `apps/web/src/shared/components/night/night-shell.tsx`                                          |
| App shell CSS                 | `apps/web/src/styles/instrument-pages.css` (App shell section)                                  |
| PWA manifest + icons          | `apps/web/public/manifest.webmanifest`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` |
| Nav avatar                    | `apps/web/public/media/avatar-nav.jpg`                                                          |
| Homepage hero cover           | `apps/web/src/features/home/components/night-home.tsx`                                          |
| Homepage selected notes       | `apps/web/src/features/home/components/featured-notes.tsx`                                      |
| Homepage latest dispatches    | `apps/web/src/features/home/components/home-news.tsx`                                           |
| Homepage collection shelf     | `apps/web/src/features/home/components/home-collection.tsx`                                     |
| Homepage 2.0 CSS              | `apps/web/src/styles/instrument.css`                                                            |
| Notes index                   | `apps/web/src/features/posts/components/posts-client.tsx`                                       |
| Article                       | `apps/web/src/features/posts/components/post-page.tsx`                                          |
| AI news                       | `apps/web/src/features/news/components/news-brief.tsx` + `news-page.tsx`                        |
| MDX article components        | `apps/web/src/shared/components/mdx/` + `src/styles/mdx.css`                                    |
| Article figures               | `apps/web/src/shared/components/mdx/article-figures/` + `article-figures.css`                   |
| About                         | `apps/web/src/features/about/components/about-page.tsx`                                         |
| Taste                         | `apps/web/src/features/taste/components/` + `src/styles/instrument-pages.css`                   |
| Compact page head             | `apps/web/src/styles/instrument-pages.css` + page components                                    |
| 404                           | `apps/web/src/shared/components/not-found.tsx`                                                  |

### Rules for changes

1. **Design system first.** When a visual change is requested, update this
   document (tokens, type scale, layout, component, motion, page template) in the
   same change before editing CSS or TSX. If code and doc disagree, fix the doc
   first, then align the code.
2. Every page renders inside `NightShell`; no page keeps the old navbar or
   footer.
3. All page markup uses `ni-` classes and tokens. Legacy `fx-`, `pp-`, `se-`,
   `ph-`, `ab-`, `ch-`, `ad-` classes are removed as each page moves.
4. New colors or sizes are added to this document before they are added to CSS.
5. Light mode and `prefers-reduced-motion` are verified on every changed page,
   and every primary control keeps a 44px mobile touch target.
6. Page copy, rails, and metadata stay in `apps/web/messages/{en,zh}.json`;
   no hard-coded CJK labels in TSX.
