// Rules-based LLM spend audit engine.
// Input: current model, monthly token volumes, how much of the input is
// repeat/cached-eligible, how much workload is async (batch-eligible),
// and seat/subscription spend. Output: current vs optimised monthly cost
// with a per-rule savings breakdown. Every recommendation is a candidate
// to validate on the customer's own evals, not a guaranteed swap.
import { MODELS, getModel } from "./pricing.js";

const clamp01 = (x) => Math.min(1, Math.max(0, Number(x) || 0));
const nonNeg = (x) => Math.max(0, Number(x) || 0);

// Monthly USD cost of a model for the given volumes.
// cachedShare: fraction of input tokens served from prompt cache.
// batchShare: fraction of all tokens run through the batch API.
export function monthlyCost(model, { inputTokens = 0, outputTokens = 0, cachedShare = 0, batchShare = 0 } = {}) {
  const inM = nonNeg(inputTokens) / 1e6;
  const outM = nonNeg(outputTokens) / 1e6;
  const cached = clamp01(cachedShare);
  const batch = clamp01(batchShare);
  const cachedRate = model.cachedInput ?? model.input;
  const inputCost = inM * ((1 - cached) * model.input + cached * cachedRate);
  const outputCost = outM * model.output;
  const batchFactor = 1 - batch * (model.batchDiscount ?? 0);
  return (inputCost + outputCost) * batchFactor;
}

export function audit(input = {}) {
  const model = getModel(input.modelId);
  if (!model) throw new Error(`Unknown model: ${input.modelId}`);
  const volumes = {
    inputTokens: nonNeg(input.inputTokens),
    outputTokens: nonNeg(input.outputTokens),
  };
  const cachedShare = clamp01(input.cachedShare);
  const batchShare = clamp01(input.batchShare);
  const seats = Math.floor(nonNeg(input.seats));
  const unusedSeats = Math.min(seats, Math.floor(nonNeg(input.unusedSeats)));
  const seatCost = nonNeg(input.seatCostPerMonth);

  const currentApi = monthlyCost(model, volumes);
  const currentSeats = seats * seatCost;
  const current = currentApi + currentSeats;

  const recommendations = [];

  // Rule 1: prompt caching on repeat input.
  let afterCache = currentApi;
  if (cachedShare > 0 && model.cachedInput != null && model.cachedInput < model.input) {
    afterCache = monthlyCost(model, { ...volumes, cachedShare });
    recommendations.push({
      rule: "prompt-caching",
      title: `Enable prompt caching (${Math.round(cachedShare * 100)}% of input is repeat context)`,
      monthlySavings: currentApi - afterCache,
      source: model.source, checked: model.checked,
    });
  }

  // Rule 2: batch API for async workload (applied after caching).
  let afterBatch = afterCache;
  if (batchShare > 0 && model.batchDiscount > 0) {
    afterBatch = monthlyCost(model, { ...volumes, cachedShare, batchShare });
    recommendations.push({
      rule: "batch-api",
      title: `Move ${Math.round(batchShare * 100)}% async workload to batch API (${model.batchDiscount * 100}% off)`,
      monthlySavings: afterCache - afterBatch,
      source: model.source, checked: model.checked,
    });
  }

  // Rule 3: cheaper model candidate — cheapest model in the dataset for the
  // same volumes, flagged as validate-first (quality differs by tier).
  let best = null;
  for (const candidate of MODELS) {
    if (candidate.id === model.id) continue;
    const cost = monthlyCost(candidate, { ...volumes, cachedShare, batchShare });
    if (!best || cost < best.cost) best = { candidate, cost };
  }
  let afterSwitch = afterBatch;
  if (best && best.cost < afterBatch) {
    afterSwitch = best.cost;
    recommendations.push({
      rule: "model-switch",
      title: `Evaluate ${best.candidate.id} (${best.candidate.provider}, ${best.candidate.tier} tier) for this workload — validate quality on your evals first`,
      monthlySavings: afterBatch - best.cost,
      source: best.candidate.source, checked: best.candidate.checked,
    });
  }

  // Rule 4: unused seats.
  let seatSavings = 0;
  if (unusedSeats > 0 && seatCost > 0) {
    seatSavings = unusedSeats * seatCost;
    recommendations.push({
      rule: "unused-seats",
      title: `Remove ${unusedSeats} unused seat(s) at $${seatCost}/seat/month`,
      monthlySavings: seatSavings,
      source: "customer-reported seat count", checked: null,
    });
  }

  const optimized = afterSwitch + (currentSeats - seatSavings);
  const savings = Math.max(0, current - optimized);
  return {
    model: model.id,
    currentMonthly: round2(current),
    optimizedMonthly: round2(optimized),
    monthlySavings: round2(savings),
    savingsPct: current > 0 ? round2((savings / current) * 100) : 0,
    annualSavings: round2(savings * 12),
    recommendations: recommendations
      .filter((r) => r.monthlySavings > 0.005)
      .map((r) => ({ ...r, monthlySavings: round2(r.monthlySavings) })),
  };
}

const round2 = (x) => Math.round(x * 100) / 100;

// Flat CSV export of an audit result, so a founder can paste the numbers
// into a spreadsheet or forward them to whoever owns the bill.
export function auditToCsv(result) {
  const esc = (v) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  const rows = [
    ["section", "item", "monthly_usd", "source", "checked"],
    ["summary", `current (${result.model})`, result.currentMonthly, "", ""],
    ["summary", "optimised", result.optimizedMonthly, "", ""],
    ["summary", "monthly savings", result.monthlySavings, "", ""],
    ["summary", "savings pct", result.savingsPct, "", ""],
    ["summary", "annual savings", result.annualSavings, "", ""],
    ...result.recommendations.map((r) => [
      "recommendation", r.title, r.monthlySavings, r.source, r.checked ?? "",
    ]),
  ];
  return rows.map((row) => row.map(esc).join(",")).join("\n") + "\n";
}
