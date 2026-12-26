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
  writing (`/posts`), AI news (`/news`), the collection (`/taste`),
  about, and the Round Table (`/chat`).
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
- Artwork — album sleeves, posters, cast portraits — stays in full color.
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

| Role               | Size                        | Weight    | Tracking   | Notes                                                                                                |
| ------------------ | --------------------------- | --------- | ---------- | ---------------------------------------------------------------------------------------------------- |
| Hero H1            | `clamp(42px, 5.45vw, 80px)` | 450 / 340 | `-0.038em` | Two-line uppercase slogan; line 2 mint and 340; line-height 0.97; mobile `clamp(34px, 10.8vw, 54px)` |
| Hero H1 (zh pages) | same                        | same      | same       | Slogan stays Latin with `lang="en"`; Chinese chrome never shrinks the hero                           |
| Page H1            | `clamp(42px, 5.4vw, 70px)`  | 470       | `-0.055em` | Detail pages, max 16ch, line-height 1.02; zh `clamp(32px, 4.2vw, 54px)`                              |
| Compact page H1    | `clamp(26px, 2.6vw, 34px)`  | 470       | `-0.045em` | Notes, News, Collection, About, Round Table mastheads; zh `clamp(22px, 2.2vw, 28px)`                 |
| Section title      | `clamp(22px, 2.3vw, 29px)`  | 470       | `-0.035em` | Section header, line-height 1.1                                                                      |
| Case H3            | `clamp(34px, 3.8vw, 50px)`  | 450       | `-0.055em` | Max 10ch                                                                                             |
| Metric value       | `clamp(34px, 3.3vw, 50px)`  | 430       | `-0.06em`  | Tabular numerals                                                                                     |
| Body               | `15.5px`                    | 400       | `-0.012em` | Line-height 1.55                                                                                     |
| Secondary body     | `12.5–13px`                 | 400       | 0          | Line-height 1.55                                                                                     |
| Mono label         | `9–10px`                    | 400       | `0.12em`   | Uppercase, JetBrains Mono; zh tracking `0.04em`                                                      |
| Article prose (zh) | `19px`                      | 400       | `0`        | Line-height 1.8, max 1120px                                                                          |
| Article prose (en) | `18px`                      | 400       | `0`        | Line-height 1.75, max 1040px                                                                         |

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
- **Meta row:** 34px top padding, bottom hairline; a single mono path label with
  a mint dot on the left. There is no status or action cluster in the meta row;
  the Day/Night and locale controls live in the rail.
- **Footer:** hairline top, mono links, always at the end of the content column.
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
  five equal destinations: `Overview → /`, `Notes → /posts`,
  `News → /news`, `Collection → /taste`, `Round Table → /chat`. Each tab
  shows a 19px line icon above a mono label. The active tab uses `--ni-mint`,
  an inset 2px top rule, and `aria-current="page"`. About is the sixth primary
  destination and lives in the top-bar avatar instead of a sixth tab. The
  `/login` auth variant renders no tab bar.
- **Content plate:** `.ni-inner` uses `clamp(16px, 4vw, 32px)` gutters, 20px
  top padding, and bottom padding of `tab bar + safe-area + 32px`. The meta row
  is hidden. Scroll padding accounts for both bars so anchors clear the app bar
  and the final comments clear the tab bar.
- **Floating controls:** the article TOC trigger and back-to-top sit 14px above
  the tab bar on the left and right edges. TOC sheets, selection comments, quote
  popovers, and dialogs keep their z-index above the tab bar (z-index 50).
- **Round Table:** the layout stacks to one column. The composer dock sticks
  above the tab bar; while the composer field has focus the tab bar slides away
  and the dock pins to the bottom so typing is not obstructed.
- **Horizontal strips:** at 700px and below the homepage collection shelf becomes
  a full-bleed scroll-snap row of cards sized `min(42vw, 156px)`. Hub tabs and
  news filters are full-bleed single-row scroll strips on the app shell, with
  44px touch targets.
- **Footer:** the app shell tightens footer spacing into a single line and drops
  what the shell already shows: the brand line (app bar), the nav links and the
  chat link (tab bar), and the location (home hero). The row keeps only the
  GitHub and email links plus the copyright, so it never wraps on phones.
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
2. Primary navigation, each row numbered `01–06` and separated by hairlines:
   `01 Overview → /`, `02 Notes → /posts`, `03 News → /news`,
   `04 Collection → /taste`, `05 Round Table → /chat`,
   `06 About → /about`. The active destination uses `--ni-mint`, a 2px mint left
   rule, and `aria-current="page"`. Hover and focus are color-only—no
   translation, scale, or floating.
3. Bottom preferences: locale switch and Day/Night toggle (`ni-rail-prefs`), and
   `N°01` at the end.
4. On app-shell devices (see above): the rail is replaced by the sticky top app
   bar, and primary navigation moves to the fixed bottom tab bar.

### Meta row copy

| Page        | Left label                     |
| ----------- | ------------------------------ |
| Home        | `Chengdu / 2026`               |
| Notes       | `Notes / 2026 / Index`         |
| News        | `News / 2026 / Index`          |
| Article     | `Notes / 2026 / Article`       |
| About       | `Profile / 2026 / About`       |
| Collection  | `Archive / 2026 / Collection`  |
| Round Table | `Channel / 2026 / Round Table` |
| Admin       | `Private / 2026 / Admin`       |
| Login       | `Private / 2026 / Access`      |
| MDX gallery | `Lab / 2026 / MDX components`  |

Chinese pages mirror these labels through `Common.meta.labels` in
`apps/web/messages/zh.json`. The path label starts with a mint dot; no right-side
status text is shown.

---

## 6. Homepage Anatomy (reference implementation)

Homepage renders five numbered blocks inside the shell, then the shared footer:

1. **Hero** — two-column cover, `minmax(0, 1fr) clamp(280px, 33%, 356px)`,
   vertically centered, gap `clamp(24px, 3.2vw, 48px)`, padding
   `clamp(34px, 4.2vw, 56px)` top and `clamp(30px, 3.4vw, 46px)` bottom.
   - **Left copy column:** two-line uppercase slogan `BUILD HARDER.` (ink,
     weight 450) and `GLITCH LOUDER.` (mint, weight 340), `lang="en"` in both
     locales. No kicker, lede, Chinese subline, or secondary buttons.
   - **Single CTA:** outline mint hairline with a 7% mint wash, mono 11px
     uppercase, 48px minimum height, `44px` arrow compartment separated by a
     hairline; hover/focus fills mint with page-colored text, the arrow nudges
     3px up-right, and a one-shot sheen sweeps across. A hairline extends to the
     right of the CTA row.
   - **Right personnel card:** 1px hairline panel, full-bleed full-color portrait
     in a 4 / 4.85 crop (mobile 4 / 4.15, `object-position: 50% 22%`). A dark
     top/bottom scrim carries the overlay text: top row `● Based in Chengdu` and
     `Fig. 01`; bottom caption with `Max Zhang`, role, location in mono white,
     and a white hairline tag such as `Open to AI PM roles`.
   - **Pointer-reactive details (fine pointers only):** the page grid lights up
     inside a 240px mint spotlight following the cursor; a mint/red chromatic
     echo appears around the title inside a 170px circle; the portrait shifts up
     to 7px against the pointer and catches a 210px white spotlight inside the
     photo. All of it resets on pointer leave or window blur.
   - **Entrance:** slogan lines reveal with a blur + 28px rise (1s), CTA fades
     and its hairline draws (0.9s), portrait frame reveals (1.05s).
   - At `700px` and below the grid collapses to one column; the CTA hairline
     hides; slogan becomes `clamp(34px, 10.8vw, 54px)`.
2. **Selected notes (`#notes`)** — section header with index `02`, title
   `Selected notes` (localized), and right link `All notes ↗` to `/posts`.
   Below is the shared `PostItem` list: index, title, category, date, mint
   arrow; hover shifts the row 8px and turns the title mint. Section index `01`
   is reserved for the hero.
3. **Latest news (`#dispatches`)** — section header with index `03`, local
   title `Latest dispatches`, and right link `All news ↗` to `/news`. The
   newest five items reuse the news row grammar (category tag, source, time,
   external title link with mint arrow, one-line summary). When the news service
   has no items, this block is omitted entirely instead of showing an error.
4. **Collection (`#collection`)** — section header with index `04`, title
   `Collection`, and right link `Browse collection ↗` to `/taste`. Five
   curated works (mixed album, screen and book) sit in one hairline shelf:
   evenly sized 4 / 5 mats holding each uncropped cover, with title and one
   muted meta line underneath. Covers stay full color; hover turns the mat
   border and title mint.
5. **Round Table (`#round-table`)** — section index `05`; a single hairline
   panel split into copy on the left (title, one short line, mint text link
   `Join the table →` to `/chat`) and a decorative ellipse of twenty mono
   monograms on the right. The monograms are typographic markers, not portraits.
   On narrow screens the ellipse sits above the copy and scales down.

No metrics, case panel, principles, method, writing list, or contact block live
on the homepage; the contact CTA stays in the hero.

---

## 7. Shared Components

### Kicker

Mono, uppercase, muted; preceded by a 28px mint rule. Used at the top of every
page and major section intro.

### Compact masthead

List and utility pages (`/posts`, `/news`, `/taste`, `/about`, `/chat`
and category pages) use `.ni-page--compact` and `.ni-page-head--compact`:
page top padding drops to `clamp(16px, 1.8vw, 26px)`, the head has a single row
with the kicker and compact H1 on the left and optional mono metadata or counts
on the right, and its bottom padding is `clamp(14px, 1.6vw, 20px)`. The default
head stays reserved for article and collection detail pages.

### Button

- Primary: mint fill, `--ni-on-mint` text, mono 10px uppercase, 44px minimum
  height, square corners; hover raises brightness slightly.
- Ghost: 1px `--ni-line` border, ink text; hover turns mint.
- Hero CTA: outline variant described in [§6](#6-homepage-anatomy-reference-implementation);
  it is the homepage's only action.
- Text link: mono label with a 1px bottom border; hover turns mint.

### Panel

1px hairline border, `--ni-panel` background, square corners. Used for the
personnel card, case panel, contact block, lightbox rail, chat shell, and admin
surfaces. Padding is 20px unless the contents are a table or image.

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
static dot; streaming chat uses a pulse that is disabled under reduced motion.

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

1. Compact page head: kicker `Notes 002 / Index`, H1 `Notes`, and a right-side
   mono meta pair with entry count and latest date. No metric cards and no second
   `Index` section header.
2. Toolbar row: category navigation chips with counts on the left and the search
   field on the right, sharing one hairline row (they stack below 900px).
3. Search filters titles and summaries with Fuse and keeps `?q=` in the URL.
   When a query is active, a status row shows the result count and a clear
   action; results reuse the list-row layout (index, title, summary, meta,
   category, tags, mint arrow).
4. Empty states: `000 / No notes` and `000 / No match` panels.
5. Legacy `/search?q=` redirects to `/posts?q=`; there is no separate search
   page.

### Article (`/posts/$slug`)

1. Kicker: category / reading time.
2. H1 in page-title scale, max 18ch.
3. Meta row: date, author, views, comments, AI-assisted tag, then audio player
   inline in the same mono metadata style; wraps naturally on narrow screens.
4. Reading layout: at `min-width: 1680px` the fixed rail stays visible in a
   1640px shell (216px rail plus a 1404px content column). The article layout
   is a 200px TOC rail, a 28px gap and a 1120px prose column; the meta row
   keeps its path label. From 1121px to 1679px the rail leaves the page and
   becomes an overlay drawer, opened by a fixed 40px menu button at the
   top-left; the meta row keeps only the path label and the same 200px TOC +
   28px gap + 1120px prose column fills the 1404px canvas. Chinese prose is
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

1. Compact page head: kicker `Personnel file 001 / Details`, H1 `About`.
2. `01 Details`: two-column copy on the left and a full-color portrait panel
   on the right with `Max Zhang` / `Plate 01` caption. The copy runs longer
   than a short bio: early years, the 2016 Shulian Yixin chapter with explicit
   ownership, the Ruisheng Tianhe AI advertising platform, and the current
   Tencent Kaiwu work. The Qimi double-blind model review (10 reviewers: 5
   designers and 5 video producers; 200 game-ad briefs; hidden model names and
   parameters; randomized order; 62%→84% ship rate; 35% lower cost per usable
   video) lives inside the Ruisheng Tianhe paragraph instead of a separate
   numbered section. Cost reductions are stated in percent, not unit prices.
3. `02 Record`: facts list on the left (mono labels, ink values), experience
   timeline on the right (period, role, company, note). Hairline rows. The
   Shulian Yixin entry states ownership explicitly.
4. `03 Contact`: the site's contact panel — large statement, underlined email,
   status and short body on the right, with a GitHub link. Contact lives here
   and in the homepage hero CTA, not in a separate page.

### News (`/news`)

1. Compact page head: kicker `News 003 / Daily sweep`, H1 `News`, and the mono
   update/status label on the right.
2. `NewsFeed` renders directly below with no second heading: category filters
   (`All`, `Models`, `Tools`, `Embodied AI`, `Industry`) with counts and a
   hairline-divided list.
3. Each item: category tag, source, timestamp, external title link with a mint
   arrow (`rel="nofollow noopener noreferrer"`), and optional summary. Empty and
   unavailable states render inside the same section frame.

### Collection (`/taste`)

A curated collection of the records, screens and books that shaped Max's taste.
The artwork — sleeves, posters, book covers, cast portraits — is the only
saturated colour on the page; the Night Instrument frame stays monochrome
around it.

1. Compact page head: kicker `Archive 004 / Collection` and H1 `Collection`.
   No lede or tagline copy while the owner has not written one.
2. Compact metrics row (`.ni-metrics--compact`): `Records` (albums), `Screen`
   (films and series), `Books` (books), `Plates` (curated cast portraits), and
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
5. `B — Screen` panel: poster grid `repeat(auto-fill, minmax(210px, 1fr))`.
   Each poster is a 2 / 3 hairline frame with a mono format chip
   (`Film` / `Series`) top left and index (`B-01`) top right. On fine pointers,
   hover/focus lifts a dark caption veil (always black, white mono text, mint
   cue) from the bottom listing the first cast names and
   `View cast plates →`. A title without cast plates (an animated film, for
   example) lists its genres and uses `View details →` instead. Touch devices
   skip the veil and keep the poster clean; the pressed frame turns mint and
   the plates wait on the detail page. Below: title, original title,
   year · creator, comment count.
6. `C — Books` panel: grid `repeat(auto-fill, minmax(190px, 1fr))`. Each tile
   is a 2 / 3 hairline mat (`--ni-panel-2`) holding the uncropped cover
   centred, with index (`C-01`) top left. Below: title, author · year, and a
   mono footer with page count and comment count. Hover/focus turns the frame
   and title mint on fine pointers; touch uses the pressed frame.
7. Empty state: `000 / Archive empty` panel with a short line. A category tab
   with zero entries shows its own short empty line inside the active panel.
8. Footer line: curator credit and the artwork credit (record covers from
   Apple Music, screen posters from TMDB, book covers and cast portraits from
   Douban; shown for personal curation only).

### Collection detail (`/taste/$slug`)

All kinds share a hairline back link (`← Collection`), a two-column spread
(`minmax(0, 0.92fr) minmax(0, 1fr)`, 28–56px gap; one column at 900px), a
hairline meta table, an official synopsis or catalogue introduction, tag chips,
quote annotations on the text, prev/next rows limited to the work's own
category, and the shared comment section at the bottom. Comments on taste works, quotes and cast plate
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

1. Left: the poster at up to 400px in a 2 / 3 hairline frame with a mono index
   plate beneath it (`B-03 · Series`).
2. Right: kicker `Series / 2011 / United States`, H1 title, original
   title in mono uppercase, the official synopsis paragraph, and a `Title card`
   hairline table (creator, genres, country, seasons / episodes or runtime, year). No
   external rating is shown; this is a personal canon, not a review. A title
   with no cast plates skips step 3 entirely.
3. `01 Cast plates`: section title `Cast`, right label `n people / m plates`.
   Grid `repeat(auto-fill, minmax(168px, 1fr))`; 4 / 5 portrait frames with a
   1px hairline. Each plate is a button holding the curated portrait, mono
   index (`P-01`), then the actor's name, Latin name in mono, and `as <role>`.
   A member without a photo falls back to a hairline monogram panel.
4. Cast viewer: a portal dialog with a dim backdrop, photo left (max 76vh) and
   instrument rail right: `Plate 01 / 02`, actor name, role, photo credit, a
   thumbnail strip of that actor's selected photos, prev/next, and the member's
   own comment thread (compact shared comment UI, slug
   `taste:<slug>:cast:<memberId>`). While focus is in a
   comment field the viewer hotkeys (Esc, ←/→) are suspended. ESC closes, ←/→
   move through the actor's photos, body scroll locks, and focus returns to the
   triggering plate. At 700px and below it becomes a bottom sheet (photo on top,
   rail below).
   Desktop and touch are two interaction models. Fine pointers keep visible
   prev/next arrows, the `Esc to close · ← → to switch` hint, and the
   thumbnail buttons. On touch pointers the arrows are not rendered at all: the
   photo becomes a wrap-around track that follows the finger and settles
   toward the chosen neighbouring plate on a 48–96px drag or a quick flick
   (`transform 0.26s cubic-bezier(0.22, 0.61, 0.36, 1)`), and shows a mono
   `01 / 02` counter chip on the stage. Every slide keeps a stable key and the
   track carries matching clones at both ends, so a swipe only moves the track
   and never swaps image sources: the plate that follows the finger lands in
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
   disabled. `prefers-reduced-motion` swaps plates instantly and closes
   without the slide animation.
5. Prev/next rows at the bottom stay inside the same category: albums wrap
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

### Round Table (`/chat`)

- A normal shell page; no lobby and no guest picking. All twenty guests are
  seated from the start and the page is opened directly. On the app shell the
  footer is hidden so the conversation fills the screen above the tab bar.
- Compact page head: kicker `Channel 005 / Round Table`, H1 `Round Table`,
  right-side meta with `20 at the table`, quota `used / 100`, status dot, and a
  small clear-conversation menu. A round costs one credit regardless of how
  many guests reply.
- Layout: on desktop a two-column grid `minmax(0, 0.95fr) minmax(0, 1.05fr)`;
  the left stage is sticky at `top: 24px` with a maximum height of `68vh`; the
  right talk column is `calc(100dvh - 220px)` (min 520px) with an internally
  scrolling thread and the composer docked at its bottom. At 1120px and below
  the columns stack, the stage is centered at up to 500px wide, and the
  composer stays sticky to the bottom of the viewport.
- Stage (orbital round table): a framed observation plate in the Night
  Instrument language, drawn entirely with DOM, CSS, and SVG (no WebGL chunk).
  A hairline outer ellipse (rx 41%, ry 28.5%, centered at 50% / 43%) and a
  fixed twenty-tick bezel read as the table rim, with a fainter inner ellipse
  marking the well and ticks sitting between the seat stations. A matte signal
  dial (21% of the stage width) sits at the center: a flat ink disc with a
  hairline rim, a concentric hairline ring, twelve index ticks, a hairline
  label ring, and a small mint lamp; no gloss, gradient shading, or drop
  shadow. The twenty guests are circular monogram tokens riding the ellipse;
  depth scales them from 0.67 at the back to 1.17 at the front and fades them
  from 0.38 to 1, with z-index following depth. The
  front position is the focused seat, and a readout inside the bottom of the
  plate shows `NN / 20`, the guest's short name, and their field. In dark mode
  the plate is obsidian with an ink-black dial, pale hairlines, and a mint
  lamp; in light mode it is warm paper with a paper-white dial, dark hairlines,
  and an emerald lamp.
- Stage interaction: dragging horizontally rotates the orbit with pointer
  capture and inertia, then snaps to the nearest seat (about 2.2 stage widths
  per revolution); `touch-action: pan-y` keeps vertical page scrolling native.
  The strip shows a small mono hint at its right edge (`Drag to orbit · Tap a
  seat` / `拖动旋转 · 点按聚焦`, hidden from assistive tech).
  Clicking or tapping a token turns it to the front; non-drag movement above a
  small threshold cancels the click. Hover lifts and brightens a token on fine
  pointers. When the active speaker changes, the orbit turns that guest to the
  front with a 420–650ms ease-out tween; the dial lamp breathes, hairline
  ripples expand from the dial rim, and a mint hairline beam runs from the dial
  to the active token, tracked on the orbit even if the reader drags away.
  Pointer movement on fine pointers shifts the dial plate and its outer wash by
  a couple of pixels. Idle orbit drift and autoplay are off. The stage is
  decorative (`aria-hidden`), while the strip under it stays the accessible
  readout: `Round · Name, Field` while someone speaks and the roster count when
  idle, inside `aria-live="polite"`.
- Stage motion and fallback: seat positions render deterministically on the
  server from the first focused seat (the active guest when present, otherwise
  seat 01), so SSR and hydration match. The client controller updates left, top,
  transform, opacity, z-index, and the beam with rAF only while dragging or
  settling; it idles when still. Under
  `prefers-reduced-motion: reduce` drag, inertia, parallax, dial ripples, and
  lamp breathing stop, and the beam holds still; clicking or a speaker change
  jumps to the target instantly. Without JavaScript the static orbital plate
  and the readout still render.
- Thread: local-only messages. User messages align right with a mint-dim
  surface; guest messages align left with a panel surface and a mono name/field
  header; the streaming guest uses typing dots or a mint caret. While the host
  picks a speaker the pending bubble reads `Taking the question…`.
- Empty state: one short line, three starter questions that span product,
  evaluation and leverage, and privacy labels.
- Composer: textarea, mint send button, keyboard hint, character count.
- Every guest is an AI perspective distilled from public material, not the
  person. The host picks one responder on the first round (or a random guest
  when the topic is unclear) and at most two on later rounds; a second
  responder sees the first reply and is instructed to add or disagree, not
  repeat. Named guests take priority.
- Security/limits stay visible: the masthead shows quota `used / 100`;
  `BUSY`, `SERVICE_BUSY`, `DAILY_LIMIT`, and `SERVICE_DAILY_LIMIT` use the
  existing amber notice or the red limit state.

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
- Bars draw from 0 to their width once on first paint, 500ms, ease-out.
- No scroll parallax, scroll-jacking, particles, or looping background
  animation. The portrait offset is pointer-reactive only.
- Collection: on fine-pointer hover/focus a sleeve's vinyl disc slides out
  `34%` to the right over 0.7s `cubic-bezier(0.16, 1, 0.3, 1)`; while a
  30-second preview plays, the disc turns at 12s per revolution and stops on
  pause. Poster caption veils rise 8px and fade in over 0.35s; cast portraits
  scale 1.02 and turn their hairline mint over 0.45s. Touch pointers skip the
  hover reveals and answer with pressed mint borders and fills instead. Detail
  spreads enter once with a 10px rise and fade, cast plates staggered 40ms
  apart. In the cast viewer a finger drag moves the plate track 1:1 and a
  committed swipe settles over 0.26s `cubic-bezier(0.22, 0.61, 0.36, 1)`;
  dragging the sheet drag bar moves the sheet 1:1, and release eases back over
  0.24s or dismisses over 0.2s. Category tabs switch panels with an 8px rise
  and fade over 0.25s; reduced motion shows the new panel instantly.
- Round Table stage: dragging rotates the orbit one-to-one, release carries
  velocity with friction and eases into the nearest seat; clicking a token or a
  speaker change turns it to the front with a 420–650ms ease-out tween. The dial
  holds still at idle; a speaking guest starts the lamp breathing, expanding
  hairline ripples from the dial rim, and the flowing dashed beam to the active
  token. Fine pointers shift the dial plate and its outer wash by a couple of
  pixels; the animation loop runs only while dragging or settling. Under
  `prefers-reduced-motion: reduce` the orbit is static, and focus and speaker
  changes jump without motion or ripples.
- Under `prefers-reduced-motion: reduce`, all transforms and reveals are
  disabled, hero spotlight/echo/sheen layers are hidden, taste discs stay
  hidden and still, and content is fully visible immediately.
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
  bottom tabs, hub chips, news filters, composer actions, track play buttons,
  cast viewer controls, and the viewer close button. Small inline targets
  (section links, the article category and comment links, the contact email,
  footer links) keep their type size and grow a transparent hit area to 44px;
  news rows use a stretched title link so the whole item can be tapped. The
  audio speed select and every text field use 16px type on touch so iOS never
  zooms.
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
  with five destinations. There is no hamburger menu or collapsed nav list.
- Both bars add their own `env(safe-area-inset-top/bottom)`; content, TOC
  trigger, back-to-top, and the chat composer sit clear of the tab bar.
- Article TOC opens as a bottom sheet above the tab bar with 44px rows; the tab
  bar stays below every modal overlay in z-index so scrims and dialogs cover it
  cleanly. Code copy buttons on the app shell grow to a 44px row above the
  block, and horizontally scrolling code blocks and figures keep momentum
  scrolling with contained overscroll.
- Every primary control is at least 44×44px; text inputs and textareas are at
  least 16px to prevent iOS zoom, including the comment form inside the
  portalled cast viewer.
- Pointer type decides the interaction model, not only the width: touch-first
  devices hide cast viewer arrows in favour of swipe, drag the sheet header to
  dismiss, and get pressed states where desktop gets hover; fine pointers keep
  arrows, hover reveals, and keyboard shortcuts.
- On the Round Table page the stage stacks above the thread (at most 280px tall,
  226–280px at phone widths, and collapsed entirely at 760px height or less so
  the starters keep priority); horizontal drags rotate the orbit while vertical
  drags scroll the page, and the composer dock sticks above the tab bar;
  the app shell drops the footer so the dock rests just above the tab bar at the
  end of the scroll. On a 390×844 screen the empty state keeps all three starters
  and the dock visible together, laid out as 44px rows with the index inline;
  the short privacy row in the dock is hidden on the app shell because the empty
  state already carries it, and the desktop keyboard hint
  (`ENTER 发送 · SHIFT+ENTER 换行`) is hidden
  on coarse pointers in favour of the send button and a right-aligned character
  count. On short phones (640px tall
  or less) the intro line and character counter step aside and the starter list
  runs gutter to gutter, so the three starters, the privacy labels and the
  composer still fit on one screen down to 320×568. When the composer field has
  focus the tab bar slides away and the dock pins to the bottom edge, including
  its safe-area padding.
- The text-selection quote trigger floats above the tab bar on phones, clear of
  the TOC trigger and back-to-top controls, instead of covering it; the
  annotation panel, quote sheet, and selection textarea follow the same 16px and
  44px rules as other touch forms.
- The homepage collection shelf, hub tabs, and news filters become horizontal
  scroll strips on narrow screens instead of wrapping into tall grids.
- Wide-screen back-to-top aligns to the content column, not the viewport edge.

---

## 11. Implementation Map

| Concern                         | File                                                                                            |
| ------------------------------- | ----------------------------------------------------------------------------------------------- |
| Tokens, shell, homepage         | `apps/web/src/styles/instrument.css`                                                            |
| Inner-page primitives           | `apps/web/src/styles/instrument-pages.css`                                                      |
| Theme boot + toggle             | `apps/web/src/shared/components/night/theme.ts`                                                 |
| Language boot + choice          | `apps/web/src/shared/components/night/locale.ts`                                                |
| Rail + top app bar              | `apps/web/src/shared/components/night/night-rail.tsx`                                           |
| Navigation model + active key   | `apps/web/src/shared/components/night/nav.ts`                                                   |
| Bottom tab bar                  | `apps/web/src/shared/components/night/night-tabbar.tsx`                                         |
| Meta row                        | `apps/web/src/shared/components/night/night-meta.tsx`                                           |
| Shell + footer                  | `apps/web/src/shared/components/night/night-shell.tsx`                                          |
| App shell CSS                   | `apps/web/src/styles/instrument-pages.css` (App shell section)                                  |
| PWA manifest + icons            | `apps/web/public/manifest.webmanifest`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` |
| Nav avatar                      | `apps/web/public/media/avatar-nav.jpg`                                                          |
| Homepage hero                   | `apps/web/src/features/home/components/night-home.tsx`                                          |
| Homepage selected notes         | `apps/web/src/features/home/components/featured-notes.tsx`                                      |
| Homepage news/collection/invite | `apps/web/src/features/home/components/`                                                        |
| Round Table stage               | `apps/web/src/features/chat/components/round-table-stage.tsx` + `round-table-orbit.ts`          |
| Notes index                     | `apps/web/src/features/posts/components/posts-client.tsx`                                       |
| Article                         | `apps/web/src/features/posts/components/post-page.tsx`                                          |
| AI news                         | `apps/web/src/features/news/components/news-feed.tsx` + `news-page.tsx`                         |
| MDX article components          | `apps/web/src/shared/components/mdx/` + `src/styles/mdx.css`                                    |
| Article figures                 | `apps/web/src/shared/components/mdx/article-figures/` + `article-figures.css`                   |
| About                           | `apps/web/src/features/about/components/about-page.tsx`                                         |
| Taste                           | `apps/web/src/features/taste/components/` + `src/styles/instrument-pages.css`                   |
| Round Table                     | `apps/web/src/features/chat/components/chat-interface.tsx`                                      |
| Compact page head               | `apps/web/src/styles/instrument-pages.css` + page components                                    |
| 404                             | `apps/web/src/shared/components/not-found.tsx`                                                  |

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
