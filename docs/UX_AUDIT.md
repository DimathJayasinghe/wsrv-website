# UX and slop audit (2026-12-13)

An honest audit of the landing page and the docs on phones, plus the "looks vibe-coded" tells on every screen. Written after the fixes below were made; each finding says what was measured and what changed. Decisions behind the visual changes: ADR 0009.

## How it was done
- **Phone viewport:** every page below loaded in a 360 px frame in a real desktop Chrome (the media queries evaluate against the frame, so this is the 360 px layout, not a scaled screenshot).
- **Scripted checks on 20 routes:** document overflow (scroll width against viewport), every button and block link under 40 px in its smaller side, visible text under 12 px.
- **Screenshots, section by section,** of the landing page, a docs page with tables, the benchmarks page, the open menu.
- **A read of the CSS and markup** against the slop checklists (glass, gradients, glows, pills, uppercase labels, hover scale, pulse, serif accents, eyebrows, hype copy).

## Findings and what changed

| # | Severity | Finding | Evidence | Status |
|---|---|---|---|---|
| 1 | High | `/docs/php` scrolled sideways on a phone | Document 263 px wider than the viewport. The table scrolled correctly inside its wrapper; the cause was the visually hidden label of an empty table header, absolutely positioned inside a wrapper that was not a containing block, so it escaped the clip | Fixed: `.table-wrap` is `position: relative` (`src/styles/prose.css`) |
| 2 | High | The comparison table hid its numbers | At 360 px only the first column showed; the figures were off to the right with no hint to scroll | Fixed: one labelled card per scenario under 700 px; the "behind" rows stay |
| 3 | High | Docs tables hid columns the same way | `getting-started` showed 2 of 4 columns | Fixed: `rehypeLabelCells` puts the column name on every cell (tested); tables stack as cards under 700 px |
| 4 | High | The hero console was a picture at one third of its size | Text rendered at about 4 px, plus a four-line caption larger than the picture | Fixed: under 700 px the four real figures show as tiles at reading size; the 1024 px panel stays on larger screens |
| 5 | Medium | The page felt packed on a phone | Gutter 16 px, cards 12 px apart, hero with three stacked actions | Fixed: gutter 24 px, 80 px between sections (`--section-y`), 16 px between cards, one primary hero button on phones |
| 6 | Medium | Touch targets too small | Nav icons 32 to 38 px, search 32, Quickstart tabs 36, copy buttons 29 to 32, footer links 22, hero tag 21, docs footer link 21 | Fixed: 44 px for controls and links, 40 px for the copy buttons that sit inside code blocks |
| 7 | Medium | A placeholder origin could reach production | The agent prompt, canonical links and sitemap use `SITE_URL`; unset, they carried `https://wsrv.example` | Fixed: falls back to Vercel's own production URL (`scripts/site-url.mjs`, tested). Set `SITE_URL` when a domain is chosen |
| 8 | Low | The agents intro ran to seven lines | Phone screenshot | Fixed: three |
| 9 | Low | The fourth Quickstart tab wrapped onto two lines at 360 px | Phone screenshot | Fixed: no wrap, tighter padding under 420 px |
| 10 | Slop | Frosted glass on buttons, tag, console and the contribute card; blurred nav | `backdrop-filter` in four places | Removed (ADR 0009) |
| 11 | Slop | A "New" pill above the headline, a pulsing dot on a release, hover scale on the main button | Hero markup, `.live-dot`, `.btn--pill:hover` | Removed: quiet text link, static dot, no scale |
| 12 | Slop | A serif italic accent word and a small label above every section heading | Seven headings | Kept the accent only in the hero headline and the thesis; no eyebrow above landing headings |
| 13 | Slop | "Read more" in every feature card, a vague heading ("Small to run. Serious underneath."), uppercase tracked sidebar labels, a radial wash on a card | Components and CSS | Removed or rewritten |

## Checked and left alone (and why)
- **No emoji, gradient text, neon borders, glows or fake social proof** anywhere (grep and read).
- **No horizontal scroll on any of 20 routes at 360 px** after the fixes.
- **Contribute card, features, flow diagram** read well on a phone as built.
- **The hero glow** is the one rich moment on the page and is the owner's brief; the cloud of soft lights over it reacts to the pointer.

## Still open (not fixed, on purpose or for lack of evidence)
- **The hero is the stacked, centred layout** of the Sightline reference. An asymmetric split would look less like a template; it changes the specified structure, so it is the owner's call.
- **No real-device pass.** Phone behaviour was checked in a desktop browser at 360 px; touch scrolling feel, iOS Safari quirks (viewport units, rubber-band), and the pointer-coarse paths of the hero cloud have not been seen on hardware.
- **No assistive-technology pass.** Structure and names were checked in code and in the accessibility tree; no screen reader has been run.
- **Contrast was not re-measured** after this pass; no text colour was changed except documented tokens (`--muted`, `--faint`).
- **Lighthouse Performance** has no official score (the devtools tool excludes it); see `docs/PERFORMANCE.md`.
- **Long compare section on phones:** six cards make it about 2,200 px tall. It is honest (every row, including where wsrv is behind) and each card is readable; trimming it would drop evidence.
