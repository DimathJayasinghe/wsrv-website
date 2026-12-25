# Deployment (Vercel)

Status (2026-12-13): deployed. The repository is github.com/DimathJayasinghe/wsrv-website (public, branch `main`) and the production site is https://wsrv-website.vercel.app, created by importing the repository in the Vercel dashboard (team Dimath Jayasinghe's projects, Hobby, Astro preset). Every push to `main` deploys. No custom domain yet. Checked live after the first deploy: latest build served, `robots.txt`, `sitemap-index.xml`, canonical links and `/agent-prompt.txt` use the real origin (none carries `wsrv.example`), `/pagefind/pagefind.js` serves, `.html` and trailing-slash URLs redirect (308), unknown paths 404, security headers present.

## What gets deployed

A static site: `dist/` from `npm run build` (Astro, then Pagefind indexing, then a prune of Pagefind's unused UI files). No server, no functions, no environment secrets. `vercel.json` already sets clean URLs, no trailing slash, security headers and long cache headers for `/fonts/*` and `/_astro/*` (the second is currently unused because all CSS is inlined; it is harmless).

## Vercel project settings

| Setting | Value |
|---|---|
| Framework preset | Astro |
| Install command | `npm install` |
| Build command | `npm run build` (never `npm run sync`; the content is committed, see below). Pinned in `vercel.json`, so the Pagefind search index is always built |
| Output directory | `dist` |
| Node.js version | 22.x (`engines.node` is `>=22`) |
| Environment variable | `SITE_URL` = the final origin, for example `https://wsrv.example.com`, with no trailing slash. Optional on Vercel: without it the build uses `VERCEL_PROJECT_PRODUCTION_URL`. Set it when a custom domain is attached |

`SITE_URL` feeds canonical links, the sitemap, `robots.txt`, `llms.txt`, the RSS feed and the JSON-LD. Without it the build uses the placeholder `https://wsrv.example`, which must never reach production. Set it for the Production environment, and for Preview if you want preview canonicals to match (previews should normally stay un-indexed; Vercel adds `X-Robots-Tag: noindex` to preview deployments by default).

## The release workflow

The documentation is copied from the wsrv repository into `src/content/**` by a script, and the result is committed. A deploy never reads the wsrv repository.

1. Change the docs in the wsrv repo (`../socket`), never in this repo. Synced files say so in their first line.
2. In this repo: `npm run sync`. It stops with a message if a link in a doc cannot be resolved or a document has no title. It warns when the wsrv checkout is not on a release tag.
3. Read the diff of `src/content/**` and `src/data/sync-meta.json` (the commit it records is shown in each page's footer).
4. `npm run check`: type check, tests, build, link check. It must pass. `src/data/sources.test.ts` fails when the version, an evidence figure, a benchmark figure or a roadmap quote no longer matches the synced docs (quotes from the wsrv README are not checked: that file is not synced). It cannot judge prose: after a release, also read the changelog against `/why`, `/contribute`, `/resources`, the landing features and `src/data/agent-prompt.ts`.
5. Commit and push. Vercel builds the push; a pull request gets a preview URL.

When a number on the benchmarks or evidence pages changes, it changes in `src/data/facts.ts` first (with its `source` and `asOf` and a test), never in a page.

## Attaching a domain

The owner decides the name. A subdomain of an existing domain (for example `wsrv.<owner's domain>`) is the lowest-risk choice: in the Vercel project, Settings, Domains, add the name, then create the DNS record Vercel shows (a CNAME to `cname.vercel-dns.com` for a subdomain, or an A record for an apex domain). Set `SITE_URL` to the same origin and redeploy so canonicals and the sitemap match. Add the `www` or apex redirect only if both names are in use.

## Rollback

Vercel keeps every production deployment. Project, Deployments, choose the last good one, Promote to Production (or `vercel rollback`). A rollback does not change the repository, so also revert the commit that caused it.

## After the first production deploy

- Open `/sitemap-index.xml`, `/robots.txt`, `/llms.txt` and `/rss.xml` on the real domain and confirm they use the real origin, not `wsrv.example`.
- Run Lighthouse mobile on `/` and `/docs/operations` and record the Performance score in `docs/PERFORMANCE.md` (that number is still open).
- Submit the sitemap to the search consoles the owner uses.

## Owner decisions still needed before any of this runs

1. ~~The GitHub repository for this site~~ Done: `DimathJayasinghe/wsrv-website`, public.
2. The domain or subdomain.
3. Permission to deploy to Vercel (a Vercel account and team to deploy under).
4. Whether to ship the hero video, and the clip (the slot is empty; the site looks finished without it).
5. The personal paragraph for `/about` (the page has an empty slot in development and a comment in production), and whether to link a portfolio (none is linked).
6. Whether to turn on GitHub Discussions, so `/community` can point to it (it points to Issues today).
