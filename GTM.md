# GTM notes — LLM Spend Audit

Written 23 Dec 2026, before customer conversations. Everything below is a
hypothesis to test, not validated demand. Customer conversations so far:
0/3 (see DEVLOG) — no quotes or numbers here come from customers.

## Who it is for
- Early-stage startups (seed–Series A) already paying for LLM APIs
  (OpenAI / Anthropic / Google) and/or ChatGPT/Claude seats.
- Buyer/user: founder, CTO, or engineering lead — whoever sees the bill.
- Trigger moment: the monthly AI bill jumps and nobody can explain why.

## Problem hypothesis
Teams know their total LLM bill but not where the waste is: no prompt
caching, no batch API for async work, an expensive model doing cheap
tasks, paid seats nobody uses. Each of those is a rule in the audit
engine, so the product output is a priced list of fixes, not a chart.

## Pricing hypothesis (untested)
- Free one-off audit (the current tool) as the wedge.
- Paid tier would need to earn its place: recurring audits, bill alerts,
  per-feature cost breakdown. Price point unknown until conversations
  say what a saved rupee/dollar is worth to a team.

## Channels to test first
1. Founder/CTO communities and LinkedIn outreach to AI startups — ask
   about their bill, offer a free audit of their numbers in return.
2. Build-in-public posts with real audit examples (anonymised, with
   permission) showing a concrete saving.
3. LLM-cost content: caching/batch explainers that end at the tool.

## What would change my mind
- If 3 conversations say the bill is already reviewed monthly and waste
  is near zero, the wedge is wrong and alerts/per-feature cost matter
  more than one-off audits.
- If teams will not share even rough token numbers, the input model
  (manual entry) is wrong and it needs provider billing integration.
