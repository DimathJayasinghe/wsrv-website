# 0004. The hero looks finished without video; video is gated

Status: Accepted. Date: 2026-12-13. Spec: section 4 and 5.3.

## Context
The Sightline reference gets much of its look from a full-bleed clip of chrome and glass ribbons. That clip is 5.2 MB in the demo. The owner wants the site light on devices, and the Sightline prompt itself says the page must look finished if the video fails.

## Decision
- The animated `.fallback` glow always renders and is the baseline.
- A `<video muted loop playsinline preload="none">` is inserted by script after `window.load`, only if all hold: viewport wider than 900px, `prefers-reduced-motion` is not set, `navigator.connection.saveData` is not true, and the effective connection type is not `2g` or `3g`. The rule lives in `shouldLoadVideo` (`src/scripts/landing-math.ts`) and is unit tested.
- Target size: a WebM of at most 1.5 MB, plus an MP4 fallback, re-encoded with `ffmpeg`.
- **No clip exists yet.** The slot stays empty; the page does not depend on it. Choosing the clip is the owner's decision: the clip the Sightline page offers for download (licence not stated; confirm first) or one generated from the prompt's video brief.

## Consequences
- Phones, reduced-motion users and data savers never download video.
- Adding the clip later is a config change (`site.heroVideo`) and two files in `public/video/`, no layout change.
