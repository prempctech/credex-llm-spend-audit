# Prompts

The product itself uses no LLM prompts: the audit is a deterministic
rules engine (`audit.js`) over the pricing dataset, so every number
is reproducible and testable. There is no prompt to tune and no
model output to trust.

Recommendation copy is generated from templates in `audit.js`, e.g.
"Enable prompt caching (X% of input is repeat context)" and
"Evaluate <model> for this workload — validate quality on your
evals first", each with its pricing source and check date attached.

If an LLM layer is added later (e.g. explaining an audit in plain
language), prompts will be recorded here with the exact model and
the guardrail that numbers come only from the engine output.
