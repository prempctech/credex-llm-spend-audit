import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createServer } from "./server.js";

let server;
let base;
let dir;

before(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "credex-audit-"));
  server = createServer({ dataFile: path.join(dir, "audits.json"), token: "test-token" });
  await new Promise((resolve) => server.listen(0, resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await rm(dir, { recursive: true, force: true });
});

const postAudit = (body) =>
  fetch(`${base}/api/audit`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

test("health reports ok and the model count", async () => {
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(body.models, 10);
});

test("models endpoint returns the priced dataset with sources", async () => {
  const res = await fetch(`${base}/api/models`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.models.length, 10);
  assert.ok(body.models.every((m) => m.source && m.checked));
});

test("POST /api/audit runs, saves and returns the audit", async () => {
  const res = await postAudit({
    modelId: "gpt-5.6-sol",
    inputTokens: 50_000_000,
    outputTokens: 10_000_000,
    cachedShare: 0.6,
    batchShare: 0.3,
    seats: 20,
    unusedSeats: 5,
    seatCostPerMonth: 25,
  });
  assert.equal(res.status, 201);
  const body = await res.json();
  assert.ok(body.id);
  assert.ok(body.createdAt);
  assert.ok(body.result.currentMonthly > body.result.optimizedMonthly);
  assert.ok(body.result.recommendations.length >= 3);
});

test("saved audits need the token, then list newest first", async () => {
  const denied = await fetch(`${base}/api/audits`);
  assert.equal(denied.status, 401);

  const res = await fetch(`${base}/api/audits`, {
    headers: { authorization: "Bearer test-token" },
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.total, 1);
  assert.equal(body.audits[0].input.modelId, "gpt-5.6-sol");
});

test("invalid audit input is rejected with 400", async () => {
  for (const body of [
    { inputTokens: 100 }, // missing modelId
    { modelId: "no-such-model" },
    { modelId: "gpt-5.6-sol", inputTokens: -5 },
    { modelId: "gpt-5.6-sol", cachedShare: 1.5 },
  ]) {
    const res = await postAudit(body);
    assert.equal(res.status, 400, JSON.stringify(body));
    assert.ok((await res.json()).error);
  }
});

test("malformed JSON is rejected with 400", async () => {
  const res = await fetch(`${base}/api/audit`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{not json",
  });
  assert.equal(res.status, 400);
});

test("delete removes a saved audit; unknown id is 404", async () => {
  const list = await (
    await fetch(`${base}/api/audits`, { headers: { authorization: "Bearer test-token" } })
  ).json();
  const id = list.audits[0].id;

  const denied = await fetch(`${base}/api/audits/${id}`, { method: "DELETE" });
  assert.equal(denied.status, 401);

  const res = await fetch(`${base}/api/audits/${id}`, {
    method: "DELETE",
    headers: { authorization: "Bearer test-token" },
  });
  assert.equal(res.status, 200);

  const again = await fetch(`${base}/api/audits/${id}`, {
    method: "DELETE",
    headers: { authorization: "Bearer test-token" },
  });
  assert.equal(again.status, 404);
});

test("static dashboard is served and unknown routes 404", async () => {
  const home = await fetch(`${base}/`);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /LLM Spend Audit/);

  const missing = await fetch(`${base}/../server.js`);
  assert.equal(missing.status, 404);
});

test("vercel api entries export the shared handler", async () => {
  for (const entry of ["./api/health.js", "./api/models.js", "./api/audit.js", "./api/audits.js", "./api/audits/[id].js"]) {
    const mod = await import(entry);
    assert.equal(typeof mod.default, "function", entry);
  }
});
