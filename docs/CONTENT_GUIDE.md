# Content guide

## Voice
Plain, specific, calm. Say what wsrv does and what it costs. Prefer a number with its source to an adjective. Short sentences. Active voice. One idea per paragraph. Write for a PHP or Laravel developer deciding in a minute whether to try it.

Do: "wsrv holds your WebSocket connections in a C++ daemon, so your PHP stays plain PHP."
Don't: "blazing-fast, enterprise-grade, next-generation realtime infrastructure".

## The honesty rule (ADR 0005)
1. Every claim about speed, safety or testing traces to `EVIDENCE.md`, `BENCHMARKS.md` or `RELEASE.md` of the wsrv repo, through `src/data/facts.ts`.
2. Show the caveat next to the claim: one laptop, Docker Desktop, small messages, no TLS; no external security audit; Linux server only; one daemon, no built-in multi-node backplane.
3. Show where wsrv loses. On one CPU it does about 11 to 25 percent fewer echo messages per second than Workerman and Swoole. That figure is computed from `facts.ts`.
4. No testimonials, user counts, customer logos, invented quotes, invented blog posts, invented dates or roadmap promises.
5. Label illustrations. The landing console says "Illustration".
6. Words we avoid: "audited" (there has been no external audit), "production-proven", "battle-tested", "fastest", "enterprise".

## Add a page
1. Create `src/pages/<name>.astro` using `Page` (marketing) or the docs layout (reference).
2. Give it a unique `title` (under 60 characters) and `description` (under 160).
3. Add it to `primaryNav` in `src/data/site.ts` or the footer if people should find it.
4. Run `npm run check` (the link checker covers the new links).

## Add or change a synced doc
Edit it in the wsrv repo. Then, in this repo: check out the release tag in `../socket`, `npm run sync`, `npm run check`. To add a new synced file, add it to `MAP` in `scripts/sync-docs.mjs` and to `src/data/docs-nav.ts`.

## Add a figure
Put the raw number in `src/data/facts.ts` with `source` (file and section) and `asOf`. Add a test. Then use it in a page. Do not type it into markup.

## Add a docs nav item
Edit `src/data/docs-nav.ts` only. Groups: Start, Operate, Reference, Concepts, Internals.

## Links
Internal links are absolute routes (`/docs/laravel`). Links to repo files use `https://github.com/DimathJayasinghe/wsrv/blob/main/<path>`. External links that leave the site carry `rel="noopener"`; no tracking parameters.

## Things that never appear
An email address, a phone number, a personal photo (until the owner supplies one), a claim without a source.
