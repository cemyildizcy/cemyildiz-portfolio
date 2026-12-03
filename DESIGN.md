# Design System — Saha & Atölye Editoryali

## Direction

Editorial precision meets workshop telemetry: a warm-charcoal dark-first canvas (with an optional warm-paper light mode), sharp hairlines, restrained terracotta/amber accents, tabular monospace metadata, and real engineering artifacts instead of decorative cards or AI slop.

## Tokens (`src/app/globals.css`)

### Dark Theme (Default)
- Canvas: `#0b0b0c` (`--bg-canvas`)
- Surface: `#121214` (`--bg-surface`)
- Elevated: `#161618` (`--bg-elevated`)
- Hairline / Strong Border: `rgba(255, 255, 255, 0.09)` / `rgba(255, 255, 255, 0.2)`
- Primary / Muted Ink: `#eeeeec` / `#93928b`
- Accent Primary: `#e86a33` (`--accent-ink: #0b0b0c`)
- Live Status: `#22c55e`

### Light Theme
- Canvas: `#faf9f5` (`--bg-canvas`)
- Surface: `#f1efe9` (`--bg-surface`)
- Elevated: `#ffffff` (`--bg-elevated`)
- Hairline / Strong Border: `#e2dfd6` / `#bdb7a8`
- Primary / Muted Ink: `#141413` / `#57554e`
- Accent Primary: `#a4351d` (`--accent-ink: #ffffff`)
- Live Status: `#166534`

### Typography
- Display & Body: self-hosted **Geist Sans** (`--font-geist-sans`), tight display tracking (`-0.03em`).
- Technical Metadata & Metrics: self-hosted **Geist Mono** (`--font-geist-mono`) with `tabular-nums`.

## Composition & Interaction

- **Box-free discipline:** Hairline dividers and clean typographic hierarchy replace nested card clutter and fake skill percentage bars.
- **Real artifacts:** Flagship exhibits show real UI screenshots (`gundem-ai`, `/rover/assets/images/gcs-console.png`), crisp SVG architecture diagrams (`ProjectDiagrams.tsx`), and live mathematical labs (`PidSimulatorLab`, `FsrsCurveLab`).
- **Keyboard & Accessibility:** Single `h1` per route, sequential headings, 44 × 44 px minimum touch targets, `⌘K` command palette, visible `:focus-visible` outlines, `prefers-reduced-motion` compliance, zero horizontal overflow across 320px/390px/1440px and 200% zoom, and zero Axe violations.
