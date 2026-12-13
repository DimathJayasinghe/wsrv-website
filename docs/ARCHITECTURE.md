# Architecture of the website

## Site map

| Route | Kind | Built from |
|---|---|---|
| `/` | landing | hand-written components, `facts.ts` |
| `/docs`, `/docs/<slug>` | docs | synced: `src/content/docs` |
| `/docs/adr`, `/docs/adr/<nnnn>` | docs (decisions of wsrv) | synced: `src/content/adr` |
| `/why`, `/about`, `/roadmap`, `/resources`, `/brand` | pages | hand-written, `facts.ts`, `roadmap.ts`, `people.ts` |
| `/benchmarks`, `/evidence` | pages | designed header from `facts.ts` plus synced body (`src/content/pages`) |
| `/contribute`, `/community`, `/community/<slug>` | pages | hand-written plus synced CONTRIBUTING, SECURITY, GOVERNANCE, CODE_OF_CONDUCT |
| `/learn`, `/learn/<slug>` | lessons | synced: `src/content/lessons` (58 today) |
| `/blog`, `/blog/<slug>`, `/rss.xml` | blog | release sections of CHANGELOG plus a few curated lessons |
| `/changelog` | page | CHANGELOG parsed by `src/data/changelog.ts` |
| `/llms.txt`, `/llms-full.txt`, `/robots.txt`, `/sitemap-index.xml` | machine-readable | generated at build |
| `/404` | page | hand-written |

## Data flow

```
wsrv repo (../socket, at a release tag)
   │  npm run sync   (scripts/sync-docs.mjs + rewrite-links.mjs)   <- manual, committed
   ▼
src/content/{docs,adr,lessons,pages}/*.md      src/data/sync-meta.json (commit, tag, counts, dates)
   │                                                │
   │   src/data/docs-nav.ts (order and groups)      │   src/data/facts.ts (every number, with source)
   ▼                                                ▼
Astro pages and layouts ───────────────► dist/ (static HTML, CSS, small JS)
                                                │  pagefind --site dist
                                                ▼
                                         dist/pagefind (search index, loaded on demand)
```

`sync` writes content; `build` only reads it. Vercel runs `npm run build` and never needs the wsrv repo.

## Layers

- `src/layouts/`: `Base` (head, SEO, skip link), `Docs` (sidebar, content, TOC, prev/next), `Page` (marketing and community pages).
- `src/components/`: one component per file. `landing/` holds the hero, console, thesis, flow diagram, comparison, quickstart, features, open-source call to action.
- `src/styles/`: `tokens.css` (the only place a colour or size scale is defined), `base.css`, `utilities.css` (liquid glass, `.serif`, `.in`), `landing.css`, `docs.css`, `prose.css`.
- `src/scripts/`: `landing.ts` (scroll, reveal, scaling, tabs, video gate) with pure helpers in `landing-math.ts`; `docs.ts` (drawer, scroll-spy, copy buttons, lazy search).
- `src/data/`: `site.ts` (name, urls, primary nav), `facts.ts`, `docs-nav.ts`, `changelog.ts`, `blog-posts.ts`, `roadmap.ts`, `people.ts`, `sync-meta.json`.
- `scripts/`: Node scripts with tests: `sync-docs`, `rewrite-links`, `check-links`, `rehype-wrap-tables`.

## Rules that keep it small
- Landing JavaScript is one deferred script of about 3 KB; docs JavaScript is separate and loads only on docs pages. No framework hydration.
- Pagefind loads on first search open.
- Fonts: three woff2 files preloaded or lazily loaded as described in `DESIGN_SYSTEM.md`.
- Cross-document view transitions use CSS only.
