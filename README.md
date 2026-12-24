# credex-llm-spend-audit

Credex Web Development Intern assignment: LLM spend audit tool for startups.

**Live: https://credex-llm-spend-audit.vercel.app** (dashboard + API)

Enter monthly LLM usage (model, input/output tokens, cached share, batch share, seats) and see current cost, optimised cost, and per-rule savings: prompt caching, batch API, cheaper-model candidates, unused seats.

## Run
```bash
npm start          # node server.js — dashboard + API on http://localhost:3000
```
Or open `index.html` directly in a browser: the dashboard falls back to
computing locally with the same engine when no API server is reachable.

## API
| Route | What |
|---|---|
| `GET /api/health` | liveness + model count |
| `GET /api/models` | pricing dataset (source + check date per entry) |
| `POST /api/audit` | run an audit; saved server-side, returns `201` with the record |
| `GET /api/audits?limit=20` | saved audits, newest first |
| `DELETE /api/audits/:id` | delete one saved audit |

Example:
```bash
curl -X POST localhost:3000/api/audit -H 'content-type: application/json' -d '{
  "modelId": "claude-sonnet-5.5", "inputTokens": 20000000, "outputTokens": 5000000,
  "cachedShare": 0.5, "batchShare": 0.2,
  "seats": 10, "unusedSeats": 2, "seatCostPerMonth": 20
}'
```

Saved audits live in `data/audits.json` (override with `AUDIT_DATA_FILE`,
git-ignored). Reading/deleting them requires `Authorization: Bearer
<AUDIT_API_TOKEN>` when that env var is set — set it before any public
deployment (set on the live deployment; unauthenticated `GET /api/audits`
returns 401); with no token (local dev) those routes are open. On Vercel
saved audits go to ephemeral per-instance `/tmp` storage — best-effort
for the demo, not durable; locally `data/audits.json` persists. The audit
endpoint itself is public, with input validation and a 64 KB body cap.

## Test
```bash
node --test
```
18 tests: cost/cache/batch math, audit savings breakdown, API
health/models/audit/list/delete, auth, validation, and static serving.

## Files
- `pricing.js` — model pricing dataset (USD/1M tokens, source + date per entry)
- `audit.js` — savings rules engine
- `server.js` — zero-dependency Node backend (static dashboard + JSON API)
- `audit.test.js`, `server.test.js` — tests
- `index.html` — dashboard UI (API first, local-engine fallback)
- `api/` — Vercel serverless entries delegating to the same handler
- `GTM.md` — go-to-market hypotheses (pre-conversation, labelled as such)
- `DEVLOG.md` — daily build log (19–24 Dec 2026)
