# 0008. Amber is the "live" signal and nothing else

Status: Accepted. Date: 2026-12-13. Spec: section 5.2.

## Context
The Sightline reference is strictly monochrome with a serif italic accent. The wsrv brand has one accent: signal amber `#FFB020`, the lit window of the logo ("a connection is open"). The brand guide forbids lighting the window in any other colour.

## Decision
Keep the monochrome ground. Use amber only to mean "live or current": the pulsing status dot, the open-connection marker in the console, the current item in the docs sidebar, the focus ring accent on links in prose. Never as a button fill, a gradient, a heading colour or decoration. The serif italic word remains the one typographic accent per section.

## Consequences
- The page stays calm; amber draws the eye to the one thing that is live or current.
- Charts are monochrome; the highlighted series is white, not amber.
