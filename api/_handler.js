// Shared Vercel serverless entry: every /api/* function delegates to the
// same handler the local node:http server uses, so behaviour is identical.
import { createHandler } from "../server.js";

export default createHandler();
