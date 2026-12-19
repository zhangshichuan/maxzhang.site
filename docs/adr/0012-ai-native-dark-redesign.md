# ADR-0012: Replace Liquid Glass with an AI Native dark design system

Status: superseded by ADR-0013

Date: 2026-10-17

## Context

The original design system (ADR-0005) used an Apple iOS 27 Liquid Glass visual language: light/dark adaptation, adjustable glass intensity, background wallpapers, and an appearance panel. The user decided to shift their personal positioning from Fullstack Developer to AI Product Manager, explicitly said they were unhappy with the original site visuals, and asked for a "brand-new web visual" and "no light mode."

Among three concept drafts (AI-native dark / editorial magazine / Swiss grid), Direction A was selected: AI-native · dark tech aesthetic.

It was also found that the original `globals.css` was about 3000 lines, mixing design tokens, global components, and page-level styles, making it hard to maintain; the visual overhaul was a good opportunity to drive a design-system refactor.

## Decision

1. **Replace the visual language with AI Native (dark-only)**: `#06070a` dark base, aurora gradient + 72px fine grid, indigo `#8b9dff` and mint `#5eead4` accents, mono utility labels, flat panel cards, content first.
2. **Remove the light theme system**: delete the light/dark toggle, appearance panel, glass-intensity slider, and the `shared/theme` appearance module; `html` is fixed to `dark` and `theme-color` is fixed to `#06070a`.
3. **Refactor into a layered design system**:
   - `styles/design-system.css`: Tailwind entry, design tokens, base, app shell (navigation/footer/container), primitives.
   - `styles/content.css`: article list, article body, search, comments, audio, Mermaid.
   - `styles/pages.css`: home, about, photography/admin, Tree Hollow, overlays.
   - `styles/legacy-content.css` / `legacy-pages.css`: legacy page styles kept during migration, remove only and never add.
4. **Implement the Direction A design across pages**: AI PM persona on the home page, meta strip, capability matrix, Now strip; articles and about get the new visual language as well; photography / Tree Hollow / admin keep their structure and are refined incrementally.
5. **Content positioning**: site identity changes from Fullstack Developer to AI Product Manager; the home page, SEO title/description, footer, and about-page narrative are updated accordingly.

## Considered Options

- **Keep Liquid Glass and only change the color palette**: smallest change, but it cannot deliver the "brand-new visual" the user wanted and does not solve the mixed CSS responsibilities.
- **Editorial magazine / Swiss grid directions**: more distinctive, but they fit the "AI Product Manager + engineering background" positioning less well than the dark tech aesthetic; the user chose A at the concept stage.
- **Rewrite all page and control styles in one pass**: the most thorough option, but high regression risk for complex controls such as the photo lightbox / upload / chat; a legacy migration layer is used for gradual replacement.

## Consequences

- The site no longer supports light mode; all `Appearance`-related i18n, components, and localStorage preferences are removed.
- All new styles must use the tokens and primitives in `styles/`; `legacy-*.css` is migration debt, to be cleared page by page.
- Design implementation still needs follow-up: the photo lightbox, upload dialog, Tree Hollow details, Mermaid / audio controls, and other areas still use migration-layer styles.
- Design system documentation: `DESIGN.md`.
