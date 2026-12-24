import { test } from "node:test";
import assert from "node:assert/strict";
import { monthlyCost, audit, auditToCsv } from "./audit.js";
import { getModel } from "./pricing.js";

test("cost calc: 1M in + 1M out on gpt-5.6-sol = $35", () => {
  const m = getModel("gpt-5.6-sol");
  assert.equal(monthlyCost(m, { inputTokens: 1e6, outputTokens: 1e6 }), 35);
});

test("cache math: 100% cached input uses cached rate", () => {
  const m = getModel("gpt-5.6-sol");
  assert.equal(monthlyCost(m, { inputTokens: 1e6, outputTokens: 0, cachedShare: 1 }), 0.5);
});

test("batch math: 100% batch = 50% off", () => {
  const m = getModel("claude-opus-5.5");
  assert.equal(monthlyCost(m, { inputTokens: 1e6, outputTokens: 1e6, batchShare: 1 }), 12);
});

test("audit finds savings and per-rule breakdown", () => {
  const r = audit({
    modelId: "gpt-5.6-sol",
    inputTokens: 50e6, outputTokens: 10e6,
    cachedShare: 0.6, batchShare: 0.3,
    seats: 20, unusedSeats: 5, seatCostPerMonth: 25,
  });
  assert.ok(r.currentMonthly > r.optimizedMonthly);
  assert.ok(r.monthlySavings > 0 && r.savingsPct > 0);
  assert.ok(r.recommendations.length >= 3);
  const sum = r.recommendations.reduce((a, x) => a + x.monthlySavings, 0);
  assert.ok(Math.abs(sum - r.monthlySavings) < 0.05, `breakdown ${sum} vs total ${r.monthlySavings}`);
});

test("zero inputs = zero cost, no crash", () => {
  const r = audit({ modelId: "gemini-2.5-flash-lite", inputTokens: 0, outputTokens: 0 });
  assert.equal(r.currentMonthly, 0);
  assert.equal(r.savingsPct, 0);
});

test("unknown model throws", () => {
  assert.throws(() => audit({ modelId: "nope" }), /Unknown model/);
});

test("shares are clamped to 0..1", () => {
  const m = getModel("gpt-5.6-luna");
  const a = monthlyCost(m, { inputTokens: 1e6, cachedShare: 5, batchShare: -2 });
  const b = monthlyCost(m, { inputTokens: 1e6, cachedShare: 1, batchShare: 0 });
  assert.equal(a, b);
});

test("csv export carries summary + recommendation rows", () => {
  const r = audit({
    modelId: "gpt-5.6-sol",
    inputTokens: 50e6, outputTokens: 10e6,
    cachedShare: 0.6, batchShare: 0.3,
    seats: 20, unusedSeats: 5, seatCostPerMonth: 25,
  });
  const csv = auditToCsv(r);
  const lines = csv.trim().split("\n");
  assert.equal(lines[0], "section,item,monthly_usd,source,checked");
  assert.equal(lines.length, 6 + r.recommendations.length);
  assert.ok(csv.includes(`summary,monthly savings,${r.monthlySavings},,`));
  assert.ok(csv.includes("recommendation,"));
});

test("csv export quotes fields containing commas", () => {
  const csv = auditToCsv({
    model: "x", currentMonthly: 1, optimizedMonthly: 1,
    monthlySavings: 0, savingsPct: 0, annualSavings: 0,
    recommendations: [{ title: 'a, "b"', monthlySavings: 1, source: "s", checked: null }],
  });
  assert.ok(csv.includes('"a, ""b"""'));
});
