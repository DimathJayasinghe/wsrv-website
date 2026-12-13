# Decision records (website)

Why the wsrv website is built the way it is. One file per decision, numbered, never deleted: a decision that changes gets a new record that supersedes the old one, and the old one's status line says so.
These are decisions about **this website**. Decisions about wsrv itself live in the wsrv repo (`docs/adr/`, synced and shown on the site under `/docs/adr`).

Format: Status, Date, Context, Decision, Consequences, Spec link. Keep each under a page.

| # | Decision | Status |
|---|---|---|
| [0001](0001-stack.md) | Astro (static), no UI framework, a short list of dependencies | Accepted |
| [0002](0002-docs-hybrid-sync.md) | Hand-written front door, reference docs synced from the wsrv repo | Accepted |
| [0003](0003-single-source-facts.md) | Every figure comes from one data file | Accepted |
| [0004](0004-hero-video-gating.md) | The hero looks finished without video; video is gated | Accepted |
| [0005](0005-no-invented-content.md) | No invented testimonials, users, posts or dates | Accepted |
| [0006](0006-dark-only-v1.md) | Dark theme only in v1 | Accepted |
| [0007](0007-custom-layouts-not-starlight.md) | Custom layouts, not Starlight | Accepted |
| [0008](0008-amber-as-live-signal.md) | Amber is the "live" signal and nothing else | Accepted |
| [0009](0009-quiet-chrome.md) | Quiet chrome: no glass, one serif accent, motion only where it means something | Accepted |

Add a record when you: add a dependency, change how content flows in, change a rule in `CLAUDE.md`, or choose between two real options. Copy the shape of the nearest record.
