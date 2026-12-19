# ADR-0014: Flow Field paper particle field design

Status: accepted

Date: 2026-10-20

Supersedes: ADR-0013 (MZ/OS workspace)

## Context

The MZ/OS version turned the site into an "operable interface": system bar, paths, panels, terminal. It proved that an interface metaphor can create differentiation, but it also made visitors see the "interface" before the person; the client explicitly rejected this theme and asked for cool special effects, transitions, animations, or 3D, and further specified a "particle theme similar or related to that."

During design exploration, three particle directions were developed (particle body / particle field / particle type), and the client chose **02 particle field / FLOW FIELD**: an ink-dot flow field on warm paper, where the cursor is the wind source, scrolling is wind, and section changes are shock waves.

## Decision

1. **Switch the theme to Flow Field**: warm paper `#f2eee6` + ink `#141414` + vermilion `#d33a1e`; 1px hairlines, small mono labels, paper-colored sheet panels; abandon the dark interface language of MZ/OS.
2. **Particles are atmosphere and transitions, not body text**: all text is real HTML; particles are dimmed when a section enters and are visible in the whitespace of the hero/contact areas.
3. **Extract the motion engine into a standalone client component** `features/home/components/flow-field.tsx`: Canvas 2D curl-noise flow field, pointer/touch wind field, scroll wind, section IntersectionObserver shock waves, text-sampled formation for `+80%`, and period convergence on the contact page. Thorough cleanup, supports React 19 StrictMode; no GSAP, with wipes implemented using the Web Animations API.
4. **Restructure pages**: the home page runs hero → numbers → case studies → theses → method → writing → about → contact; the writing list and article pages switch to paper editorial typography (760px body column); the About page becomes a paper-style personal dossier. Low-frequency pages keep their functionality and only get token-level re-skinning.
5. **Degradation chain**: `prefers-reduced-motion` / `?static=1` renders a static ink poster; `document.hidden` pauses rAF; when Canvas 2D is unavailable, it falls back to plain HTML.
6. **Style implementation**: a new `styles/flow.css` overrides old tokens and page grammar; the writing/About pages each add `paper-posts.css` / `paper-about.css`; navigation and footer switch to the paper grammar. Legacy style files are kept to support low-frequency pages that have not been rewritten.

## Consequences

- The home page keeps a 100svh hero + section sheets on both desktop and mobile; particle count is 2200 on desktop and 950 on mobile.
- Chinese headlines need controlled line breaks (avoiding splitting the Chinese word for "product" across lines); this is handled in the home headline with a `keep` span.
- The site still has legacy pages (photography/search/Tree Hollow/admin) using old components, re-skinned only with paper tokens; they can be rewritten one by one later.
- Typography remains primarily Inter + system Chinese fonts; no new web fonts were introduced.
- The particle engine depends on a DOM contract (`#heroCopy`, `.glyph-stage`, `[data-chapter]`, etc.); home page markup changes must keep it in sync.

## Follow-up (2026-10-20)

The client requested a fixed dark mode and improvements to photography / search / Tree Hollow / admin (including mobile). The following were added:

- **Fixed dark mode:** `flow.css`, `paper-posts.css`, `paper-about.css`, and the flow-field engine all switch to a warm-black palette: background `#0b0a08`, panel `#12100d`, sheet `#14110d`, text `#ece7dc`, secondary `rgba(236,231,220,.62)`, lines `.14/.28`, accent `#ff4b2f`; `color-scheme: dark`, with no light mode or toggle.
- **Photography / search / Tree Hollow / admin:** each adds dark scoped CSS (`paper-photos.css` / `paper-search.css` / `paper-chat.css` / `paper-admin.css`), keeping existing data and interaction logic; mobile (390) is verified page by page.
- The home, writing, article, and About pages are only recolored within the same dark token set; their structure is unchanged.
