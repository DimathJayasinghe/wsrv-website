# wsrv website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the multi-page wsrv marketing and documentation website (Astro, static, Vercel) with a Sightline-style landing, a synced docs section, and the decisions documented so future work stays on track.

**Architecture:** Astro static site with custom layouts and content collections. Reference docs are synced from the wsrv repo by a committed-output script (links rewritten, failures loud). All numbers come from one `facts.ts`. Landing uses CSS plus about 3 KB of vanilla JS; docs use a small `docs.js` and lazy Pagefind.

**Tech Stack:** Astro (current stable), plain CSS custom properties, vanilla JS, Shiki (built in), Pagefind, `@astrojs/sitemap`, `@astrojs/rss`, `rehype-slug`, `rehype-autolink-headings`, Node 22 `node:test`, self-hosted fonts via Fontsource packages (copied to `public/fonts`).

**Spec:** `docs/superpowers/specs/2026-12-13-wsrv-site-design.md`. Executors read it first; section numbers below refer to it.

## Global Constraints

- Astro static output, no React/Vue/Svelte, no Tailwind, no UI kit; plain CSS and vanilla JS. Dependencies beyond the Tech Stack need a written reason in `docs/adr/`.
- Tokens: `--bg #000000`, `--fg #FFFFFF`, `--muted #A6A6A6`, `--card #0D0D0D`, `--card-2 #141414`, `--border #333333`, `--hairline rgba(255,255,255,.08)`, `--subtitle #F0F2F5`, `--amber #FFB020` (the "live" signal only). Readable small text never uses `#595959`; use `#8A8A8A` or lighter.
- Fonts: Inter (variable, latin), Inter Tight (variable, latin, display), Instrument Serif italic (accent, one word per section). Code uses the system monospace stack. Fonts at most about 120 KB total; Inter Tight and Inter preloaded.
- Logo: `wsrv-horizontal-white.svg` and `wsrv-symbol-white.svg` from `<wsrv repo>/docs/brand/svg/`. Never the ink logo on dark; never recoloured, shadowed or gradiented; wordmark never retyped.
- Source repo: `<wsrv repo>` (`WSRV_REPO`, default `../socket`), public repo `https://github.com/DimathJayasinghe/wsrv`, links to non-synced files go to `blob/main/` or `tree/main/`.
- No invented content: no testimonials, users, quotes, posts, dates or roadmap commitments. Copy about speed, safety and tests comes from EVIDENCE.md, BENCHMARKS.md and RELEASE.md with their caveats.
- One source for numbers: `src/data/facts.ts`. Prose never retypes a figure that `facts.ts` holds. Counts (lessons 58, ADRs 43, commits 127 today) are derived at sync time into `src/data/sync-meta.json`.
- `sync` is never part of `build`. `build` = `astro build && pagefind --site dist`.
- `prefers-reduced-motion` disables parallax, reveal, drift and flow animations. `backdrop-filter` dropped under 900px. No horizontal scroll at 360px.
- Performance: landing HTML+CSS+JS at most 60 KB gzip (fonts and video excluded); mobile Lighthouse Performance at least 95, Accessibility, Best Practices, SEO 100.
- No email anywhere on the site. No portfolio link unless the owner asks.
- Hero video: inserted after `load` only when viewport is over 900px, no reduced motion, no Save-Data, connection not 2g/3g. No clip exists yet; the slot stays empty.
- The folder is not a git repository. Do not `git init`, commit, push or deploy unless the owner asks. Where a task says "checkpoint", run the verification commands and stop; do not commit.

## Review Focus

1. A synced doc link whose target heading slug differs after the H1 is stripped (for example `## 1. See it work (Docker, five minutes)` must resolve as `#1-see-it-work-docker-five-minutes`): `check-links` fails the build on any dead anchor.
2. A doc link that is relative to a different directory than its file (`../tests/autobahn/EXCLUDED.md`, `docs/brand/...`, `../bindings/php/README.md`): resolves to a GitHub URL or a route, never stays relative.
3. A source file missing or renamed in the wsrv repo: sync exits non-zero naming the file, writes nothing partial.
4. A 360px viewport with the widest benchmark table and a long `docker compose` line: scrolls inside its wrapper, page does not scroll sideways.
5. JavaScript disabled: all content readable, quickstart tabs shown stacked, word reveal shows plain white text.
6. Reduced motion, Save-Data and a slow connection: no video request, no parallax, no drift, the page still looks finished.
7. Search opened in `astro dev` where no index exists: modal says "Search is available in the built site" instead of failing.

---

### Task 1: Scaffold, project docs, decisions

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vercel.json`, `.gitignore`, `.editorconfig`, `.nvmrc` (22), `README.md`, `CLAUDE.md`, `AGENTS.md`
- Create: `docs/ARCHITECTURE.md`, `docs/CONTENT_GUIDE.md`, `docs/adr/README.md`, `docs/adr/0001` to `0008` (below)
- Create: `public/` brand files copied from `socket/docs/brand/web/` (favicon.ico, favicon.svg, favicon-16/32/48.png, apple-touch-icon.png, icon-192/512.png, maskable-512.png, site.webmanifest) and `public/og.png` (from `social-preview.png`), `public/robots.txt`
- Create: `src/assets/brand/` the white SVG masters

**Interfaces:**
- Produces: npm scripts `dev`, `sync`, `build`, `preview`, `test`, `check`; `site` config reads `process.env.SITE_URL ?? 'https://wsrv.example'`; `trailingSlash: 'never'`, `build.format: 'file'`.

- [ ] **Step 1: Create the Astro project in place** with `npm create astro@latest . -- --template minimal --no-install --no-git --skip-houston` (non-interactive; if the folder is "not empty" refuse, create in `/tmp` scratch and move the files in, keeping `docs/`). Pin versions after `npm install`.
- [ ] **Step 2: Install** `astro @astrojs/sitemap @astrojs/rss pagefind rehype-slug rehype-autolink-headings @fontsource-variable/inter @fontsource-variable/inter-tight @fontsource/instrument-serif`. Record each dependency and why in `docs/adr/0001-stack.md`.
- [ ] **Step 3: Write `astro.config.mjs`**: `site`, `trailingSlash: 'never'`, sitemap integration, markdown `rehypePlugins` (slug, autolink with a `#` anchor), Shiki theme `github-dark-default`, `compressHTML: true`, no `prefetch` by default except `data-astro-prefetch` hover on docs links.
- [ ] **Step 4: Write `vercel.json`**: `cleanUrls: true`, `trailingSlash: false`, headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `X-Frame-Options: DENY`), and `Cache-Control: public, max-age=31536000, immutable` for `/_astro/*` and `/fonts/*`.
- [ ] **Step 5: Copy brand files** into `public/` and `src/assets/brand/`; copy `social-preview.png` to `public/og.png`.
- [ ] **Step 6: Write the decision records** `docs/adr/0001-stack.md` (Astro, no framework, dependency list), `0002-docs-hybrid-sync.md` (hybrid, committed output, links fail loudly), `0003-single-source-facts.md` (facts.ts, derived counts, BENCHMARKS wins), `0004-hero-video-gating.md` (glow always, video gated), `0005-no-invented-content.md` (honesty rule), `0006-dark-only-v1.md`, `0007-custom-layouts-not-starlight.md`, `0008-amber-as-live-signal.md`. Each: Context, Decision, Consequences, Status, date 2026-12-13, link to the spec section.
- [ ] **Step 7: Write the project docs.** `README.md` (what this is, run, sync, build, deploy, layout, where decisions live). `CLAUDE.md` and `AGENTS.md` (same content): read order (README, spec, ADRs), the hard rules from Global Constraints, definition of done (check passes, Lighthouse numbers, manual passes of spec 5.9), "never edit `src/content/**`, edit the wsrv repo and re-sync", "a figure goes in `facts.ts` first", no git actions without the owner. `docs/ARCHITECTURE.md` (site map, data flow from repo to page, layout and component responsibilities). `docs/CONTENT_GUIDE.md` (voice: plain, specific, honest; the honesty rule; how to add a page, a fact, a nav item; copy do and don't).
- [ ] **Step 8: Verify**: `npm run build` produces `dist/` (empty shell is fine); `node -v` is 22. Checkpoint.

### Task 2: Design tokens, fonts, base layout, nav, footer

**Files:**
- Create: `src/styles/tokens.css`, `base.css`, `utilities.css` (liquid glass, `.serif`, `.in` entrance), `public/fonts/*.woff2` (latin subsets copied from the Fontsource packages)
- Create: `src/layouts/Base.astro`, `src/components/Nav.astro`, `Footer.astro`, `Logo.astro`, `Icon.astro`, `src/pages/404.astro`, `src/data/site.ts`
- Create: `docs/DESIGN_SYSTEM.md`

**Interfaces:**
- Produces: `Base.astro` props `{ title: string; description: string; path?: string; image?: string; noindex?: boolean }`, slots `default`, `head`; `Logo.astro` props `{ variant: 'horizontal' | 'symbol'; height?: number }`; `Icon.astro` props `{ name: 'chevron-down' | 'chevron-right' | 'arrow-right' | 'play' | 'search' | 'github' | 'copy' | 'check' | 'menu' | 'x' | 'external'; size?: number }`; `site.ts` exports `site` (`name`, `tagline`, `repoUrl`, `branch`, `url`) and `primaryNav: { label: string; href: string }[]` (Docs, Learn, Blog, Benchmarks, Community).

- [ ] **Step 1: Write the tokens and base CSS** with the Global Constraints values, `:focus-visible` 2px white outline offset 3px, `color-scheme: dark`, `.liquid-glass` exactly as in the Sightline prompt (blur(4px), the 1.4px masked gradient border), `.serif`, `@keyframes up` and `.in`, and the reduced-motion block that disables `.in`.
- [ ] **Step 2: Subset and copy fonts**; declare `@font-face` for Inter and Inter Tight (variable, `font-display: swap`) and Instrument Serif italic; preload the two sans files in `Base.astro`.
- [ ] **Step 3: Write `Base.astro`** with `lang="en"`, charset, viewport (`width=device-width, initial-scale=1, viewport-fit=cover`), canonical, description, Open Graph and Twitter tags (default image `/og.png`), `theme-color #0B1220`, the brand `<head>` links, a skip link, `<main id="main">`, `@view-transition { navigation: auto }` in CSS.
- [ ] **Step 4: Write `Nav.astro`** to the Sightline spec (logo left, links, right group, 14px/500 muted links, active state, sticky variant for non-landing pages, mobile menu toggled by a `<details>`-based or tiny-script drawer under 900px) and `Footer.astro` (links, "docs synced from wsrv <tag> @ <sha>" read from `sync-meta.json` when present, licence line "Apache-2.0").
- [ ] **Step 5: Write `404.astro`** using Base.
- [ ] **Step 6: Write `docs/DESIGN_SYSTEM.md`**: every token with value and use, type scale, spacing scale, radii, motion rules and durations, the liquid-glass recipe, amber rules, contrast rules, breakpoints (900px main, 360px floor), component inventory. Must match the CSS exactly.
- [ ] **Step 7: Verify**: `npm run build` passes; open `npm run dev` and screenshot `/404` at 1440 and 360 widths; nav shows, no horizontal scroll. Checkpoint.

### Task 3: Facts and site data

**Files:**
- Create: `src/data/facts.ts`, `src/data/facts.test.ts`

**Interfaces:**
- Produces from `facts.ts`:
  - `release: { version: '1.1.1'; date: '2026-11-30'; image: string; composer: 'wsrv/client' }`
  - `type Contender = 'wsrv' | 'workerman' | 'swoole' | 'reverb'`
  - `echo: Record<'cpu4' | 'cpu1', Record<64 | 512, Partial<Record<Contender, { mps: number; p50: number; p99: number }>>>>`
  - `fanout: Record<'cpu4' | 'cpu1', Record<1000 | 5000, Record<Contender, { p50: number; p99: number }>>>`
  - `memory: Record<1000 | 10000, Record<Contender, { perConnKiB: number }>>`
  - `evidence: { autobahnCases: 517; autobahnFailed: 0; fuzzTargets: 14; limitsEnforced: 20; lineCoveragePct: 92.3; testssl: { grade: 'A+'; score: 96 } }` each with `source` and `asOf`
  - `ratio(a: number, b: number): number` (a divided by b, 2 decimals), `pctFewer(self: number, other: number): number` (rounded percent self is below other)
  - `benchRun: { id4: '2026-11-24-4cpu'; id1: '2026-11-24-1cpu'; env: string }`
- Every exported figure is an object `{ value; source: string; asOf: string }` or sits inside a record that carries `source`.

- [ ] **Step 1: Write failing tests** in `facts.test.ts` (run by `node --test` with `--experimental-strip-types` or via `tsx`-free `.mjs` mirror if types are unsupported; pick whichever the installed Node supports): `ratio(192036, 100582) === 1.91`; `ratio(192036, 112610) === 1.71`; `pctFewer(99287, 112135) === 11`; `pctFewer(99287, 126032) === 21`; 1 CPU 64 connections `pctFewer(100428, 134664) === 25`; `echo.cpu4[512].wsrv.mps === 192036`; `fanout.cpu4[5000].wsrv.p50 === 31.1`; `memory[10000].wsrv.perConnKiB === 8.3`; every evidence entry has non-empty `source` and `asOf`.
- [ ] **Step 2: Run tests, expect FAIL** (module missing).
- [ ] **Step 3: Implement `facts.ts`** transcribing the tables from `socket/docs/BENCHMARKS.md` (4 CPU and 1 CPU echo, memory, fan-out) and `socket/docs/EVIDENCE.md`; cite section names in `source`.
- [ ] **Step 4: Run tests, expect PASS.** Checkpoint.

### Task 4: Link rewriter (test first)

**Files:**
- Create: `scripts/rewrite-links.mjs`, `scripts/rewrite-links.test.mjs`

**Interfaces:**
- Produces: `rewriteLinks(markdown: string, ctx: { fromPath: string; routeFor: (repoPath: string) => string | null; kindOf: (repoPath: string) => 'file' | 'dir' | null; repoUrl: string; branch: string }): { markdown: string; errors: { line: number; link: string; reason: string }[] }` where `fromPath` is the repo-relative path of the source file (for example `docs/GETTING_STARTED.md`) and `routeFor` returns a site route for a synced repo path or `null`.

- [ ] **Step 1: Write failing tests** (`node:test`), using link shapes from the real docs:
  - from `docs/GETTING_STARTED.md`, `[x](LARAVEL.md#2-config)` with `routeFor('docs/LARAVEL.md') === '/docs/laravel'` gives `/docs/laravel#2-config`
  - from `docs/GETTING_STARTED.md`, `[x](../bindings/php/README.md)` with `routeFor` mapping it to `/docs/php` gives `/docs/php`
  - from `docs/GETTING_STARTED.md`, `[x](../tests/autobahn/EXCLUDED.md)` (kind file, no route) gives `https://github.com/DimathJayasinghe/wsrv/blob/main/tests/autobahn/EXCLUDED.md`
  - `[x](../examples/docker/README.md)` and a directory link `[x](../examples/host-worker)` (kind dir) give `blob/main/...` and `tree/main/...`
  - from `docs/RELEASE.md`, `[x](../SECURITY.md)` with route `/community/security` gives the route
  - from `docs/adr/0042-x.md`, `[x](../LARAVEL_ECHO.md)` resolves against `docs/`
  - `[x](https://example.com/a)`, `<http://localhost:8000>`, `[x](#local-anchor)`, `[x](mailto:a@b.c)` are unchanged
  - links inside fenced code blocks and inline code are not touched
  - an unresolvable target (`kindOf` returns `null`) yields one error with the 1-based line and the link text, and leaves the markdown unchanged
  - an image `![a](../docs/brand/x.png)` is handled like a link
- [ ] **Step 2: Run `node --test scripts/`, expect FAIL.**
- [ ] **Step 3: Implement `rewriteLinks`** with a small line scanner that tracks fenced blocks and masks inline code; resolve with `path.posix`; keep anchors; strip no text. No markdown parser dependency.
- [ ] **Step 4: Run tests, expect PASS.** Checkpoint.

### Task 5: Sync script and content collections

**Files:**
- Create: `scripts/sync-docs.mjs`, `scripts/sync-docs.test.mjs`, `src/content.config.ts`, `src/data/docs-nav.ts`
- Generated and committed: `src/content/docs/*.md`, `src/content/adr/*.md`, `src/content/lessons/*.md`, `src/content/pages/*.md` (contribute, security, governance, conduct, benchmarks, evidence, changelog sources), `src/data/sync-meta.json`

**Interfaces:**
- Consumes: `rewriteLinks` (Task 4).
- Produces: `MAP` in `sync-docs.mjs`: `{ src: string; collection: 'docs' | 'adr' | 'lessons' | 'pages'; slug: string; title?: string }[]` built from the spec 5.4 table plus globs `docs/adr/[0-9]*.md` (skip `0000-template.md`) and `docs/learning/[0-9]*.md`; `slugForLesson(file: string): string` (drops the `NN-` prefix? no: keeps `NN-slug`, so `49-a-wake-up-...`); `titleFrom(markdown: string): { title: string; body: string }` (first `#` heading removed from body); `descriptionFrom(body: string): string` (first non-empty paragraph, markdown stripped, at most 200 chars).
- `docs-nav.ts` exports `docsNav: { group: 'Start' | 'Operate' | 'Reference' | 'Concepts' | 'Internals'; items: { slug: string; label?: string }[] }[]`, `flatDocs(): { slug: string; group: string }[]`, `neighbours(slug: string): { prev?: { slug: string; title: string }; next?: { slug: string; title: string } }`.
- `content.config.ts` collections `docs`, `adr`, `lessons`, `pages` with schema `{ title: string; description: string; source: string; order?: number }` and the `glob` loader.
- `sync-meta.json`: `{ commit: string; tag: string | null; syncedAt: string; counts: { lessons: number; adrs: number; docs: number; commits: number; authors: number } }`.

- [ ] **Step 1: Write failing tests** for `titleFrom`, `descriptionFrom`, `slugForLesson`, and for `main` failing: pointing `WSRV_REPO` at a temp dir missing `docs/LARAVEL.md` exits non-zero, names the missing file, and leaves `src/content` untouched (writes happen to a temp dir then swap).
- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement the script.** Read the source, apply `titleFrom`, rewrite links (building `routeFor` and `kindOf` from `MAP` and the filesystem), prepend frontmatter and the "generated" banner, write via a temp dir and rename, compute counts (`git -C $WSRV_REPO rev-list --count HEAD`, distinct authors, glob counts), record commit and nearest tag, warn when `HEAD` is not on a release tag. Any link error aborts with a list of file, line, link.
- [ ] **Step 4: Run tests, expect PASS.**
- [ ] **Step 5: Run `npm run sync` against `../socket`**; fix mapping gaps until it completes with zero link errors; confirm counts are 58 lessons, 43 ADRs. Read three generated files for sanity (a doc, an ADR, a lesson).
- [ ] **Step 6: Write `content.config.ts` and `docs-nav.ts`**; `npm run build` still passes. Checkpoint.

### Task 6: Docs section (layout, prose, nav, TOC, search)

**Files:**
- Create: `src/layouts/Docs.astro`, `src/components/DocsSidebar.astro`, `Toc.astro`, `PrevNext.astro`, `Search.astro`, `src/pages/docs/index.astro`, `src/pages/docs/[...slug].astro`, `src/pages/docs/adr/index.astro`, `src/styles/prose.css`, `docs.css`, `public/js/docs.js` (or `src/scripts/docs.ts` bundled by Astro)

**Interfaces:**
- Consumes: `docsNav`, `neighbours` (Task 5), `Base`, `Nav`, `Footer` (Task 2), content collections `docs`, `adr`.
- Produces: `Docs.astro` props `{ title: string; description: string; path: string; headings: { depth: number; slug: string; text: string }[]; source: string; group?: string }`; routes `/docs`, `/docs/<slug>`, `/docs/adr`, `/docs/adr/<nnnn>`.

- [ ] **Step 1: Write `Docs.astro`**: top bar from `Nav`, left sidebar (groups from `docsNav`, current page marked with the amber marker, collapsible on mobile), right TOC from `headings` (h2 and h3) with scroll-spy, prev/next, footer line "Edit this page on GitHub" (`https://github.com/DimathJayasinghe/wsrv/edit/develop/<source>`) and "synced from wsrv <tag> @ <sha>".
- [ ] **Step 2: Write `prose.css`**: body 16px/1.7, max-width about 72ch, headings with hover anchors, tables inside `.table-wrap` (a rehype step wraps every `<table>`), code blocks with language label and copy button, inline code, blockquote as callout, `kbd`, lists, images, `hr`; everything verified at 360px.
- [ ] **Step 3: Write the `docs/[...slug].astro` page** with `getStaticPaths` over `docs` and `adr`, render with `render()`, pass headings; `docs/index.astro` as a designed docs home (the five groups as cards with one-line descriptions, "Start here" path).
- [ ] **Step 4: Write `docs.js`**: mobile drawer toggles, TOC scroll-spy via `IntersectionObserver`, copy buttons, and the search modal opener (`Ctrl/Cmd+K` and `/`), which dynamically imports `/pagefind/pagefind.js` on first open and shows "Search is available in the built site" if the import fails.
- [ ] **Step 5: Build the search** (`npm run build` runs Pagefind); add `data-pagefind-body` on prose and `data-pagefind-ignore` on nav, sidebar, TOC.
- [ ] **Step 6: Verify** with `npm run build && npm run preview`: open `/docs/getting-started`, `/docs/benchmarks`-sourced page (BENCHMARKS appears under `/benchmarks` later), `/docs/adr/0042`; screenshot at 1440 and 360; search for "origin" returns results; tab through the sidebar with the keyboard. Checkpoint.

### Task 7: Landing page

**Files:**
- Create: `src/pages/index.astro`, `src/styles/landing.css`, `src/components/landing/Hero.astro`, `Console.astro`, `Thesis.astro`, `FlowDiagram.astro`, `CompareTable.astro`, `Quickstart.astro`, `Features.astro`, `OpenSource.astro`, `src/scripts/landing.ts`

**Interfaces:**
- Consumes: `facts` (Task 3), `Base`, `Nav`, `Footer`, `Icon`, `Logo`.
- Produces: `landing.ts` exports nothing; it wires `#hero`, `#copy`, `#dashwrap`, `#dashk`, `#words`, tab groups `[data-tabs]`, and the video gate. Pure helpers exported for testing from `src/scripts/landing-math.ts`: `heroProgress(rectTop: number, height: number): number` (clamp 0 to 1 of `-rectTop/height`), `copyOpacity(t: number): number` (`1 - clamp(t/0.5)`), `revealProgress(rectTop: number, rectHeight: number, vh: number): number` (`clamp((vh - rectTop) / (vh*0.3 + rectHeight))`), `wordLocal(pr: number, i: number, n: number): number`, `shouldLoadVideo(env: { width: number; reducedMotion: boolean; saveData: boolean; effectiveType?: string }): boolean`.

- [ ] **Step 1: Write failing tests** `landing-math.test.ts`: `heroProgress(-450, 900) === 0.5`; `heroProgress(100, 900) === 0`; `copyOpacity(0.25) === 0.5`; `copyOpacity(0.6) === 0`; `revealProgress(900, 200, 900) === 0`; `revealProgress(-200, 200, 900) === 1`; `wordLocal(0.5, 0, 10) === 1`, `wordLocal(0.05, 5, 10) === 0`; `shouldLoadVideo` false for width 800, for reducedMotion, for saveData, for `effectiveType: '3g'`; true for width 1280 with none of those.
- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement `landing-math.ts`**; run tests, expect PASS.
- [ ] **Step 4: Write the hero** to the Sightline spec: `#hero` (min-height 100vh, `overflow: clip`, `isolation: isolate`), `.bg > .pin` sticky 100svh, `.vframe` (top 46%, 16/9; at 900px and under, left 50%, width 200%, translateX(-50%), top 50%), `.fallback` glow with the 18s `drift` animation, empty video slot, nav, tag pill (`New` plus latest version from `release`, linking `/changelog#<version>`), h1 with one `.serif` word, subtitle, CTA row ("Get started" to `/docs/getting-started`, "Run it in 60 seconds" to `#quickstart`), meta ticks, `.fade` at the bottom. Entrance animations are CSS only, on children; parallax sits on `#copy` and `#dashwrap`.
- [ ] **Step 5: Write `Console.astro`**: 1024x620 smoked-glass panel in HTML and inline SVG scaled by `--k` (`#dashwrap` width `min(90%, 1024px)`, wrapper height `620*k`), sidebar (Overview, Rooms, Connections, Metrics, Logs), four KPI cards from `facts` (echo msg/s 4 CPU at 512, broadcast ms to the last of 5,000, idle KiB per connection at 10,000, Autobahn passed), a fan-out comparison chart for 1,000 and 5,000 subscribers, a rooms list, a log excerpt with real event names, and a caption "Illustration. Figures: benchmark run 2026-11-24, one laptop." `role="img"` with an `aria-label`. Under 900px replace `backdrop-filter` with a solid fill.
- [ ] **Step 6: Write the remaining sections** (`Thesis` word-reveal block with the README sentence and `.serif` phrase and the three stats from `facts`; `FlowDiagram` inline SVG with CSS packet animation; `CompareTable` computing ratios and the single-CPU deficit from `facts` with the caveat line and link to `/benchmarks`; `Quickstart` Docker/PHP/Laravel tabs with copy buttons, stacked without JS; `Features` bento; `OpenSource` CTA with three help-wanted items from EVIDENCE "not evidenced" and CONTRIBUTING "where to start").
- [ ] **Step 7: Write `landing.ts`**: one rAF-throttled passive scroll handler plus resize implementing hero progress, `#copy` translate `-200t` and fade, `#dashwrap` translate `-250t`, `--k` scaling, word reveal (split into spans, `aria-label` on the paragraph, `aria-hidden` spans, forced 100% at the bottom, opacity `.2 + .8*local` and colour `hsl(0 0% (35+65*local)%)`), tabs, and the video gate that inserts `<video autoplay muted loop playsinline preload="none">` with a WebM and MP4 source only if a clip path is configured and `shouldLoadVideo` is true. Reduced motion: skip parallax and reveal, all words white.
- [ ] **Step 8: Verify** in the browser: screenshots at 1440 (top, mid-scroll, thesis lit, comparison) and 360 (top, console, thesis); reduced-motion emulation; JS disabled (content readable); no horizontal scroll; `landing.js` plus CSS plus HTML under 60 KB gzip (`gzip -c dist/index.html | wc -c` and built assets). Checkpoint.

### Task 8: Marketing and community pages

**Files:**
- Create: `src/pages/why.astro`, `benchmarks.astro`, `evidence.astro`, `community/index.astro`, `community/[slug].astro` (security, governance, conduct), `contribute.astro`, `roadmap.astro`, `resources.astro`, `brand.astro`, `about.astro`, `src/layouts/Page.astro`, `src/components/PageHero.astro`, `BarChart.astro`
- Create: `src/data/roadmap.ts`, `src/data/people.ts`

**Interfaces:**
- Consumes: `facts`, `sync-meta.json`, `pages` collection, `Base`, `Nav`, `Footer`.
- Produces: `Page.astro` props `{ title: string; description: string; path: string; eyebrow?: string }`; `BarChart.astro` props `{ title: string; unit: string; rows: { label: string; value: number; highlight?: boolean }[]; caption: string }` (inline SVG, monochrome, highlight in white, no amber); `roadmap.ts` exports `roadmap: { status: 'planned' | 'later' | 'not-planned' | 'help-wanted'; title: string; source: string }[]` where each entry quotes a repo doc; `people.ts` exports `maintainer: { name: 'Dimath Jayasinghe'; handle: 'DimathJayasinghe'; bio: string; location: string; github: string }` with no email.

- [ ] **Step 1: Write `/why`** to spec 5.7 including the "when not to use it" list and the FAQ; copy derived from README, RELEASE and EVIDENCE.
- [ ] **Step 2: Write `/benchmarks` and `/evidence`** with a designed header (`BarChart` from `facts`) above the synced body from the `pages` collection, and the "read the page before you quote a number" caveat visible.
- [ ] **Step 3: Write `/contribute`** from CONTRIBUTING plus the "help verify" list from EVIDENCE and the non-code ways to contribute; `/community` with GitHub, issues, conduct, governance (marked draft as the repo says), security reporting.
- [ ] **Step 4: Write `/roadmap`** from `roadmap.ts`, every entry citing its source doc; read RELEASE.md section 3, DEPLOYMENT.md and PROJECT_PLAN non-goals to fill it; nothing invented, no dates unless the docs state one.
- [ ] **Step 5: Write `/resources`, `/brand`, `/about`** (maintainer card from `people.ts`, derived project facts from `sync-meta.json`, monogram not photo, an HTML-commented and visibly marked empty slot for a personal paragraph, no email).
- [ ] **Step 6: Verify**: build passes; screenshots of each page at 1440 and 360; confirm no page contains an email address (`grep -ri '@gmail' dist` returns nothing). Checkpoint.

### Task 9: Learn, blog, changelog, RSS

**Files:**
- Create: `src/pages/learn/index.astro`, `learn/[slug].astro`, `blog/index.astro`, `blog/[slug].astro`, `changelog.astro`, `rss.xml.ts`, `src/data/changelog.ts`, `src/data/changelog.test.ts`, `src/data/blog-posts.ts`

**Interfaces:**
- Produces: `parseChangelog(markdown: string): { version: string; date: string | null; sections: { heading: string; html: string }[] }[]` (versions from `## [x.y.z] - date`, `Unreleased` has `date: null`); `blog-posts.ts` exports `curated: { lesson: string; title: string }[]` with lessons 49 and 55 first; `posts(): { slug: string; title: string; date: string; kind: 'release' | 'engineering'; summary: string }[]` newest first.

- [ ] **Step 1: Write failing tests** for `parseChangelog` using the real heads `## [1.1.1] - 2026-11-30`, `## [Unreleased]`, `### Security`: version `1.1.1`, date `2026-11-30`; `Unreleased` date null; section headings captured in order.
- [ ] **Step 2: Run, expect FAIL; implement; run, expect PASS.**
- [ ] **Step 3: Write `/learn`** (list of 58 with goal line and filter input, no JS needed for listing) and `/learn/<slug>`; `/changelog` with anchors per version (the hero tag pill links to `#1.1.1`); `/blog` with release posts from the changelog plus the curated lessons dated from the first commit that added the file (`git -C $WSRV_REPO log --diff-filter=A --format=%as -- <file>`, computed in the sync script into `sync-meta.json`); `rss.xml.ts` over `posts()`.
- [ ] **Step 4: Verify**: counts on `/learn` equal `sync-meta.counts.lessons`; the RSS validates as XML; build passes. Checkpoint.

### Task 10: SEO, llms.txt, structured data

**Files:**
- Create: `src/pages/robots.txt.ts` (or `public/robots.txt`), `src/pages/llms.txt.ts`, `src/pages/llms-full.txt.ts`, `src/components/JsonLd.astro`

**Interfaces:**
- Produces: `JsonLd.astro` props `{ data: Record<string, unknown> }`; landing emits `SoftwareApplication` (name, applicationCategory `DeveloperApplication`, license Apache-2.0, operatingSystem Linux), docs emit `BreadcrumbList`; `llms.txt` lists every docs route with title and description; `llms-full.txt` concatenates docs bodies.

- [ ] **Step 1: Implement** the endpoints and JSON-LD; sitemap already configured; confirm each page has unique title and description.
- [ ] **Step 2: Verify** `dist/sitemap-index.xml`, `dist/robots.txt`, `dist/llms.txt` exist; titles unique (`grep -h '<title>' dist/**/*.html | sort | uniq -d` is empty). Checkpoint.

### Task 11: Link check, accessibility, performance pass

**Files:**
- Create: `scripts/check-links.mjs`, `scripts/check-links.test.mjs`; modify any page found failing

**Interfaces:**
- Produces: `checkLinks(distDir: string): { broken: { page: string; href: string; reason: 'missing-page' | 'missing-anchor' }[] }`; CLI exits 1 when `broken` is not empty. `npm run check` = `astro check && node --test scripts/ src/ && npm run build && node scripts/check-links.mjs dist`.

- [ ] **Step 1: Write failing tests** with a tiny fixture `dist` (one page linking to a missing page, one to a missing anchor, one valid, one external) expecting exactly two broken results.
- [ ] **Step 2: Run, expect FAIL; implement** (parse `href` and `id` attributes with a regex scan, resolve routes to `file.html` or `index.html`, ignore external, mailto and `/pagefind/`); run, expect PASS.
- [ ] **Step 3: Run `npm run check` on the real site**; fix every broken link (fix the source map or the page, never loosen the checker).
- [ ] **Step 4: Run Lighthouse** with the chrome-devtools tool (mobile) on `/` and `/docs/operations`; fix until the Global Constraints targets hold; record the scores in `docs/PERFORMANCE.md` with the date and what was measured.
- [ ] **Step 5: Manual passes** from spec 5.9 (360/768/1024/1440, keyboard-only, reduced motion, JS disabled); note results in `docs/PERFORMANCE.md`. Checkpoint.

### Task 12: Deploy (owner-gated)

**Files:**
- Modify: `README.md` deployment section; create `docs/DEPLOYMENT.md`

- [ ] **Step 1: Write `docs/DEPLOYMENT.md`**: Vercel import settings (framework Astro, build `npm run build`, output `dist`, Node 22), `SITE_URL`, the sync-then-commit workflow, how to attach a domain, rollback.
- [ ] **Step 2: Stop.** Ask the owner for the repo, the domain and a go-ahead before creating a repository, pushing or deploying.
