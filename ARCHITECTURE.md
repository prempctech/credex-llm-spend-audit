# Architecture

Zero-dependency Node.js (>=20), no build step.

- `index.html` — dashboard UI. Calls `POST /api/audit` first; if no API is
  reachable (static file open), falls back to running the same engine in
  the browser. Results can be downloaded as CSV.
- `audit.js` — rules-based savings engine (pure functions, no I/O):
  prompt caching, batch API, cheaper-model candidate, unused seats.
  Also `auditToCsv()` for the export.
- `pricing.js` — 10-model pricing dataset (USD per 1M tokens) with a
  source URL and check date on every entry. See PRICING_SOURCES.md.
- `server.js` — `node:http` backend: static dashboard + JSON API
  (`GET /api/health`, `GET /api/models`, `POST /api/audit`,
  `GET /api/audits`, `DELETE /api/audits/:id`). Input validation,
  64 KB body cap. Reading/deleting saved audits needs
  `Authorization: Bearer $AUDIT_API_TOKEN` when that env var is set
  (it is set on the live deployment; unauthenticated reads return 401).
- `api/*.js` — Vercel serverless entries delegating to the same handler
  as `server.js`, so local and deployed behaviour match.
- Storage: JSON file locally (`data/audits.json`, git-ignored, atomic
  tmp+rename writes). On Vercel, saved audits go to ephemeral
  per-instance `/tmp` — best-effort for the demo, not durable.
  A real database is the post-assignment step.

Live: https://credex-llm-spend-audit.vercel.app
