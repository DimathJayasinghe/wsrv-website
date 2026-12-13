# 0003. Every figure comes from one data file

Status: Accepted. Date: 2026-12-13. Spec: section 5.6.

## Context
The same numbers appear in many places (landing, console, comparison, benchmarks, evidence, social copy). The wsrv sources already disagree in prose: README says wsrv is behind on one CPU by "11 to 21 percent", BENCHMARKS and EVIDENCE say "about 10 to 25 percent".

## Decision
- `src/data/facts.ts` holds the raw benchmark numbers, the evidence figures and the release, each with a `source` (file and section) and an `asOf` date. Pages compute ratios and percentages from the raw numbers at build time.
- Prose never retypes a figure that `facts.ts` holds. Counts of lessons, ADRs, docs and commits are derived at sync time into `src/data/sync-meta.json`.
- When sources disagree, `docs/BENCHMARKS.md` in the wsrv repo wins (EVIDENCE.md itself says the linked sources win), and the displayed figure is computed from its tables.
- A new figure goes into `facts.ts` first, with a test, then into a page.

## Consequences
- A benchmark rerun means editing one file.
- Every chart and stat can show its source and date, and does.
