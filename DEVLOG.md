# Dev Log

## Day 1 - 19 Dec 2026
- Read the Credex assignment brief in full. Deadline: 24 Dec 2026.
- Created this public repository to build in the open.
- Product idea: an LLM spend audit tool for startups - enter monthly AI tool/provider spend, see waste, cheaper equivalent plans/models, and estimated savings.
- Planned stack: React + Node.js/Express + MongoDB, pricing dataset for major LLM providers, rules-based savings engine first, then LLM-generated recommendations.
- Next: pricing research with sources and dates, landing page, audit form, savings calculation, deployment.

## Plan
- Day 2 (20 Dec): pricing data + audit engine + tests
- Day 3 (21 Dec): frontend dashboard + charts
- Day 4 (22 Dec): backend API + database + auth
- Day 5 (23 Dec): deploy, docs, customer conversations, GTM notes
- Day 6 (24 Dec): demo video, final README, submit

## Day 3 - 21 Dec 2026
- Honest note: Day 2 (20 Dec) commit missed — repo processing was blocked by a security check, so no commit landed that day. Pricing/audit work was built outside the repo and landed today after approval. No backdating.
- pricing.js: 10 models across 3 providers, USD per 1M tokens, source + check date per entry.
- audit.js: rules engine — prompt caching, batch API, cheaper-model candidate, unused seats, with per-rule savings breakdown.
- audit.test.js: 7 tests, all passing (node --test: 7 pass, 0 fail).
- index.html: dashboard with audit form, current vs optimised cards, bar chart, priced recommendations.
- Next: backend/API or deploy, customer conversations (0/3 so far), demo video before 24 Dec deadline.
