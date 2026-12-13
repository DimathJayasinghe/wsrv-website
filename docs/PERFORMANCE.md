# Performance, accessibility and verification results

Measured 2026-12-13 against `astro preview` of the production build (146 pages), in Chrome through the chrome-devtools tools. Re-run these after any change to the landing page, the CSS or the build, and update this file with the date.

## Targets (from CLAUDE.md, "Definition of done")

| Target | Result | Status |
|---|---|---|
| Landing HTML + CSS + JS at most 60 KB gzip (fonts and video excluded) | 18.0 KB gzip (76 KB raw): CSS and JS are inlined, no external script or stylesheet | met |
| Mobile Lighthouse Accessibility 100 on `/` and `/docs/operations` | 100 and 100 | met |
| Mobile Lighthouse Best Practices 100 | 100 and 100 | met |
| Mobile Lighthouse SEO 100 | 100 and 100 | met |
| Mobile Lighthouse Performance at least 95 | **not measured as a Lighthouse score**, see below | open |
| `npm run check` passes | passes (type check 0 errors, 63 tests, 146 pages, link check) | met |

## Performance: what was and was not measured

The chrome-devtools Lighthouse tool excludes the Performance category, and running the Lighthouse CLI through `npx` was declined in this session, so **there is no official Lighthouse Performance score yet**. To close that item, run Lighthouse mobile on `/` and `/docs/operations` (Chrome DevTools, Lighthouse panel, Mobile, Performance only) against `npm run build && npm run preview`, and record the two numbers here.

What was measured instead is a DevTools performance trace on a mobile viewport (412 x 823, DPR 2.625) with Slow 4G and 4x CPU slowdown, which is harsher than Lighthouse's mobile defaults on the CPU side:

| Page | FCP | LCP | CLS | LCP element |
|---|---|---|---|---|
| `/` | 0.89 s | 1.34 s to 1.69 s over two runs | 0.00 | the hero `h1` (entrance animation plus the Inter Tight font) |
| `/docs/operations` | n/a | 0.80 s | 0.02 | a paragraph |

All are inside the "good" thresholds (LCP 2.5 s, CLS 0.1). There is no render-blocking request, no JavaScript file, and no layout shift on the landing page. TTFB in these runs (564 ms) is the throttled local preview server, not a property of the site.

Change made because of the trace: stylesheets are now inlined (`build.inlineStylesheets: 'always'`). Before, two linked CSS files (3.1 KB and 4.0 KB gzip) blocked first paint for 1.1 s on Slow 4G; the whole site's CSS is about 7 KB gzip, so inlining costs little. LCP moved from 1.80 s to 1.69 s on the landing page.

Fonts (excluded from the budget): Inter 48 KB, Inter Tight 45 KB, Instrument Serif italic 22 KB, all latin woff2, self-hosted. The hero video is not shipped (`site.heroVideo` is null, ADR 0004).

## Accessibility findings fixed

- Landing: the word-by-word reveal started at 20 percent opacity on `#595959` (contrast 1.12:1; also the `--dim` colour that must not carry text). Now the dim state is `--faint` `#8A8A8A` (5.9:1) at full opacity and only the grey rises to white. `landing-math.test.ts` fails if any step drops under 4.5:1.
- `/docs/operations`: a synced table with an empty header cell (`| Key | Default | |`) failed `td-has-header`. `rehypeNameEmptyHeaders` gives an empty `<th>` the hidden text "Details".

## Manual passes (spec 5.9)

| Pass | Result |
|---|---|
| Width 360 | 23 routes, no horizontal scroll: landing, docs index, three docs pages, ADR index and one ADR, learn index and one lesson, blog index and one post, changelog, benchmarks, evidence, why, community and one sub page, contribute, roadmap, resources, brand, about, and the 404. (`/resources` needed a code-block fix earlier.) |
| Width 768 and 1024 | 23 routes each, no horizontal scroll. |
| Width 1440 | Screenshots checked for landing, docs, benchmarks, brand. |
| Keyboard only | The skip link is the first tab stop, visible, 2 px white outline. `/` and Ctrl or Cmd+K open search, the arrow keys move, Enter opens, Esc closes in one press. Quickstart tabs follow arrow-key navigation. |
| Reduced motion | No parallax or entrance animation, all words at full opacity, the console is static. |
| JavaScript disabled | Checked on the built HTML: headline, all 34 thesis words, all three quickstart panels (stacked, copy buttons hidden) are in the static markup; `<noscript>` hides the scaled console below 1138 px. Not checked by switching JavaScript off in a browser. |

## Budget re-measured (2026-12-13, after the agent prompt, cloak and reveals)

| Part | gzip |
|---|---|
| Landing HTML (CSS is inlined in it) | 19.5 KB |
| Landing script | 4.5 KB |
| Agent copy script | 0.6 KB |
| Quickstart script | 0.1 KB |
| Hero cloak chunk (loaded after `load`, idle, and not at all for reduced motion, Save-Data or 2g) | 1.9 KB |
| Total | 26.6 KB of the 60 KB budget (fonts and video excluded) |

Mobile (360 px) layout was checked on 20 routes for horizontal overflow, touch-target size and tiny text: docs/UX_AUDIT.md.

## Known gaps

- Official Lighthouse Performance score (above).
- A real-device pass (phone and tablet hardware) has not been done.
- The hero video slot is empty until the owner supplies a clip.
