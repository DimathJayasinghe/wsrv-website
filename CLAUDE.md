# CLAUDE.md: rules for AI agents and developers in this repo

Project: the **wsrv website** (Astro, static, Vercel). It presents wsrv (a WebSocket server for PHP, C++ core; source repo at `../socket`, public at github.com/DimathJayasinghe/wsrv).

## Read first, in this order
1. `README.md`
2. `docs/superpowers/specs/2026-12-13-wsrv-site-design.md` (the design; it wins over the plan)
3. `docs/adr/` (why things are the way they are)
4. `docs/DESIGN_SYSTEM.md` before touching CSS or components; `docs/CONTENT_GUIDE.md` before writing copy
5. `docs/superpowers/ledger.md` for what is done and which rulings were made

## Hard rules
- **Stack:** Astro `^6` static, plain CSS custom properties, vanilla JS. No React/Vue/Svelte, no Tailwind, no UI kit. A new dependency needs a written reason (ADR).
- **Generated content is read-only.** `src/content/**` and `src/data/sync-meta.json` come from `npm run sync`. Fix the source in the wsrv repo and re-sync. `sync` is never part of `build`.
- **Numbers live in `src/data/facts.ts`** with `source` and `asOf`, and ratios are computed there. Never type a benchmark or evidence figure into a page. New figure: add to `facts.ts` with a test first.
- **No invented content** (ADR 0005): no testimonials, users, logos, quotes, posts, dates or roadmap promises. Show where wsrv loses. Label illustrations as illustrations.
- **Brand:** use the white logos on dark; never the ink logo on dark; never recolour, shadow, gradient or retype the logo. Amber `#FFB020` means "live/current" only (ADR 0008).
- **Dark only** (ADR 0006); colours come from tokens, never hard-coded hex in components.
- **Motion** respects `prefers-reduced-motion` everywhere. `backdrop-filter` is dropped under 900px. No horizontal scroll at 360px.
- **Readable text** never uses `--dim #595959` (fails contrast); use `--muted #A6A6A6` or `--faint #8A8A8A`.
- **Hero video** is gated by `shouldLoadVideo` and never required for the page to look finished (ADR 0004).
- **No email address** anywhere on the site. No portfolio link unless the owner asks.
- **No git actions** (init, commit, push) and **no deploy** unless the owner asks.

## Working agreement
- Test first for logic (`facts`, link rewriter, sync helpers, changelog parser, scroll math, link checker). Use `node --test`.
- Presentation is verified in a real browser: screenshots at 1440 and 360 wide, keyboard-only pass, reduced-motion pass, JS-disabled pass.
- Keep files small and single-purpose. Layouts in `src/layouts`, one component per file in `src/components`, styles in `src/styles`.
- Record any deviation from the spec or plan as a `Ruling:` line in `docs/superpowers/ledger.md`. Record real decisions as an ADR.

## Definition of done
`npm run check` passes (type check, tests, build, link check). Landing HTML+CSS+JS at most 60 KB gzip (fonts and video excluded). Mobile Lighthouse on `/` and one long docs page: Performance at least 95, Accessibility, Best Practices, SEO 100. Results written in `docs/PERFORMANCE.md`. Copy passes `docs/CONTENT_GUIDE.md`.

## Don't
- Don't weaken a check (link checker, contrast, budget) to make a page pass; fix the page.
- Don't edit synced docs to "improve" them here.
- Don't expand scope; note follow-ups in the ledger.
