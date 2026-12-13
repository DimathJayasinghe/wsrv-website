# 0001. Astro (static), no UI framework, a short list of dependencies

Status: Accepted. Date: 2026-12-13. Spec: section 3 and 5.1.

## Context
The site is mostly content (docs, blog, lessons) with one motion-heavy landing page. It must be light on devices, host on Vercel with no configuration, and look stunning. The owner chose Astro.

## Decision
- Astro, static output, no adapter. Pages are `.astro` files with plain CSS custom properties and small vanilla scripts. No React, Vue or Svelte, no Tailwind, no component kit.
- **Astro is pinned to `^6`.** Astro 7 (`7.5.x`) refuses to run on the Node version installed on the owner's machine (22.22.1; it needs 22.23.4 or newer). Astro 6 needs 22.12 or newer. Upgrade to 7 after upgrading Node, as its own change, and run `npm run check`.
- Dependencies and why each exists:
  - `astro`: the framework. `@astrojs/check` and `typescript`: type checking of `.astro` and `.ts`.
  - `@astrojs/sitemap`, `@astrojs/rss`: sitemap and feed, both official and tiny.
  - `pagefind`: static search over the built site, loaded only when the user opens search.
  - `rehype-slug`, `rehype-autolink-headings`: heading ids and anchors that match GitHub's slugs, which the synced docs' links rely on.
  - `@fontsource-variable/inter`, `@fontsource-variable/inter-tight`, `@fontsource/instrument-serif`: the woff2 files we self-host (copied to `public/fonts`), so no request goes to Google.
- Tests use Node's built-in `node:test`. No test framework dependency.

## Consequences
- Near-zero client JavaScript by default; the landing needs about 3 KB.
- A new dependency needs a record here (or a new ADR) saying why a few lines of code would not do.
- `engines.node` is `>=22`; `.nvmrc` says 22.
