// Pricing dataset — USD per 1M tokens (input / output).
// Compiled 20 Dec 2026 from secondary aggregators citing provider pages.
// Each entry carries its source + check date. Re-verify against the
// official provider pricing page before treating a figure as final.
export const PRICING_CHECKED = "2026-12-20";

export const MODELS = [
  // OpenAI — source: bearly.ai/guides/openai-api-pricing (checked 19 Dec 2026)
  { id: "gpt-5.6-sol", provider: "OpenAI", tier: "flagship", input: 5, output: 30, cachedInput: 0.5, batchDiscount: 0.5, source: "https://bearly.ai/guides/openai-api-pricing", checked: "2026-12-19" },
  { id: "gpt-5.6-terra", provider: "OpenAI", tier: "mid", input: 2, output: 12, cachedInput: 0.2, batchDiscount: 0.5, source: "https://bearly.ai/guides/openai-api-pricing", checked: "2026-12-19" },
  { id: "gpt-5.6-luna", provider: "OpenAI", tier: "small", input: 0.2, output: 1.2, cachedInput: 0.02, batchDiscount: 0.5, source: "https://bearly.ai/guides/openai-api-pricing", checked: "2026-12-19" },
  { id: "gpt-5.4-mini", provider: "OpenAI", tier: "small", input: 0.75, output: 4.5, cachedInput: null, batchDiscount: 0.5, source: "https://bearly.ai/guides/openai-api-pricing", checked: "2026-12-19" },
  // Anthropic — source: underclassic.com/claude-api-pricing.html (re-checked 19 Dec 2026)
  { id: "claude-opus-5.5", provider: "Anthropic", tier: "flagship", input: 4, output: 20, cachedInput: 0.2, batchDiscount: 0.5, source: "https://underclassic.com/claude-api-pricing.html", checked: "2026-12-19" },
  { id: "claude-sonnet-5.5", provider: "Anthropic", tier: "mid", input: 2, output: 10, cachedInput: 0.1, batchDiscount: 0.5, source: "https://underclassic.com/claude-api-pricing.html", checked: "2026-12-19" },
  { id: "claude-haiku-4.5", provider: "Anthropic", tier: "small", input: 1, output: 5, cachedInput: null, batchDiscount: 0.5, source: "https://underclassic.com/claude-api-pricing.html", checked: "2026-12-19" },
  // Google Gemini (paid tier) — source: bearly.ai/guides/gemini-api-pricing (checked Nov-Dec 2026)
  { id: "gemini-3.1-pro", provider: "Google", tier: "flagship", input: 2, output: 12, cachedInput: 0.2, batchDiscount: 0.5, source: "https://bearly.ai/guides/gemini-api-pricing", checked: "2026-12-19" },
  { id: "gemini-3.5-flash-lite", provider: "Google", tier: "small", input: 0.3, output: 2.5, cachedInput: 0.03, batchDiscount: 0.5, source: "https://bearly.ai/guides/gemini-api-pricing", checked: "2026-12-19" },
  { id: "gemini-2.5-flash-lite", provider: "Google", tier: "small", input: 0.1, output: 0.4, cachedInput: 0.01, batchDiscount: 0.5, source: "https://bearly.ai/guides/gemini-api-pricing", checked: "2026-12-19" },
];

export function getModel(id) {
  return MODELS.find((m) => m.id === id) || null;
}
