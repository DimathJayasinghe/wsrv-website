# 0007. Custom layouts, not Starlight

Status: Accepted. Date: 2026-12-13. Spec: section 4.

## Context
Starlight gives a docs site quickly: sidebar, search, table of contents. But it brings its own design system and theming model. The owner asked for a landing and docs that look like the Sightline reference and nextjs.org/docs, and for separate pages beyond docs (blog, community, learn).

## Decision
Custom Astro layouts (`Base`, `Docs`, `Page`, landing components) and content collections, with Shiki for code (built into Astro) and Pagefind for search. We write the sidebar, on-page table of contents, prev/next and the search modal ourselves; each is small.

## Consequences
- Full control of the look; one design system (`docs/DESIGN_SYSTEM.md`) for the whole site.
- We own the docs chrome and its accessibility (keyboard, drawers, focus). It is on the checklist in `CLAUDE.md`.
