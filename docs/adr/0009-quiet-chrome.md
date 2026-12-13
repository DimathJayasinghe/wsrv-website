# 0009. Quiet chrome: no glass, one serif accent, motion only where it means something

Status: Accepted. Date: 2026-12-13. Spec: sections 5.2, 5.3 (deviation, see ledger).

## Context
An independent slop audit of the landing page (checklist: the unslop skill, the anti-slop UX rules) found the tells that make a vibe-coded site look like every other one: frosted glass on buttons, the tag and the console; a "New" pill badge above the headline; a serif italic accent word in every section heading; a small label above every heading; a pulsing dot on things that are not live; a hover scale on the main button; uppercase tracked labels in the docs sidebar; a "Read more" link inside every feature card; a radial colour wash on the contribute card; generic heading copy ("Small to run. Serious underneath.").

## Decision
- Surfaces are solid steps with a hairline (`.quiet`), never `backdrop-filter`. The sticky nav is an opaque bar.
- Only the hero headline and the thesis sentence carry the serif italic accent. Section headings are plain.
- No eyebrow above landing section headings. Docs and page layouts keep theirs (they carry the section name).
- Amber stays "live or current" (ADR 0008) but holds still: no pulse.
- Buttons do not scale on hover. Pressed state keeps a 2% scale down. Pills are for the two hero buttons and the nav action; tabs, copy buttons and cards use the control radii.
- Labels are sentence case. No micro-caps with tracking.
- The one rich moment on the landing page is the hero glare, drawn as a cloud of soft lights that parts around the pointer. Everything else stays quiet.

## Consequences
- The Sightline "liquid glass" recipe is no longer used. The look is calmer and cheaper (no blur, fewer layers).
- Headings carry less rhythm; the copy has to do the work, so heading text must be concrete.
- A new component that wants glass, a glow, a pulse or a second accent needs a new ADR.
