# 0005. No invented testimonials, users, posts or dates

Status: Accepted. Date: 2026-12-13. Spec: section 2 (anti-goals) and 3.

## Context
The Sightline template has a testimonial, a customer logo-style author row and invented stats. wsrv's own EVIDENCE.md says "no users yet at scale" and "no external audit". A marketing site that claims otherwise would contradict the project, and the project's credibility is its honesty.

## Decision
- No testimonials, user counts, customer logos, quotes, made-up blog posts, made-up dates or roadmap commitments.
- The word-by-word scroll reveal is kept, applied to a true sentence from the wsrv README.
- Claims about speed, safety and testing come from EVIDENCE.md, BENCHMARKS.md and RELEASE.md, with their caveats shown, including where wsrv loses (about 11 to 25 percent fewer echo messages per second on one CPU).
- Illustrations are labelled as illustrations (the landing console) and use only real figures.
- Blog posts are release notes from the changelog and a few real lessons. Roadmap entries quote a source doc in the wsrv repo.
- If wsrv later has real users, quotes need the person's name and written consent, recorded in the PR.

## Consequences
- The site can feel less "salesy" than the template. That is intended.
- `docs/CONTENT_GUIDE.md` is the checklist for any new copy.
