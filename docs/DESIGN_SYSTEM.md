# Design system

The single reference for how the site looks and moves. `src/styles/tokens.css` is the code; this file explains it. Change both together. Decisions behind it: ADR 0006 (dark only), 0008 (amber), 0009 (quiet chrome), 0004 (hero video).

## Principles
1. **Monochrome and calm.** Pure black ground, crisp white type, one serif italic accent word, in the hero headline and the thesis sentence only (ADR 0009). Amber means "live or current" and nothing else.
2. **Product first.** Show real figures and real commands. Illustrations are labelled.
3. **Light on devices.** CSS over JS, no framework, transforms and opacity for motion, no `backdrop-filter` anywhere (ADR 0009).
4. **Readable.** AA contrast, 16px body, visible focus, keyboard operable, reduced motion honoured.

## Colour
| Token | Value | Use |
|---|---|---|
| `--bg` | `#000000` | page ground |
| `--fg` | `#FFFFFF` | headings, primary text, active states |
| `--muted` | `#A6A6A6` | secondary text, inactive nav |
| `--faint` | `#8A8A8A` | smallest readable text (captions, meta, footer); the lowest grey allowed for text |
| `--dim` | `#595959` | decoration only (dividers, icons that carry no meaning). Fails contrast for text |
| `--subtitle` | `#F0F2F5` | lede paragraphs (at 90% opacity) |
| `--card` | `#0D0D0D` | panels, cards |
| `--card-2` | `#141414` | raised panels, table headers |
| `--border` | `#333333` | outlines, dividers that must be seen |
| `--border-strong` | `#555555` | hovered outlines |
| `--text-2` | `#CFCFCF` | body text on cards and callouts |
| `--prose` | `#D4D4D4` | long-form body text |
| `--hairline` | `rgba(255,255,255,.08)` | quiet dividers, nav bottom border |
| `--code-bg` | `#0A0A0A` | code blocks |
| `--amber` | `#FFB020` | live dot, current docs item, open-connection marker. Never a fill, gradient or heading colour |

Brand colours (Ink `#0B1220`, Signal amber `#FFB020`, White) come from the wsrv brand kit. Ink appears only as `theme-color` and the manifest background; the ink logo is never placed on the site.

## Type
| Role | Font | Notes |
|---|---|---|
| Body, UI | Inter variable | 400 to 700, latin subset, preloaded |
| Display (headings, numbers) | Inter Tight variable | weight 600, letter-spacing `-0.04em` to `-0.045em`, `text-wrap: balance` |
| Accent | Instrument Serif italic | `.serif`; hero headline and thesis only; 1.1em |
| Code | system mono stack | no download |

A metric-matched `Inter Fallback` (Arial with size and metric overrides) limits layout shift while the web fonts load.

Scale: hero h1 `clamp(48px, 7.6vw, 104px)` / 1.02; page h1 `clamp(36px, 5.2vw, 64px)` / 1.04; section h2 `clamp(28px, 3.6vw, 44px)` / 1.1; h3 20px; body 16px / 1.7 in prose, 1.5 in UI; lede 18px / 1.55; small 14px; caption 13px. Tabular numerals (`font-variant-numeric: tabular-nums`) for figures.

## Spacing, radius, layout
- Space scale (4px base): 4, 8, 12, 16, 24, 32, 48, 64, 96 (`--s-1` to `--s-9`).
- Radius: 6 (badge), 8 (buttons, nav links), 12 (cards), 16 (console), 999 (pill CTAs).
- Gutter 32px, 16px at 900px and under. Content max width 1200px; prose 72ch; page header column 880px.
- Nav height 72px (64px at 900px and under). Breakpoints: **900px** is the single layout break; **360px** is the smallest supported width. No horizontal scroll at any width.

## Motion
- Ease: `cubic-bezier(0.22, 1, 0.36, 1)` (`--ease`). Entrance: `.in` with `--y`, `--d`, `--t` custom properties, CSS only, applied to children. Parallax transforms are applied to wrappers by script, never to the same element as an entrance animation.
- Durations: hover 150 to 200ms; entrance 500 to 800ms; ambient drift 18s alternate; word reveal tied to scroll.
- Allowed properties: `transform`, `opacity`. Avoid animating layout.
- `prefers-reduced-motion: reduce` disables `.in`, drift, flow animation, parallax, letter reveal (all letters white) and cross-document view transitions.
- Cross-document page transitions use the CSS `@view-transition` rule; no router script.

## Surfaces
- **Quiet surface** (`.quiet`, also the landing console and the secondary buttons): `--card-2` fill, inset 1px `--hairline` ring. No blur, no gradient border, no glow (ADR 0009). The nav bar is an opaque `rgba(0,0,0,.96)`.
- **Cards**: `--card` fill, 1px `--hairline` border, radius 12.
- Shadows are used only on the console and menus; never on the logo.

## Phones (700 px and below, ADR 0009, docs/UX_AUDIT.md)
- Gutter 24 px (`--gutter`), 80 px between landing sections (`--section-y`), 16 px between cards.
- Touch targets 44 px (40 px for copy buttons inside code blocks). Icons stay 20 px; the target grows, not the icon.
- Never show a picture of a dense UI at a third of its size: replace it with the figures at reading size (the console becomes four tiles).
- Never hide columns off to the right: tables become one labelled card per row (`data-label` from `rehypeLabelCells`, the comparison table on the landing page).
- One primary action in the hero; the secondary one is a scroll away.

## Components
| Component | File | Notes |
|---|---|---|
| Nav | `components/Nav.astro` | overlay (landing) or sticky bar; links 14px/500 muted, white on hover or current; drawer under 900px |
| Footer | `components/Footer.astro` | three link columns, licence line, "docs synced from" stamp |
| Logo | `components/Logo.astro` | real wsrv SVG, white variants, horizontal min 96px wide, symbol min 24px (small cut under 32px) |
| Icon | `components/Icon.astro` | inline SVG set, 24px viewBox, stroke 2 |
| Button | `.btn` | white fill, black text, 8px radius; `--pill` for hero CTAs (scale 1.03 hover, arrow nudges 3px); `--ghost`; `--outline` |
| Eyebrow | `.eyebrow` | 13px faint label above a heading |
| Live dot | `.live-dot` | amber, pulsing; static under reduced motion |
| Page | `layouts/Page.astro` | header (eyebrow, h1, lede) plus body column |
| Docs | `layouts/Docs.astro` (Task 6) | sidebar, prose, TOC, prev/next |

## Prose (docs, blog, lessons)
Body 16px/1.7, max 72ch. Headings carry a `#` anchor on hover. Code blocks: Shiki `github-dark-default`, `--code-bg`, language label, copy button, horizontal scroll inside the block. Tables sit in `.table-wrap` (scrolls inside the column, focusable). Blockquotes are callouts with a left rule. Inline code on a faint card fill. Links in prose are underlined with a hairline underline that turns white on hover.

## Accessibility rules
Skip link first. One `h1` per page. Landmarks: header, nav (with label), main, footer. Focus ring: 2px white, 3px offset, always visible. Targets at least 40px tall on touch. Text contrast AA or better (nothing below `--faint` on `--bg`). Icons are `aria-hidden` unless they are the only content of a control, which then has an `aria-label`. Tabs, drawers and the search dialog follow the ARIA authoring patterns and are keyboard operable. Reduced motion is complete, not partial.

## Logo rules (from the wsrv brand kit)
Use `wsrv-horizontal-white.svg` or `wsrv-symbol-white.svg` on dark. Do not stretch, rotate, recolour, add shadows, outlines or gradients, separate the circle from the square, or retype the wordmark. Clear space is one circle radius (about 27% of the symbol height). Only the window may be lit, and only in amber.
