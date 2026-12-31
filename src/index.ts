import http from "node:http";
import path, { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { initStore } from "./store.ts";
import { seedIfEmpty } from "./seed.ts";
import { router } from "./routes.ts";
import { enhanceResponse, readJsonBody, serveStatic } from "./http.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DASHBOARD_DIR = path.join(__dirname, "../dashboard");

initStore();
seedIfEmpty();

const server = http.createServer(async (req, res) => {
  const r = enhanceResponse(res);
  try {
    const u = new URL(req.url || "/", "http://localhost");
    const reqAny: any = req;
    reqAny.query = Object.fromEntries(u.searchParams.entries());
    reqAny.body = await readJsonBody(reqAny);
    if (await router.handle(reqAny, r, u.pathname)) return;
    if (serveStatic(reqAny, r, u.pathname, DASHBOARD_DIR)) return;
    r.status(404).json({ error: "not_found" });
  } catch (err: any) {
    const code = Number(err?.statusCode) || 500;
    if (!r.headersSent) r.status(code).json({ error: err?.message || "internal_error" });
    else r.end();
  }
});

const port = Number(process.env.PORT || 8787);
server.listen(port, () => {
  console.log(`Shomer control plane -> http://localhost:${port}`);
  console.log(`Agent API:  POST /v1/evaluate | POST /v1/complete`);
  console.log(`Dashboard:  http://localhost:${port}`);
});
