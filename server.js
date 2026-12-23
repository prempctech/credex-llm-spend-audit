// Backend API for the LLM spend audit tool — zero dependencies (node:http).
//
//   GET    /api/health        liveness + model count
//   GET    /api/models        pricing dataset (source + check date per entry)
//   POST   /api/audit         run an audit; saved to the store, returns 201
//   GET    /api/audits        saved audits, newest first (?limit=, max 100)
//   DELETE /api/audits/:id    remove one saved audit
//
// Auth: the audit itself is a public tool, so POST stays open. Reading or
// deleting saved audits is private: set AUDIT_API_TOKEN and send
// `Authorization: Bearer <token>`. With no token set (local dev) those
// routes are open — set the token before any public deployment.
//
// Storage: a JSON file (default data/audits.json, override AUDIT_DATA_FILE).
// Writes are atomic (tmp file + rename). This is deliberately small: one
// process, no database server to provision for the assignment demo.
import { createServer as createHttpServer } from "node:http";
import { readFile, writeFile, rename, mkdir } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MODELS, PRICING_CHECKED } from "./pricing.js";
import { audit } from "./audit.js";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const STATIC = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/index.html": ["index.html", "text/html; charset=utf-8"],
  "/pricing.js": ["pricing.js", "text/javascript; charset=utf-8"],
  "/audit.js": ["audit.js", "text/javascript; charset=utf-8"],
};
const NUMERIC_FIELDS = [
  "inputTokens", "outputTokens", "cachedShare", "batchShare",
  "seats", "unusedSeats", "seatCostPerMonth",
];
const MAX_BODY_BYTES = 64 * 1024;

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(payload),
  });
  res.end(payload);
}

function validateAuditInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "Request body must be a JSON object.";
  }
  if (typeof body.modelId !== "string" || !body.modelId) {
    return "modelId is required.";
  }
  for (const field of NUMERIC_FIELDS) {
    if (body[field] === undefined) continue;
    const value = Number(body[field]);
    if (!Number.isFinite(value) || value < 0) {
      return `${field} must be a non-negative number.`;
    }
    if ((field === "cachedShare" || field === "batchShare") && value > 1) {
      return `${field} must be between 0 and 1.`;
    }
  }
  return null;
}

export function createHandler({
  // On Vercel the filesystem is read-only except /tmp, and /tmp is
  // per-instance ephemeral: saved audits there are best-effort demo
  // storage, not durable. Locally the JSON file under data/ persists.
  dataFile = process.env.AUDIT_DATA_FILE ||
    (process.env.VERCEL ? "/tmp/audits.json" : path.join(ROOT, "data", "audits.json")),
  token = process.env.AUDIT_API_TOKEN || null,
} = {}) {
  let audits = null; // loaded lazily on first use
  let writeChain = Promise.resolve();

  async function load() {
    if (audits) return audits;
    try {
      const parsed = JSON.parse(await readFile(dataFile, "utf8"));
      audits = Array.isArray(parsed) ? parsed : [];
    } catch {
      audits = []; // missing or corrupt store: start empty, never crash
    }
    return audits;
  }

  function persist() {
    // Serialize writes so concurrent POSTs cannot interleave tmp files.
    // Best-effort: a failed save (read-only/ephemeral fs) must not fail
    // the audit itself, which is the product.
    writeChain = writeChain.then(async () => {
      try {
        await mkdir(path.dirname(dataFile), { recursive: true });
        const tmp = `${dataFile}.${process.pid}.tmp`;
        await writeFile(tmp, JSON.stringify(audits, null, 2));
        await rename(tmp, dataFile);
      } catch (err) {
        console.error("audit persist failed:", err.message);
      }
    });
    return writeChain;
  }

  const authorized = (req) =>
    !token || req.headers.authorization === `Bearer ${token}`;

  async function readBody(req) {
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) throw new Error("body-too-large");
      chunks.push(chunk);
    }
    return Buffer.concat(chunks).toString("utf8");
  }

  return async (req, res) => {
    try {
      const url = new URL(req.url, "http://localhost");
      const { pathname } = url;

      if (req.method === "GET" && STATIC[pathname]) {
        const [file, type] = STATIC[pathname];
        const content = await readFile(path.join(ROOT, file));
        res.writeHead(200, { "content-type": type });
        return res.end(content);
      }

      if (req.method === "GET" && pathname === "/api/health") {
        return sendJson(res, 200, { ok: true, models: MODELS.length, pricingChecked: PRICING_CHECKED });
      }

      if (req.method === "GET" && pathname === "/api/models") {
        return sendJson(res, 200, { pricingChecked: PRICING_CHECKED, models: MODELS });
      }

      if (req.method === "POST" && pathname === "/api/audit") {
        let body;
        try {
          body = JSON.parse(await readBody(req));
        } catch (err) {
          const status = err.message === "body-too-large" ? 413 : 400;
          return sendJson(res, status, { error: status === 413 ? "Request body too large." : "Request body must be valid JSON." });
        }
        const invalid = validateAuditInput(body);
        if (invalid) return sendJson(res, 400, { error: invalid });

        let result;
        try {
          result = audit(body);
        } catch (err) {
          return sendJson(res, 400, { error: err.message });
        }
        const record = {
          id: randomUUID(),
          createdAt: new Date().toISOString(),
          input: Object.fromEntries(
            ["modelId", ...NUMERIC_FIELDS].filter((f) => body[f] !== undefined).map((f) => [f, body[f]]),
          ),
          result,
        };
        (await load()).push(record);
        await persist();
        return sendJson(res, 201, record);
      }

      if (req.method === "GET" && pathname === "/api/audits") {
        if (!authorized(req)) return sendJson(res, 401, { error: "Unauthorized." });
        const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit")) || 20));
        const all = await load();
        return sendJson(res, 200, { total: all.length, audits: all.slice(-limit).reverse() });
      }

      const deleteMatch = pathname.match(/^\/api\/audits\/([\w-]+)$/);
      if (req.method === "DELETE" && deleteMatch) {
        if (!authorized(req)) return sendJson(res, 401, { error: "Unauthorized." });
        const all = await load();
        const index = all.findIndex((a) => a.id === deleteMatch[1]);
        if (index === -1) return sendJson(res, 404, { error: "Audit not found." });
        all.splice(index, 1);
        await persist();
        return sendJson(res, 200, { deleted: deleteMatch[1] });
      }

      return sendJson(res, 404, { error: "Not found." });
    } catch (err) {
      console.error(err);
      return sendJson(res, 500, { error: "Internal server error." });
    }
  };
}

export function createServer(options) {
  return createHttpServer(createHandler(options));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 3000;
  createServer().listen(port, () => {
    console.log(`LLM Spend Audit listening on http://localhost:${port}`);
    if (!process.env.AUDIT_API_TOKEN) {
      console.log("AUDIT_API_TOKEN not set: saved-audit routes are open (local dev only).");
    }
  });
}

// Vercel detects server.js as the root entrypoint and invokes the default
// export as a (req, res) handler; locally `npm start` uses listen() above.
export default createHandler();
