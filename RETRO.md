# Retro

What went well:
- Rules engine first, no LLM dependency: every saving number is
  reproducible from the pricing dataset and covered by tests.
- Same handler locally and on Vercel, so the deployed app behaves
  exactly like the tested code.
- Honest status notes in DEVLOG from day 1 (missed day, 0/3
  conversations) instead of polishing the story at the end.

What went badly:
- 20 Dec commit missed (repo processing blocked), which compressed
  the schedule and left no slack for the demo video.
- Customer conversations never started early enough: 0/3 at
  submission. Outreach should have begun on day 1, in parallel
  with building, not after the product worked.
- Pricing came from secondary aggregators, not official provider
  pages; each entry is labelled with source + date, but official
  re-verification is still owed (see PRICING_SOURCES.md).
- No CI set up; tests were run locally before every push.

Next time: conversations and distribution first, CI on day 1,
official pricing sources, and a buffer day before the deadline.
