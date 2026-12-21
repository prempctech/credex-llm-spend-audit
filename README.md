# credex-llm-spend-audit

Credex Web Development Intern assignment: LLM spend audit tool for startups.

Enter monthly LLM usage (model, input/output tokens, cached share, batch share, seats) and see current cost, optimised cost, and per-rule savings: prompt caching, batch API, cheaper-model candidates, unused seats.

## Run
Open `index.html` in a browser (static, no build step).

## Test
```bash
node --test
```
7 tests covering cost calc, cache/batch math, audit savings breakdown, and edge cases.

## Files
- `pricing.js` — model pricing dataset (USD/1M tokens, source + date per entry)
- `audit.js` — savings rules engine
- `audit.test.js` — tests
- `index.html` — dashboard UI
- `DEVLOG.md` — daily build log (19–24 Dec 2026)
