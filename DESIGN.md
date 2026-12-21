# Design System: Max Zhang

> **Source of truth:** this document plus the Night Instrument implementation in
> `apps/web/src/styles/instrument.css`, `instrument-pages.css`, `mdx.css`,
> `mdx-motion.css`, `mdx-instruments.css`, and the components named in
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
  writing (`/posts`), AI news (`/news`), photography, about, the Long
  Table (`/chat`), admin, and login.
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
- Photography stays in full color. Never grayscale or invert it.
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
| Page H1            | `clamp(42px, 5.4vw, 70px)`  | 470       | `-0.055em` | Inner pages, max 16ch, line-height 1.02; zh `clamp(32px, 4.2vw, 54px)`                               |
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
- **Breakpoints:** `1120px` rail collapses to a top bar and the rail end hides;
  `900px` legacy two-column blocks stack; `700px` hero stacks to one column and
  the rail nav collapses behind a 44px menu button that expands the full
  navigation as a vertical hairline list.

### Rail contents (top to bottom)

1. `MZ®` wordmark.
2. Primary navigation, each row numbered `01–06` and separated by hairlines:
   `01 Overview → /`, `02 Notes → /posts`, `03 News → /news`,
   `04 Photography → /photos`, `05 Long Table → /chat`,
   `06 About → /about`. The active destination uses `--ni-mint`, a 2px mint left
   rule, and `aria-current="page"`. Hover and focus are color-only—no
   translation, scale, or floating.
3. Bottom preferences: locale switch and Day/Night toggle (`ni-rail-prefs`), and
   `N°01` at the end.
4. At `1120px` and below: brand, nav row, and compact controls live in a top bar.
   At `700px` and below: brand, Day/Night, locale, and a 44px menu button; the
   same six links expand below the bar as a vertical hairline list.

### Meta row copy

| Page          | Left label                                               |
| ------------- | -------------------------------------------------------- |
| Home          | `Chengdu / 2026`                                         |
| Notes         | `Notes / 2026 / Index`                                   |
| News          | `News / 2026 / Index`                                    |
| Article       | `Notes / 2026 / Article`                                 |
| About         | `Profile / 2026 / About`                                 |
| Photography   | `Archive / 2026 / Photography`                           |
| Long Table    | `Channel / 2026 / Long Table`                            |
| Admin         | `Private / 2026 / Admin`                                 |
| Login         | `Private / 2026 / Access`                                |
| MDX galleries | `Lab / 2026 / MDX components` (and Motion / Instruments) |

Chinese pages mirror these labels through `Common.meta.labels` in
`apps/web/messages/zh.json`. The path label starts with a mint dot; no right-side
status text is shown.

---

## 6. Homepage Anatomy (reference implementation)

Homepage renders exactly two blocks inside the shell, then the shared footer:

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
   is reserved for the hero. No metrics, case panel, principles, method, writing
   list, or contact block live on the homepage; AI news lives at `/news`.

---

## 7. Shared Components

### Kicker

Mono, uppercase, muted; preceded by a 28px mint rule. Used at the top of every
page and major section intro.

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
of the site. Every MDX figure uses `width: 100%`, so text, tables, code, and
instruments align on both edges.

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
- At 700px and below, `Matrix` shows numbered markers only and the legend
  carries the titles; `Term` notes become a fixed bottom sheet so they cannot
  overflow the viewport.
- `Details` is a true disclosure: the closed body is hidden, and only the
  summary row is visible.
- No component adds a radius, shadow, gradient, or hover lift.

Authoring reference: `docs/mdx-components.md`.

### Animated MDX figures

Ten animated figures extend the same visual grammar. They explain relationships
rather than decorate the page: sequence, feedback, hierarchy, branching,
trade-offs, composition, before/after, magnitude, time, and trend.

| Component     | Motion                                                     |
| ------------- | ---------------------------------------------------------- |
| `Flow`        | Connector draws, nodes settle, one pulse crosses           |
| `Loop`        | Ring draws, nodes settle, one point orbits                 |
| `Layers`      | Layers settle, one signal travels down the rail            |
| `Tree`        | Branches settle in reading order                           |
| `Matrix`      | Axes draw, items fade into position                        |
| `Orbit`       | Spokes draw, satellites settle, one point crosses the ring |
| `BeforeAfter` | Switch sides or wipe a divider; no autoplay                |
| `Bars`        | Bars grow to their values                                  |
| `Sequence`    | Rail settles, active stage moves on click / arrow keys     |
| `Curve`       | Axes draw, the line draws, points settle                   |

Rules:

- One shot by default; continuous motion is opt-in (`Loop` / `Orbit`
  `autoLoop`) and pauses offscreen.
- SSR renders the final state. Figures already visible at mount stay static so
  content never disappears and replays after hydration.
- No ambient sweep, particles, parallax, scroll-jacking, or looping background
  motion. No `drop-shadow` glow; use `--ni-mint-dim` halos.
- 2px accent rules are reserved for the three static components above, active
  tab/sequence indicators, and chart strokes. Component boundaries stay 1px.
- Text-heavy figures use HTML/CSS; geometric figures use inline SVG. Both use
  only `--ni-*` tokens.
- All controls are 44px on mobile and keyboard reachable. Charts expose an
  equivalent hidden table; plots and SVG nodes have visible HTML legends.
- `prefers-reduced-motion: reduce` shows the final state immediately; content
  and interactions remain available.

Authoring reference: `docs/mdx-animations.md`.

### Interactive instruments

Eleven block instruments sit above the animated figures, plus an inline `Term`
and a sandboxed `Sketch` escape hatch. They are question-shaped, not
shape-shaped: a context budget, a sampling distribution, an eval failure grid,
an agent trace, a cost/latency split, a prompt diff, a claim audit, a model
frontier, a retrieval inspector, a predict-before-reveal chart, and a
low-stakes check.

Rules:

- The frame is the same `AnimatedFigure` shell: 1px border, panel background,
  mono kicker, no shadow, no radius, no glow.
- Controls are a separate layer: range, segmented, toggle, step, action. They
  use the same 1px border and `--ni-*` tokens. Controls are 44px on mobile.
- No entry animation. State changes are CSS transitions; reduce-motion disables
  them. No autoplay.
- Charts expose a hidden table or a visible legend. The interactive plot is
  `aria-hidden`; the values are always available in text.
- Data provenance is part of the caption: real, illustrative, or user-provided.
  Never present invented numbers as model output.
- `Sketch` is the only escape hatch for a one-off interactive; it is a
  sandboxed iframe with `allow-scripts` and without `allow-same-origin`.
- Every instrument must be used in at least one article before another is
  added; delete it if it is unused after three articles.

Authoring reference: `docs/mdx-instruments.md`.

---

## 8. Page Templates

These are the same primitives applied to the rest of the site. They are not
separate visual systems.

### Notes index (`/posts`)

1. Page head: kicker `Notes 002 / Index`, H1 `Notes` in a solo page-head grid
   (no right-hand description or note), then category navigation chips with
   counts.
2. Metrics pair: `Notes` count and `Latest` date, using the same metric
   primitives as the homepage.
3. `01 Index`: section header with `Index` title and count label; search field
   filters titles and summaries with Fuse and keeps `?q=` in the URL.
4. When a query is active, a status row shows the result count and a clear
   action; results reuse the list-row layout (index, title, summary, meta,
   category, tags, mint arrow).
5. Empty states: `000 / No notes` and `000 / No match` panels.
6. Legacy `/search?q=` redirects to `/posts?q=`; there is no separate search
   page.

### Article (`/posts/$slug`)

1. Kicker: category / reading time.
2. H1 in page-title scale, max 18ch.
3. Meta row: date, author, views, comments, AI-assisted tag, then audio player
   inline in the same mono metadata style; wraps naturally on narrow screens.
4. Reading layout: at `min-width: 1121px` the rail leaves the page entirely and
   becomes an overlay drawer, opened by a fixed 40px menu button at the
   top-left. The meta row keeps only the path label. The article canvas is
   1120px with a 200px TOC rail and a 28px gap; Chinese prose is 1120px at 19px
   / 1.8 and English prose is 1040px at 18px / 1.75. MDX figures are 100% of
   the prose measure, so text and instruments share identical edges. The
   back-to-top control sits at the bottom of the sticky TOC rail on desktop;
   below 1121px it is fixed at the bottom-right, aligned with the bottom-left
   TOC trigger. Below 1121px the rail returns to the top bar and the reading
   button disappears.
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

1. Page head: kicker `Personnel file 001 / Profile`, H1 `About` in a solo
   page-head grid.
2. `01 Intro`: two-column copy on the left and a full-color portrait panel on
   the right with `Max Zhang` / `Plate 01` caption.
3. `02 Record`: facts list on the left (mono labels, ink values), experience
   timeline on the right (period, role, company, note). Hairline rows.
4. `03 Contact`: the site's contact panel — large statement, underlined email,
   status and short body on the right, with a GitHub link. Contact lives here
   and in the homepage hero CTA, not in a separate page.

### News (`/news`)

1. Page head: kicker `News 003 / Daily sweep`, H1 `News` in a solo page-head
   grid.
2. `03 Latest dispatches`: `NewsFeed` section with a mono update/status label,
   category filters (`All`, `Models`, `Tools`, `Embodied AI`, `Industry`) with
   counts, and a hairline-divided list.
3. Each item: category tag, source, timestamp, external title link with a mint
   arrow (`rel="nofollow noopener noreferrer"`), and optional summary. Empty and
   unavailable states render inside the same section frame.

### Photography (`/photos`)

1. Page head: kicker `Archive 003 / Photography`, H1 `Photography` in a solo
   page-head grid.
2. Metrics row: works, frames, author, year range.
3. Grid: 3 columns on desktop, 2 on tablet, 1 on mobile. Each tile is a
   1px-bordered panel with a full-color image, index `01`, optional frame
   count, caption, date/location, tags, and comment count.
4. Lightbox: portal overlay, image left and instrument rail right. Close button
   top right, arrow keys, swipe, ESC. EXIF is a collapsed details row. Hash deep
   links use `#photo/<slug>`; legacy `/photos/<slug>` URLs 302 to the list hash.
5. Empty state: `000 / Archive empty` panel with a short line.

### Long Table (`/chat`)

- Full-height app page inside the shell; no footer.
- Lobby: guest list (14 distilled minds) with field filters, curated tables,
  selection tray, and a mint `Start talking` button. A 1px hairline and a
  monogram identify each guest; selected cards use a mint border and
  `--ni-mint-dim` surface.
- Header: live dot, table date, round count, title `The Long Table` (localized),
  subtitle, status pill, and a menu for changing/clearing the table.
- Table strip: selected guests as compact numbered hairlines; the current
  speaker's monogram is mint.
- Body: local-only message thread. User messages align right with a mint-dim
  surface; guest messages align left with a panel surface and a mono name/field
  header. The streaming guest uses typing dots or a mint caret.
- Composer docked at the bottom: textarea, mint send button, keyboard hint,
  character count.
- Empty state: `Table · date`, one short line, three starter questions, and
  privacy labels.
- Group chat runs guests in selection order, one after another. A round is one
  user message plus one reply from each guest; the table seats at most three.
- Every guest is an AI perspective distilled from public material, not the
  person.
- Security/limits are visible, not hidden: the header (and the mobile table
  strip) shows `Quota used / 100`; the lobby tray shows `N credits per round`
  (one per guest); `BUSY`, `SERVICE_BUSY`, `DAILY_LIMIT`, and
  `SERVICE_DAILY_LIMIT` use the existing amber notice or the red limit state.

### Admin and login

- Admin: page head, four metric panels, and a hairline table of works with
  cover thumb, caption, date, photo count, and delete action. Upload is a mint
  primary button.
- Login: centered panel, left stamp column with `Private archive` and access
  state, right form with a single passphrase field and mint submit button.
- Both use the same shell, rail, and meta row; no separate admin theme.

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
- Under `prefers-reduced-motion: reduce`, all transforms and reveals are
  disabled, hero spotlight/echo/sheen layers are hidden, and content is fully
  visible immediately.
- Focus states are always visible: 2px mint outline, 2px offset, square corners.

### Animated figure timing

- Easing: `cubic-bezier(0.22, 1, 0.36, 1)`.
- Node reveal: 360ms, staggered 70ms.
- Rule / connector draw: 500–650ms.
- Chart path draw: 900ms.
- Bar growth: 650ms, staggered 60ms.
- Orbit revolution: 5s; one revolution by default.
- Max travel is 8px; no scale above 1.02. Never animate layout properties.
- Controls use the same 44px mobile target and focus ring as the rest of the
  site.

---

## 10. Accessibility

- Skip link to `#ni-content` on every page.
- Rail nav is a real `<nav>` with `aria-label`; active page uses
  `aria-current="page"`.
- Theme toggle is a single real `<button>` with a destination label; it shares
  the locale switch's size and interaction.
- Minimum 44px touch targets on mobile.
- Color is never the only signal: active states also use weight, border, or
  `aria-current`.
- Text contrast targets WCAG AA in both modes.
- Images always carry meaningful `alt`; decorative rules are `aria-hidden`.

### Mobile interaction

- The rail becomes a top bar: brand, Day/Night toggle, locale, and a 44px menu
  button. The menu expands the same six links as a vertical hairline list.
- Every primary control is at least 44×44px; text inputs and textareas are at
  least 16px to prevent iOS zoom.
- Composer, menu, and back-to-top respect `env(safe-area-inset-bottom/top)`.
- The night banquet page subtracts the measured rail height from `100dvh`, so
  the page itself never scrolls and the composer stays visible.
- Wide-screen back-to-top aligns to the content column, not the viewport edge.

---

## 11. Implementation Map

| Concern                 | File                                                                    |
| ----------------------- | ----------------------------------------------------------------------- |
| Tokens, shell, homepage | `apps/web/src/styles/instrument.css`                                    |
| Inner-page primitives   | `apps/web/src/styles/instrument-pages.css`                              |
| Theme boot + toggle     | `apps/web/src/shared/components/night/theme.ts`                         |
| Language boot + choice  | `apps/web/src/shared/components/night/locale.ts`                        |
| Rail                    | `apps/web/src/shared/components/night/night-rail.tsx`                   |
| Meta row                | `apps/web/src/shared/components/night/night-meta.tsx`                   |
| Shell + footer          | `apps/web/src/shared/components/night/night-shell.tsx`                  |
| Homepage hero           | `apps/web/src/features/home/components/night-home.tsx`                  |
| Homepage selected notes | `apps/web/src/features/home/components/featured-notes.tsx`              |
| Notes index             | `apps/web/src/features/posts/components/posts-client.tsx`               |
| Article                 | `apps/web/src/features/posts/components/post-page.tsx`                  |
| AI news                 | `apps/web/src/features/news/components/news-feed.tsx` + `news-page.tsx` |
| MDX article components  | `apps/web/src/shared/components/mdx/` + `src/styles/mdx.css`            |
| About                   | `apps/web/src/features/about/components/about-page.tsx`                 |
| Photography             | `apps/web/src/features/photos/components/photos-index.tsx`              |
| Long Table              | `apps/web/src/features/chat/components/chat-interface.tsx`              |
| Admin                   | `apps/web/src/features/photos/components/admin-console.tsx`             |
| Login                   | `apps/web/src/features/photos/components/admin-login-page.tsx`          |
| 404                     | `apps/web/src/shared/components/not-found.tsx`                          |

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
