---
name: drops-design
description: Use this skill to generate well-branded interfaces and assets for Drops — Chirag's personal-site design language (quiet dark-first publication style, Sora thin + Manrope, 6 token themes, outlined buttons, fading hairlines, one-article first fold) — either for production or throwaway prototypes/mocks.
user-invocable: true
---

Read `readme.md` next to this file for the full design language.

The tokens and component styles now live in the site itself:

- `public/styles/tokens/` — colors (6 themes via `data-theme`), typography, spacing, effects
- `public/styles/site.css` — the component classes the site actually uses
- `app/ui/` — the live components, written for Remix 3 (`remix/ui`, not React)

If creating visual artifacts (slides, mocks, throwaway prototypes), link `public/styles/site.css` and write static HTML. If working on production code, read the rules here and extend `site.css` rather than inventing parallel styles.
If the user invokes this skill without other guidance, ask what they want to build, then act as an expert designer outputting HTML artifacts _or_ production code.

Key rules: 6 themes via `data-theme` on `<html>`; Sora 200/300 for display, Manrope for everything else; buttons are outlined, never filled; dividers are fading hairlines, never solid borders; flat surface cards with no shadow; sentence case everywhere; no emoji; no icon set — typographic glyphs (→ · ↓) and the accent dash are the iconography.
