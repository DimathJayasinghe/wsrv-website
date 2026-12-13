# 0002. Hand-written front door, reference docs synced from the wsrv repo

Status: Accepted. Date: 2026-12-13. Spec: section 4 and 5.5.

## Context
The wsrv repo already holds 24 docs, 43 ADRs and 58 lessons, and its own rule is "docs are the contract". A second, rewritten copy on the website would drift. But the repo's docs read like repo docs, not like a product's first pages.

## Decision
Hybrid:
- **Hand-written**: landing, `/why`, `/contribute`, `/community`, `/roadmap`, `/about`, `/resources`, `/brand`, the docs home and quickstart framing.
- **Synced** by `npm run sync` from `WSRV_REPO` (default `../socket`): reference, operations, concepts, ADRs, lessons, benchmarks, evidence, changelog, contributing, security, governance, conduct.
- The sync output (`src/content/**`, `src/data/sync-meta.json`) is **committed**. `sync` is never part of `build`; Vercel has no `../socket`.
- The sync rewrites links: synced targets become site routes, other repo files become `https://github.com/DimathJayasinghe/wsrv/blob/main/...` (or `tree/main`), anchors are kept. A link it cannot resolve **fails the sync**.
- `check-links` runs over the built site and fails on any dead internal link or anchor.

## Consequences
- Never edit `src/content/**`; fix the source in the wsrv repo and re-sync. Every generated file carries a banner saying so.
- Sync from a release tag. The script warns if the checkout is not on one (a `develop` checkout can contain unreleased docs).
- Renaming a doc in the wsrv repo breaks the sync loudly, which is the point.
