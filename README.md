# wsrv website

Marketing and documentation website for [wsrv](https://github.com/DimathJayasinghe/wsrv): a WebSocket server for PHP with a C++ core. Independent project (not part of any portfolio). Live: [wsrv-website.vercel.app](https://wsrv-website.vercel.app). Source: [DimathJayasinghe/wsrv-website](https://github.com/DimathJayasinghe/wsrv-website). Astro, static, hosted on Vercel.

## Run it

```sh
nvm use            # Node 22 (see .nvmrc)
npm install
npm run dev        # http://localhost:4321   (search works only after a build)
npm run build      # astro build, then the Pagefind index
npm run preview    # serve dist/ locally, search included
npm run check      # type check, tests, build, link check
```

## For AI agents

The site gives coding agents one brief for adding wsrv to a project: `/agent-prompt.txt` (plain text), `/docs/ai-agents` (how it works), the `#agents` section on the landing page and the "AI agent" Quickstart tab. The brief is generated from one file, `src/data/agent-prompt.ts`; a test checks that every command in it still appears in the synced docs. `/llms.txt` and `/llms-full.txt` index the whole documentation for agents that read it directly.

## Deploy

Static output, so Vercel needs no server settings: framework Astro, build `npm run build`, output `dist`, Node 22. [Import the repository](https://vercel.com/new/clone?repository-url=https://github.com/DimathJayasinghe/wsrv-website) or see `docs/DEPLOYMENT.md`. The site's origin comes from `SITE_URL`, else Vercel's production URL, else a placeholder (`scripts/site-url.mjs`).

## Update the docs from the wsrv repo

```sh
git -C ../socket checkout v1.1.1     # sync from a release tag, not from develop
npm run sync                         # WSRV_REPO=/path/to/wsrv if it is not ../socket
npm run check
```

`src/content/**` and `src/data/sync-meta.json` are generated and committed. Never edit them by hand: fix the source in the wsrv repo and sync again. A link the sync cannot resolve stops it with the file and line.

## Where things are

| Path | What |
|---|---|
| `docs/superpowers/specs/2026-12-13-wsrv-site-design.md` | The design: goals, decisions, page list. Read first. |
| `docs/superpowers/plans/2026-12-13-wsrv-site-implementation.md` | The build plan, task by task. |
| `docs/superpowers/ledger.md` | What was done and every ruling made while building. |
| `docs/adr/` | Why the site is built this way (9 records). |
| `docs/DESIGN_SYSTEM.md` | Tokens, type, spacing, motion, surfaces, phone rules, components. |
| `docs/UX_AUDIT.md` | The mobile UX and slop audit: what was measured, what changed, what is open. |
| `docs/CONTENT_GUIDE.md` | Voice, the honesty rule, how to add a page, a fact, a nav item. |
| `docs/ARCHITECTURE.md` | Site map, data flow from the wsrv repo to a page. |
| `docs/PERFORMANCE.md` | The budget and the measured results. |
| `docs/DEPLOYMENT.md` | Vercel settings and the release workflow. |
| `src/data/facts.ts` | Every number on the site, with its source. |
| `scripts/` | `sync-docs`, `rewrite-links`, `check-links` (all tested). |

## Rules in one paragraph

Static Astro, plain CSS, vanilla JS, no UI framework. Every number comes from `facts.ts`. No invented testimonials, users, posts or dates. Amber means "live" and nothing else. Dark theme only. Landing under 60 KB gzip without fonts and video. Read `CLAUDE.md` before changing anything.

## Licence

Apache-2.0, like wsrv. The wsrv name and logo follow the brand rules in `docs/DESIGN_SYSTEM.md` and the wsrv repo's `docs/brand/README.md`.
