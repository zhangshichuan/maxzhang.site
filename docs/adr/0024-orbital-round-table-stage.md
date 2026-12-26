# ADR-0024: Orbital Round Table Stage Without Three.js

Status: accepted

Date: 2026-12-26

Supersedes in part: [ADR-0022](0022-round-table-host-routing.md) (item 6, stage)

## Context

ADR-0022 introduced a Three.js round table with twenty projected HTML plates and a CSS ellipse fallback. The solid tabletop read heavy, the plates cluttered the rim, and the WebGL chunk loaded after paint while duplicating every visual in a CSS fallback. The redesign asked to rethink the table as a whole, drawing interaction and composition from React Bits patterns: Circular Carousel drag, inertia, snap, and click-to-focus; Orbit Images depth-scaled items on an ellipse; Signal Orb speaking ripples, glow, and core; and a dial bezel.

## Decision

1. **Orbital composition.** The stage is a framed observation plate drawn in DOM, CSS, and SVG. A hairline outer ellipse (rx 41%, ry 28.5%, centered at 50% / 43%), a fixed twenty-tick bezel with ticks sitting between seat stations, and a fainter inner ellipse form the table. A glass signal orb (21% of the stage width) floats at the center; twenty circular monogram tokens ride the ellipse with depth scaling from 0.67 at the back to 1.17 at the front, opacity from 0.38 to 1, and z-index following depth. A readout inside the plate shows `NN / 20`, the short name, and the field. Dark mode is obsidian with a mint orb; light mode is warm paper with an emerald orb.
2. **Direct interaction.** Horizontal dragging rotates the orbit one-to-one with pointer capture and inertia, then snaps to the nearest seat (about 2.2 stage widths per revolution); `touch-action: pan-y` leaves vertical page scrolling native. A click or tap under a 6px movement threshold turns that token to the front. Fine pointers lift tokens on hover and shift the orb gloss and halo a few pixels. Idle autoplay and continuous rotation stay off.
3. **Speaking state.** When the active speaker changes, the orbit turns that guest to the front with a 420–650ms cubic ease-out tween. The orb shows two expanding mint ripples and a brighter core; the active token gets a mint ring and ping, and a dashed mint beam connects the orb center to the active token, staying on that token if the reader drags focus elsewhere.
4. **Rendering and fallback.** Seat poses render deterministically on the server from the first focused seat (the active guest when present, otherwise seat 01), so SSR and hydration match. The client controller (`round-table-orbit.ts`) updates seat left, top, transform, opacity, z-index, and the beam with rAF only while dragging or settling. Under `prefers-reduced-motion: reduce`, drag, inertia, parallax, ripples, beam flow, breathing, and token ping stop; clicks and speaker changes jump instantly. The stage is `aria-hidden`; the strip under it keeps `aria-live="polite"` announcing the active speaker or the seated count.
5. **Remove Three.js.** Delete `round-table-scene.ts` and remove `three` and `@types/three` from the web app. Light and dark themes are pure CSS token switches.

## Consequences

- The web app drops the client Three.js scene chunk and WebGL dependency; the SSR HTML already contains the complete stage.
- One controller and one set of CSS rules cover every device, theme, and reduced-motion state, so WebGL and 2D visuals no longer drift apart.
- The stage is decorative for assistive technology; the visible readout and live strip carry the information, and the orbital plate still renders without JavaScript.
- Drag and click are pointer-only enhancements; there is no keyboard seat browser because the stage is decorative and all twenty guests are present on the orbit and in the conversation.

## Considered Options

- **Keep Three.js and restyle the tabletop**: preserves WebGL but keeps the duplicate fallback, the extra chunk, and a solid disc silhouette that already read heavy. Rejected.
- **Plain horizontal card carousel**: easy to build, but loses the round-table geometry and the sense of one table with a center. Rejected.
- **Continuous auto-rotating orbit**: livelier at rest but distracts from reading and adds motion without user intent. Rejected; idle drift stays off.
