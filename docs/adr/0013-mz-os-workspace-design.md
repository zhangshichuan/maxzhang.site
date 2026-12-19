# ADR-0013: MZ/OS workspace visual language and static content system

Status: superseded by ADR-0014

Date: 2026-10-18

## Context

The site had already gone through a dark AI Native redesign and a copy rewrite, but its page grammar was still "top navigation + centered hero + cards/columns," essentially no different from any portfolio template. The user explicitly asked to "break away from the conventional" and chose Direction C from the design exploration: turn the website into an AI product workspace. They also required a complete rewrite of the static content system, using "what would Steve Jobs do" as the test: focus, cut, demonstrate rather than state.

## Decision

1. **Switch the visual direction to the MZ/OS workspace**: graphite-black base + fluorescent green status color + mono system labels + 1px panels + no rounded-corner decoration; the system bar carries the brand, path, and navigation; pages are composed of panels rather than marketing sections.
2. **Rewrite page structure**: navigation is reduced from 5 items to 3 (Overview / Writing / About), with photography, Tree Hollow, and search moved under "More"; the home page converges to Hero + KPI + case studies + three theses + method + writing + terminal + contact; the About page becomes a personal statement + INFO + experience + contact.
3. **Add a "terminal" easter egg**: on the home page users can enter `help`, `work`, `notes`, `about`, `contact`, `clear`, as "one more thing," with no new dependencies.
4. **Rewrite the static content system as a whole** (zh/en): first person, short sentences, evidence first; remove course/learning/career-transition narratives, the skills cloud, and unnecessary CTAs; writing is presented as a series plan (AI product methods / case breakdowns / engineering practice).
5. **Style implementation**: `design-system.css` updates tokens and the base shell; a new `styles/os.css` carries the new page grammar; legacy `content/pages` styles are kept and inherit the new skin through tokens. All pages keep static rendering and existing routes.

## Consequences

- Home page and About page components and their corresponding namespaces in `messages/{zh,en}.json` are fully replaced; old namespaces such as `Theses` are removed.
- Photography, Tree Hollow, search, and admin only get token-level re-skinning; control logic is unchanged and can be rewritten one by one later when needed.
- The visual signature shifts from "gradients + cards" to "interface + panels + paths + terminal," matching the "AI Product Manager + ten years of engineering" positioning.
- Font sizes and information density increase, and mobile relies on a compressed KPI/panel layout; any future content addition must follow the editorial rule "for every new section added, delete an old one."
- Course content no longer enters static pages; it will be produced later as a series of articles under `/posts`.
