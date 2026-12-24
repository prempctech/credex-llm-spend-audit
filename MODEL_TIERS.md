# Model Tiers

How the dataset tiers models, and how the engine uses tiers:

- flagship — highest capability/cost: gpt-5.6-sol, claude-opus-5.5,
  gemini-3.1-pro
- mid — balanced: gpt-5.6-terra, claude-sonnet-5.5
- small — cheapest/fastest: gpt-5.6-luna, gpt-5.4-mini,
  claude-haiku-4.5, gemini-3.5-flash-lite, gemini-2.5-flash-lite

The model-switch rule prices the same workload on every other model
in the dataset and surfaces the cheapest as a candidate, always
labelled "validate quality on your evals first" — a tier drop is a
hypothesis about the workload, not a guaranteed swap. Cached-input
rates and batch discounts are per-model in `pricing.js`; models
without a published cached rate get no caching recommendation.
