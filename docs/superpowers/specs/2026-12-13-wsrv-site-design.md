# wsrv website: design

Date: 2026-12-13. Status: draft, awaiting approval. Size: a project (full design).
Source project: `<wsrv repo>` (wsrv 1.1.1, Apache-2.0, public at `github.com/DimathJayasinghe/wsrv`).
This repo (`wsrv_website`) is not a git repository yet; nothing here is committed.

## 1. Intent

wsrv is a WebSocket server for PHP with a C++ core: a daemon (`wsrvd`) holds the sockets, a normal PHP worker holds the logic. The project is real (127 commits since 2026-10-24, 43 ADRs, 58 engineering lessons, 24 docs, a brand kit, benchmark and evidence pages) but has no home outside GitHub.

Build a multi-page marketing and documentation website for it. Two jobs:

1. **Hook.** A landing page in the style of the Sightline demo (`thinkingods.com/demos/sightline-hero/`) that makes a PHP/Laravel developer stay, understand wsrv in 30 seconds and start the quickstart.
2. **Hold.** A real docs site in the manner of nextjs.org/docs and docs.astro.build: sections, sidebar, search, on-page contents, plus blog, resources, community and contribute pages.

Audience, in order: PHP and Laravel developers evaluating a realtime server; people who might contribute; people checking whether the project is trustworthy.
The site is independent of the owner's portfolio.

Success: a visitor can (a) say what wsrv is after the hero, (b) run the five-minute Docker quickstart from the docs without leaving the site, (c) find any page of the repo's docs by search, (d) see the evidence and the limits, (e) know three concrete ways to contribute.

## 2. Goals, non-goals, anti-goals

Goals
- Stunning, monochrome, Sightline-style landing: pinned hero, floating console that drifts up on scroll, word-by-word reveal, entrance animations.
- Separate pages with routing: landing, docs, why, benchmarks, evidence, learn, blog, changelog, resources, brand, community, contribute, roadmap, about, 404.
- One source of truth for docs: the repo's `docs/`, synced in, never re-typed.
- Light on devices: near-zero JavaScript, no framework hydration, small fonts, optional video.
- Static output, zero-config on Vercel.

Non-goals (v1)
- Light theme (the reference is dark only).
- Accounts, comments, analytics, a CMS, i18n, versioned docs (only 1.1.x exists).
- A live demo against a hosted wsrv server.
- A personal "story" page. The owner skipped it; `/about` carries facts only.

Anti-goals (a "works but wrong" result)
- Invented content: testimonials, users, logos, quotes, blog posts, dates, roadmap commitments. The project's own EVIDENCE.md says "no users yet at scale" and "no external audit"; the site must not contradict it.
- A number typed twice. Every figure comes from one data file that cites its source.
- Hiding where wsrv loses (it is behind per core on echo). The comparison shows it.
- Landing that depends on the video to look finished.
- Docs that drift from the repo, or silent broken links.

## 3. Constraints

- Framework: Astro (current stable at scaffold time; Node 22 is installed). Static output. No React/Vue/Svelte, no Tailwind, no UI kit; plain CSS with custom properties and small vanilla scripts.
- Hosting: Vercel, static, no adapter. Build must not need `../socket`.
- Brand: `docs/brand/` in the source repo. Ink `#0B1220`, signal amber `#FFB020`, white. The ink logo never goes on dark; use the white variants. No gradients, shadows or recolouring on the logo. The wordmark is never retyped.
- Reference prompt tokens (`--bg #000`, `--fg #fff`, `--muted #A6A6A6`, `--card #0D0D0D`, `--border #333`, liquid glass recipe, pinned video hero, drift parallax, word reveal) apply to the landing and are reused as the site's design tokens.
- Accessibility: `prefers-reduced-motion` honoured everywhere; WCAG AA contrast; keyboard operable nav, search and tabs.
- Honesty rule: copy about speed, safety and testing comes from the repo's EVIDENCE.md, BENCHMARKS.md and RELEASE.md, with their caveats.

## 4. Approaches considered

Docs content flow
- A. Rewrite all docs natively in the site. Best reading, but a second copy that drifts from a repo whose own rule is "docs are the contract". Rejected.
- B. Mirror the repo docs only. One source of truth, but the front door reads like a repo, not a product. Rejected alone.
- **C. Hybrid (chosen).** Hand-write the front door (landing, why, quickstart framing, contribute, community, roadmap, about). Sync everything else from the repo with a script. Chosen because it keeps one source for the long reference material and gives full control of what people see first. Picked by the owner implicitly by moving on after it was proposed; confirm at approval.

Docs engine
- Starlight: fast, but its theme fights the Sightline look and it would carry its own design system. Rejected.
- **Custom Astro layouts and content collections (chosen)**, Shiki for code (built in), Pagefind for search.

Hero visual
- Video only: heavy (the demo's clip is 5.2 MB), breaks on slow devices. Rejected.
- CSS glow only: light, but loses the chrome ribbons that make the demo stunning. Rejected alone.
- **Both (chosen), as the prompt itself specifies:** the animated `.fallback` glow always renders and the page looks finished with it; a `<video>` is added after `load` only on screens over 900px, not under `prefers-reduced-motion`, not under `Save-Data` or a 2g/3g connection.

## 5. Decisions

### 5.1 Stack and repo layout

```
wsrv_website/
  astro.config.mjs  package.json  vercel.json  tsconfig.json
  public/    favicons + manifest (from docs/brand/web), og.png (from social-preview.png),
             robots.txt, fonts/*.woff2, video/ (optional clip)
  scripts/   sync-docs.mjs  rewrite-links.mjs (+ tests)  check-links.mjs
  src/
    content/   docs/  adr/  lessons/        (synced, committed, generated banner)
    data/      facts.ts  docs-nav.ts  site.ts  sync-meta.json
    layouts/   Base  Landing  Docs  Page
    components/  Nav  Footer  Console  FlowDiagram  CompareTable  CodeTabs  Search  ...
    pages/     index  why  about  benchmarks  evidence  learn/  blog/  changelog
               resources  brand  community  contribute  roadmap  docs/[...slug]  404
    styles/    tokens.css  base.css  landing.css  docs.css  prose.css
  docs/superpowers/specs/   this file
```

Scripts: `dev`, `sync` (separate), `build` = `astro build && pagefind --site dist`, `check` = `astro check` plus the tests plus `check-links`. Dependencies: `astro`, `@astrojs/sitemap`, `@astrojs/rss`, `pagefind`, `rehype-slug`, `rehype-autolink-headings`. Fonts self-hosted (no Google Fonts request). Anything else needs a reason.

### 5.2 Visual system

- Tokens from the prompt (`--bg --fg --muted --card --card-2 --border --hairline --subtitle`), plus `--amber: #FFB020` used only as the "live" signal: a pulsing status dot, the active-room marker, the current docs item, link focus accents. Never as button fill, never as a gradient.
- Type: Inter (variable, latin subset), Inter Tight (variable, latin subset, used for display), Instrument Serif italic only (the one accent word per section). Code uses the system monospace stack (no download). Budget: fonts at most about 120 KB total, Inter Tight and Inter preloaded, the serif loaded lazily with `font-display: swap`.
- Logo: the real `wsrv-horizontal-white.svg` and `wsrv-symbol-white.svg`. The Sightline zig-zag logo is not used. Favicons and manifest from `docs/brand/web`.
- Liquid glass utility as specified. Under 900px, `backdrop-filter` is dropped and a solid `rgba(8,8,8,.92)` is used (cheaper, and legible).
- `--dim #595959` fails AA for small text on black. Use `#8A8A8A` or lighter for any text a person must read; keep `--dim` for decoration.
- Icons: a small set of inline SVG, hand-picked, no icon font or library.
- Cross-document page transitions with the CSS `@view-transition` rule only (no router script). Progressive enhancement.

### 5.3 Landing page (`/`)

Sections in order:

1. **Hero** (Sightline structure, spec in the original prompt): pinned video stage, nav, tag pill (`New` + the latest release from `facts`, linking to its changelog entry), h1 with one serif italic word, subtitle, CTAs, meta line. Proposed copy, to be polished at build: h1 "Thousands of sockets. One small *daemon.*", subtitle "wsrv holds your WebSocket connections in a C++ daemon, so your PHP stays plain PHP.", primary CTA "Get started" (`/docs/getting-started`), secondary "Run it in 60 seconds" (anchors to the quickstart section), meta "Apache-2.0", "PHP 8.2+", "Linux x86-64 and arm64".
2. **Floating console** (replaces the Sightline dashboard): a 1024x620 smoked-glass panel scaled by `--k`, built in HTML/SVG. Sidebar (Overview, Rooms, Connections, Metrics, Logs), KPI cards, a fan-out bar chart, a rooms list, a short log of real `wsrvd` event names (`conn_open`, `app_connected`, `joined room.1`). It is an **illustration** and says so in a small caption. Every figure in it is a real benchmark figure from `facts`, with the run id.
3. **Word-reveal thesis** (replaces the testimonial): the same scroll-lit mechanic on a true sentence from the README, with one serif phrase: "PHP can't hold a socket open between requests. wsrv puts *one small daemon* in front, so your code stays PHP." Below it, three real stats from `facts` (Autobahn cases passed, fuzz targets, idle memory per connection). No avatar, no quote attribution; the source line reads "From the wsrv README".
4. **How it works**: inline SVG diagram of browser, `wsrvd`, PHP worker, plus the publish path from a controller or queue job. Packets animate along the paths with CSS; static under reduced motion.
5. **Comparison**: wsrv, Workerman 5, Swoole, Reverb. Echo (4 CPU and 1 CPU), broadcast to 5,000, idle memory. Ratios are computed from the raw numbers. A visible line states the single-CPU deficit and the caveats, and links to `/benchmarks`.
6. **Quickstart**: tabs (Docker, PHP, Laravel), copy buttons, commands from GETTING_STARTED. Works without JS (all three shown stacked).
7. **What you get** (compact bento): operations built in, Laravel Echo support, rooms and push, security defaults, the browser client.
8. **Open source CTA**: Contribute, GitHub, Code of Conduct, three "help wanted" items taken from the repo's own "not evidenced" and "where to start" lists.
9. **Footer.**

Scroll mechanics as in the prompt: hero progress `t`, `#copy` translates `-200t` and fades by 50%, the console wrapper translates `-250t`, word reveal by viewport progress with the "scrolled to bottom forces 100%" rule, entrance animations are CSS only on children while parallax sits on wrappers. All motion off under `prefers-reduced-motion`.

Hero video rules: `<video muted loop playsinline preload="none" poster=...>` is inserted by a few lines of script after `load` when the viewport is wider than 900px, `prefers-reduced-motion` is not set, and `navigator.connection.saveData` is false and effective type is not 2g/3g. Target file at most 1.5 MB WebM (and an MP4 fallback), re-encoded with the installed `ffmpeg`. **No clip exists yet.** Until one is chosen the slot stays empty and the page ships with the glow. Choosing the clip is a decision for the owner (see section 8).

### 5.4 Docs

Layout: top bar (logo, Docs / Learn / Blog / Resources / Community, search, GitHub link with live star count omitted to avoid a runtime fetch), left sidebar by group, main prose, right on-page TOC with scroll-spy, prev/next, "Edit this page on GitHub" and "last synced" footer. Mobile: sidebar and TOC in drawers.

Navigation is defined once, in `src/data/docs-nav.ts`, not in synced files:

| Group | Pages (route under `/docs`) | Source in the repo |
|---|---|---|
| Start | getting-started, quickstart (hand-written framing), php, laravel, laravel-echo, browser-client | GETTING_STARTED, LARAVEL, LARAVEL_ECHO, `bindings/php/README`, `clients/js/README` |
| Operate | deployment, operations, upgrading, release | DEPLOYMENT, OPERATIONS, UPGRADING, RELEASE |
| Reference | ipc-protocol, bindings, requirements, limits-audit, edge-cases, fragmentation, performance | IPC_PROTOCOL, BINDINGS, REQUIREMENTS, LIMITS_AUDIT, PROTOCOL_EDGE_CASES, FRAGMENTATION, PERFORMANCE |
| Concepts | architecture, security-design, adr/NNNN (43) | ARCHITECTURE, SECURITY_DESIGN, `docs/adr/*` |
| Internals | coding-standards, design-patterns, testing-strategy, build-and-tooling, project-plan | the matching files |

Other synced content: `docs/learning/*` become `/learn/<slug>`; BENCHMARKS and EVIDENCE become the bodies of `/benchmarks` and `/evidence` (with hand-built hero charts above); CONTRIBUTING, GOVERNANCE, CODE_OF_CONDUCT and SECURITY feed `/contribute` and `/community/*`; CHANGELOG is parsed into `/changelog` and the release posts of `/blog`.

Search: Pagefind index built after `astro build`, over `/docs`, `/learn`, `/blog`, and the marketing pages. A custom modal opens with `Ctrl/Cmd+K` or `/`, and loads `pagefind.js` only on first open. Search does not work in `astro dev`; it works after `build` and `preview`.

Prose: headings get anchors, code blocks get a copy button and the language label, wide tables scroll inside a wrapper, blockquotes (used for "Status" and notes) are styled as callouts, `<kbd>` and inline code are styled. All of these must hold at 360px width.

### 5.5 Sync script (`npm run sync`)

Separate from `build`; its output is committed, so Vercel builds without the source repo. `WSRV_REPO` defaults to `../socket`. It prints the commit and warns if the checkout is not at a release tag (a `develop` checkout can contain unreleased docs).

For each mapped file it:
1. reads the first `#` heading as the title and removes that line from the body (the layout renders the title); takes the first paragraph as the description; takes overrides from a map for files whose first heading is poor (for example `bindings/php/README.md` becomes "PHP client");
2. writes `src/content/<collection>/<slug>.md` with generated frontmatter (`title`, `description`, `source` path, `group`, `order` from the nav file) and a banner comment "generated by scripts/sync-docs.mjs, edit the source repo";
3. rewrites links with `rewrite-links.mjs`:
   - a link to a file that is itself synced becomes its site route, anchor kept (`LARAVEL.md#7-x` becomes `/docs/laravel#7-x`; `adr/0042-....md` becomes `/docs/adr/0042`; lesson links become `/learn/...`);
   - a link to anything else in the repo (`../tests/autobahn/EXCLUDED.md`, `../SECURITY.md` unless mapped, `docs/brand/...`, `examples/...`, `src/...`) becomes `https://github.com/DimathJayasinghe/wsrv/blob/main/<resolved path>` (`tree/main` for directories);
   - absolute `http(s)` links and same-page `#anchors` are left alone;
   - anything it cannot resolve **fails the sync** with the file, line and link. It never passes a broken link through;
4. records `src/data/sync-meta.json` (source commit, tag, timestamp) shown in the docs footer;
5. derives counts for the site (lessons, ADRs, doc pages, commits, contributors) into the same file. Today these are 58 lessons (there is no lesson 14), 43 ADRs (0001 to 0043; 0000 is the template), 127 commits. Nothing is hand-typed.

`rewrite-links` is written test-first with Node's built-in `node:test` (no new dependency), over real link shapes taken from the repo's docs.

`check-links.mjs` runs after the build over `dist`: every internal link and every `#anchor` must resolve. It is part of `npm run check`.

### 5.6 Facts and stats: one source

`src/data/facts.ts` holds the release (version 1.1.1, date 2026-11-30), the raw benchmark numbers for each contender and scenario, the evidence figures (Autobahn 517 cases and 0 failed, 14 fuzz targets, 20 limits enforced, 92.3 percent line coverage with its date, TLS grade A+ score 96), and each entry's `source` (file and section) and `asOf`. Pages compute ratios and percentages from raw numbers at build time. Sources disagree in prose on the one-CPU gap (README says 11 to 21 percent, BENCHMARKS and EVIDENCE say about 10 to 25 percent); BENCHMARKS wins, as EVIDENCE says the linked sources win, and the displayed figure is computed from its tables. Every chart and stat carries "one laptop, Docker Desktop, small messages, no TLS; read the page before you quote a number" or links to where that is said.

### 5.7 Other pages

- `/why`: what wsrv is, who it is for, how it works, **when not to use it** (Linux server only, no built-in multi-node backplane, no external security audit, the JS client is not on npm, Echo works with one daemon and one mode at a time), FAQ. No story section.
- `/benchmarks`, `/evidence`: the repo pages with a designed header: charts as inline SVG from `facts`, then the synced body.
- `/learn`: a searchable list of the 58 lessons with their goal line, and a page per lesson. This is a differentiator: the project is documented as it was built.
- `/blog`: release posts derived from CHANGELOG sections, plus a few curated engineering posts taken from lessons (an allowlist in `site.ts`; for example lesson 49 on finding a hidden wake-up ping-pong, lesson 55 on a quickstart you can verify). Post dates for lessons come from the first commit that added the file, read at sync time. RSS feed.
- `/changelog`: CHANGELOG.md parsed into per-release sections with anchors.
- `/resources`: where to get it (Docker image `ghcr.io/dimathjayasinghe/wsrvd:<version>`, Docker Hub, `composer require wsrv/client`, releases), how to verify a release (the `cosign` command from EVIDENCE), the examples (`examples/docker`, `host-worker`, `echo`, `chat`, `echo_c`), ADR index, brand kit link.
- `/brand`: logos, colours and rules from `docs/brand/README.md`, with downloads of the SVG masters.
- `/community`: GitHub, issues, discussions if enabled, Code of Conduct, governance (marked draft as in the repo), security reporting.
- `/contribute`: why contribute; ways to contribute; the repo's "where to start" list; the workflow (fork, branch from `develop`, Conventional Commits, DCO sign-off, test first, PR into `develop`); the Definition of Done checklist; a "help verify" list built from EVIDENCE's "what is not evidenced" (other browsers, Laravel 11 and 12, a real Mac or PC, longer fuzz runs, benchmarks on other hardware); where discussion happens. Ways to contribute beyond code: docs fixes, edge-case tests, a Node or Python worker client, platform verification, bug reports, benchmark reruns, spreading the word.
- `/roadmap`: only items the repo's docs already state (a native macOS server, Node and Python worker clients, the JS client on npm, a multi-node story, PROXY protocol, things marked "later" in the edge-case index), each citing its source file. Not invented; no dates unless the docs give them.
- `/about`: built from public facts only. Name and the public GitHub bio ("Final-year CS student at UCSC, University of Colombo, Sri Lanka. Backend, real-time systems and AI."), location, GitHub link, project facts derived at sync (all commits are by one author, years of activity, counts). A monogram, not a photo. A clearly marked, empty slot for a personal paragraph the owner can fill later. No email anywhere on the site. No link to the portfolio unless the owner asks.
- `/404`.

### 5.8 SEO and standards

Per-page `<title>` and description (from frontmatter), canonical URL, Open Graph and Twitter cards with one default image from `social-preview.png`, `sitemap.xml`, `robots.txt`, `rss.xml`, JSON-LD (`SoftwareApplication` on the landing, `BreadcrumbList` on docs), `llms.txt` and `llms-full.txt` generated from the synced docs, `site.webmanifest` from the brand kit, semantic landmarks, a skip link, `lang="en"`.
`vercel.json`: clean URLs, no trailing slash, long immutable cache for `/_astro/*` and `/fonts/*`, security headers (`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`). A strict CSP is deferred (hashing inline Astro scripts is fiddly); it is a follow-up, not a blocker.
Per-page generated share images (for example with Satori at build time) are a follow-up.

### 5.9 Performance budget and verification

- Landing: HTML, CSS and JS together at most 60 KB gzip, not counting fonts or the optional video. No hydrated framework. One `landing.js` (about 3 KB: scroll, reveal, scaling, tabs, video gate) and one `docs.js` (drawer, scroll-spy, copy buttons, lazy search).
- Mobile Lighthouse on the landing and on one long docs page: Performance at least 95, Accessibility, Best Practices and SEO at 100; CLS 0; LCP under 2 seconds on the simulated mobile profile. Measured with the installed chrome-devtools tools, with the numbers reported.
- `astro check`, the `rewrite-links` tests and `check-links` pass.
- Manual checks at 360, 768, 1024 and 1440 px, no horizontal scroll, keyboard-only pass of the nav and search, reduced-motion pass, JS-disabled pass (content readable, quickstart tabs stacked).

### 5.10 Deployment

Static Vercel project from this repo. `site` in `astro.config.mjs` reads `SITE_URL` with a placeholder default; the real domain is asked for at deploy time and does not block anything before. Creating the GitHub repo, pushing and deploying are outward-facing and happen only on the owner's go-ahead.

## 6. Build order (input to the plan)

1. Scaffold, tokens, fonts, base layouts, nav and footer, `vercel.json`. Deployable empty shell.
2. Sync script, link rewriter (tests first), content collections, docs layout, prose styling, Pagefind. Docs section complete and link-checked.
3. Landing page: hero, console, reveal, diagram, comparison, quickstart, CTA.
4. Marketing and community pages, benchmarks, evidence, learn, blog, changelog, resources, brand, roadmap, about.
5. SEO, `llms.txt`, RSS, accessibility and performance pass, Lighthouse report.
6. Deploy (owner-gated).

## 7. Left to the builder

Final copy polish within the honesty rule; exact class names and component splits; icon choices; the console illustration's precise layout; chart styling (the `dataviz` guidance applies, monochrome plus amber); how the Pagefind modal looks; which three lessons become the first blog posts beyond the two suggested; whether the roadmap page needs one page or a section of `/contribute`.

## 8. Needs the owner (defaults stated; none blocks the start)

1. **Hero clip.** Default: ship with the glow only and an empty video slot. Options when ready: the clip the Sightline page offers for download with its prompt (its licence is not stated, so confirm before using), or generate one from the prompt's video brief. `ffmpeg` is installed to re-encode it small.
2. **Domain.** Default: a placeholder; asked at deploy time.
3. **About page.** Default: public facts plus an empty marked slot. Tell me if you want the portfolio linked.
4. **Docs flow.** Default: hybrid (C). Say if you would rather rewrite natively.
5. **Dark only** for v1. Light theme is a later job.

## 9. Open risks

- Source docs drift or rename files: the sync fails loudly on any unmapped or unresolvable link, so it is caught at sync time, not by a reader.
- Wide tables and long command lines on mobile: handled in `prose.css`, verified at 360px.
- A `develop` checkout syncing unreleased docs: the script warns when not on a release tag.
- Contrast of the reference's dim text: replaced with an AA-safe grey for readable text.
- The one-CPU gap is a real weakness of the product; showing it is deliberate.
