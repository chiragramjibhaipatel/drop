# Drops — design system

Design system extracted from Chirag's personal site (option 4a: "Nocturne · Sora Thin + Manrope Light · log-first").

**Source:** Claude design project "Chirag Personal Site" — https://claude.ai/design/p/0eedccd9-13c0-4ecc-b28c-e86156bc166a (file `Chirag Personal Site.dc.html`, option `#4a`).

## Who this is for
Chirag is a full-stack Shopify developer (apps, checkout extensions, Remix storefronts) who documents production work in public — tutorials, working notes, and one-minute build videos ("the log"). The site is a quiet, content-first personal publication: one article on the first screen, the full log below it.

## Content fundamentals
- **Voice:** first person, plainspoken, practitioner-to-practitioner. "I build Shopify apps… and publish what production teaches me."
- **Casing:** sentence case everywhere, including headings and buttons. Uppercase is reserved for tiny tracked labels (kickers, tags, form labels).
- **Copy is concrete and modest.** Titles state the deliverable: "Checkout UI extensions: what you can and cannot touch". Subtext qualifies honestly: "tutorials from real work, client left out", "short video, no filler".
- **Numbers are exact** and set tabular: read times ("12 min"), video lengths ("0:58").
- **No emoji.** Interpuncts (·) separate meta items ("CLI · 0:58", "Shopify · Remix · Full-stack"); em-dashes and arrows (→) appear in running copy and link labels.
- **Empty states are in-voice:** "Nothing filed under this yet — it's still on the bench."
- Section labels are workshop-flavored: "Latest drop", "The log", "Upcoming", "One-minute builds".

## Visual foundations
- **Themes:** 6 palettes as CSS token themes — dark: Nocturne (default), Deep Teal, Ember; light: Porcelain, Sea Glass, Warm Paper. Same 9 roles each: `--bg --surface --text --text-2 --muted --soft --faint --accent --accent-hi`. Switch with `data-theme` attribute. One accent per theme; accent-hi is the readable/emphasis variant.
- **Type:** Sora (thin: 200 hero at 48px, 300 section heads at 23–27px) for display; Manrope (300–500) for everything else. Body 15px/1.65; card text 13.5px/1.5; meta 12px. Tracked-uppercase micro-labels at 10–12px are a core motif.
- **The dash motif:** a short 32×2px accent rule precedes kickers and card titles. This is the closest thing to a logomark. **No logo exists** — the wordmark is just "Chirag" in type next to an 18×2px accent dash.
- **Dividers:** never solid `border`; always a fading gradient hairline (`--hairline-fade`) painted as a 1px background at a section's top or bottom, fading out 48px from each edge.
- **Corners:** 8px house radius (cards, buttons, inputs); 4px badges; 10px popovers; pill only for floating action buttons.
- **Cards:** flat `--surface` fills, no border, no shadow, 8px radius, 16–18px padding. Hover on card-links = 1px inset accent ring (`box-shadow: inset 0 0 0 1px var(--accent)`).
- **Buttons:** outlined, never filled. Primary = 1px accent border + accent-hi text; hover fills with a 14% accent wash. Ghost = accent text only, 10% wash on hover.
- **Shadows** only lift the page sheet off the canvas, popovers, and FABs — never cards.
- **Hover states:** links dim to 85% opacity or shift color to accent-hi; controls swap border-color to accent.
- **Layout:** 1440px sheet, constant 56px gutters. The home page is three folds — latest drop alone on a full viewport, the log, then the hero (a 1.3fr/0.7fr grid) and footer. Log rows are grid rows (kind / title / tag / length) separated by fading hairlines.
- **Imagery:** none shipped. Placeholders are diagonal-striped surface tints with a mono explainer chip (e.g. "portrait — dark background works best"). Never hand-drawn SVG art.
- **Animation:** almost none — the only motion shipped is the 3px scroll-cue nudge under the first fold (`drops-nudge`), disabled under `prefers-reduced-motion`. The honk-horn sound-wave arcs (`drops-wave`) are kept as a token but nothing renders them since the bench was removed (git `ba01d26`).

## Iconography
No icon font, no icon set. The system uses:
- typographic glyphs as icons (→, ↓, ↑, ·),
- accent dashes as markers,
- no pictorial elements at present — the gold bicycle-horn SVG ("honk for updates") went out with the bench section and lives in git history at `ba01d26:app/ui/bench.tsx`.
If more icons are ever needed, use Phosphor (regular weight) — the source project loaded it but the final design uses none.

## Index

The prototype this was extracted from has been replaced by the real site, so the
design now lives where it is used:

- `public/styles/tokens/` — colors, typography, spacing, effects
- `public/styles/site.css` — every component class the site renders
- `app/ui/` — live components (`log.tsx`, `theme-widget.tsx`, pages)
- `SKILL.md` — agent-skill entry point

The original React component set, specimen cards, and static home-page kit were
deleted once the site rendered the same design from real data. They are in git
history at commit `2982561` if a reference is ever needed.

## Intentional additions
- `Kicker` / `SectionHeading` — extracted as components because the dash-label pattern repeats on every section of the source.

## Caveats
- Fonts loaded from Google Fonts (Sora, Manrope) — no font binaries were provided.
- No logo/portrait assets exist in the source; placeholders used.
