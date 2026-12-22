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

## Day 4 - 22 Dec 2026
- server.js: zero-dependency Node backend (node:http, no Express/Mongo to provision) serving the dashboard plus a JSON API — `GET /api/health`, `GET /api/models`, `POST /api/audit` (validated, 64 KB body cap, saved server-side), `GET /api/audits`, `DELETE /api/audits/:id`.
- Storage: JSON file store (`data/audits.json`, git-ignored) with atomic tmp+rename writes and serialized write queue; corrupt/missing store starts empty instead of crashing.
- Auth: audit endpoint stays public (it is the product); reading/deleting saved audits requires `Authorization: Bearer $AUDIT_API_TOKEN` when that env var is set. No token = open, local dev only — documented in README, token must be set before public deploy.
- index.html: dashboard now calls `POST /api/audit` first and shows the saved audit id; falls back to the in-browser engine when no server is reachable (static file open still works).
- Tests: 15/15 passing (7 engine + 8 API: health, models, audit save/list, auth 401, validation 400s, malformed JSON, delete/404, static + traversal 404). Live smoke check: health ok, sample audit $290 → $162.79/mo saved and listed.
- Honest status: commit days 3/5 so far (19, 21, 22 Dec — 20 Dec missed, so 23 + 24 Dec commits are both required to reach 5). Customer conversations still 0/3. Deploy + demo video still pending before the 24 Dec deadline.
- Next (23 Dec): deploy with live URL, GTM/conversation notes; (24 Dec): demo video, final README, submit.
