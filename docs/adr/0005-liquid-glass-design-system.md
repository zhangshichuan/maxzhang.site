# Replace Glitch Core with the iOS 27 Liquid Glass Design System

Status: superseded by ADR-0012

The original site used the "Glitch Core" visual language (pure dark, cyberpunk, particle fields, scanlines, and glitch effects) and supported only a dark appearance. The redesign decided to replace it entirely with Apple's iOS 27 Liquid Glass design system: adaptive dark/light appearance, system blue accent color, system font stack, spring animations, adjustable glass intensity (Clear ↔ Tinted), and a slowly flowing abstract gradient wallpaper; the information architecture, content, and functionality remain unchanged, with only the visual and interaction layers redone.

## Considered Options

- **Keep Glitch Core and layer glass textures on top**: preserves personal recognizability, but cannot achieve the "fully iOS 27 native feel", and the old motion effects conflict with the restrained new material system.
- **Hybrid route (glass material + neon signature color)**: higher recognizability, but deviates from the "fully iOS 27" direction the user explicitly chose and requires maintaining two sets of color semantics.
- **Full system recreation (selected)**: materials, colors, typography, and motion all aligned with iOS 27, explicitly confirmed by the user.

## Consequences

- The whole site needs a new set of design tokens (light/dark semantic colors, glass intensity, corner radius, spacing), and all old Glitch-specific class names and CSS are removed.
- Two navigation forms are needed (a desktop top glass toolbar + a mobile bottom glass tab bar), which requires one more implementation and test pass than a single navigation.
- Code blocks need build-time syntax highlighting (following light/dark mode; the default Shiki 4 package does not include Xcode themes, so matching-style VS Code Light+/Dark+ dual themes are used), and the MDX compilation pipeline has already introduced rehype-pretty-code.
- Background blur and gradient animations have a performance cost on low-end mobile devices; glass is used only for chrome and cards, while body content keeps a solid system background.
- Under `prefers-reduced-motion`, all continuous animations degrade to static.
