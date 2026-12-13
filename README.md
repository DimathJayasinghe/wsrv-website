# wsrv website

Marketing and documentation website for [wsrv](https://github.com/DimathJayasinghe/wsrv): a WebSocket server for PHP with a C++ core. Independent project (not part of any portfolio). Astro, static, hosted on Vercel.

## Run it

```sh
nvm use            # Node 22 (see .nvmrc)
npm install
npm run dev        # http://localhost:4321   (search works only after a build)
npm run build      # astro build, then the Pagefind index
npm run preview    # serve dist/ locally, search included
npm run check      # type check, tests, build, link check
```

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
| `docs/adr/` | Why the site is built this way (8 records). |
| `docs/DESIGN_SYSTEM.md` | Tokens, type, spacing, motion, glass, components. |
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
