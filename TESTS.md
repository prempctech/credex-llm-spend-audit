# Tests

Run: `node --test` (Node >= 20, zero dependencies).

18 tests, all passing at submission (24 Dec 2026):

`audit.test.js` (9):
- cost math (input/output, cached rate, batch discount)
- audit savings breakdown sums to total savings
- zero inputs, unknown model, share clamping
- CSV export rows and field quoting

`server.test.js` (9):
- health + model count, models dataset with sources
- POST /api/audit runs, saves, returns the record
- saved audits need the bearer token, list newest first
- invalid input and malformed JSON rejected with 400
- delete removes a saved audit; unknown id is 404
- static dashboard served; unknown routes 404
- every `api/` Vercel entry exports the shared handler

No CI is set up (stated honestly in the submission form); tests are
run locally before each push.
