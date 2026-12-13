# 0006. Dark theme only in v1

Status: Accepted. Date: 2026-12-13. Spec: section 2 (non-goals).

## Context
The reference is a pure-black, dark-only design. A light theme doubles the visual testing surface (every glass effect, chart and code block) for little v1 value.

## Decision
Dark only. `color-scheme: dark`, tokens defined once on `:root`. Components must read colours from tokens, never hard-code them, so a light theme can be added later by overriding tokens. The brand's ink logo is therefore never used (it vanishes on near-black); the white variants are.

## Consequences
- Printing docs gives dark pages; acceptable for v1.
- When a light theme is added, supersede this record.
