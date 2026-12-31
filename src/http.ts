import fs from "node:fs";
import path from "node:path";
import type http from "node:http";

type Handler = (req: any, res: any) => unknown;

interface Route {
  method: string;
  re: RegExp;
  keys: string[];
  handler: Handler;
}

export interface Router {
  get(path: string, handler: Handler): void;
  post(path: string, handler: Handler): void;
  patch(path: string, handler: Handler): void;
  delete(path: string, handler: Handler): void;
  handle(req: any, res: any, pathname: string): Promise<boolean>;
}

const MAX_BODY_BYTES = 1024 * 1024;
const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
};

function compile(p: string): { re: RegExp; keys: string[] } {
  const keys: string[] = [];
  const norm = p.length > 1 ? p.replace(/\/+$/, "") : p;
  const body = norm
    .split("/")
    .map((seg) => {
      if (seg.startsWith(":")) {
        keys.push(seg.slice(1));
        return "([^/]+)";
      }
      return seg.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    })
    .join("/");
  return { re: new RegExp("^" + body + "/?$"), keys };
}

/** Minimal express-style router over node:http - zero dependencies. */
export function Router(): Router {
  const routes: Route[] = [];
  const add = (method: string, p: string, handler: Handler) => {
    const { re, keys } = compile(p);
    routes.push({ method, re, keys, handler });
  };
  return {
    get: (p, h) => add("GET", p, h),
    post: (p, h) => add("POST", p, h),
    patch: (p, h) => add("PATCH", p, h),
    delete: (p, h) => add("DELETE", p, h),
    async handle(req, res, pathname) {
      const method = req.method || "GET";
      for (const route of routes) {
        if (route.method !== method) continue;
        const m = route.re.exec(pathname);
        if (!m) continue;
        const params: Record<string, string> = {};
        route.keys.forEach((key, i) => {
          try {
            params[key] = decodeURIComponent(m[i + 1]);
          } catch {
            params[key] = m[i + 1];
          }
        });
        req.params = params;
        try {
          await route.handler(req, res);
        } catch (err: any) {
          if (!res.headersSent) res.status(500).json({ error: "internal_error" });
          else res.end();
          console.error("[error]", err?.stack || err);
        }
        return true;
      }
      return false;
    },
  };
}

/** Add the handful of express-style helpers the routes use to a ServerResponse. */
export function enhanceResponse(raw: http.ServerResponse): any {
  const res: any = raw;
  res.status = (code: number) => {
    raw.statusCode = code;
    return res;
  };
  res.json = (obj: unknown) => {
    if (raw.headersSent) return res;
    const body = JSON.stringify(obj);
    raw.setHeader("Content-Type", "application/json; charset=utf-8");
    raw.setHeader("Content-Length", Buffer.byteLength(body));
    raw.end(body);
    return res;
  };
  res.send = (body: unknown) => {
    if (raw.headersSent) return res;
    const buf = Buffer.isBuffer(body) ? body : Buffer.from(String(body));
    if (!raw.getHeader("Content-Type")) raw.setHeader("Content-Type", "text/html; charset=utf-8");
    raw.setHeader("Content-Length", buf.length);
    raw.end(buf);
    return res;
  };
  return res;
}

/** Read and parse a JSON request body, honouring the same 1 MB cap as before. */
export async function readJsonBody(req: any): Promise<any> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buf.length;
    if (size > MAX_BODY_BYTES) {
      const err: any = new Error("payload_too_large");
      err.statusCode = 413;
      throw err;
    }
    chunks.push(buf);
  }
  if (chunks.length === 0) return {};
  const text = Buffer.concat(chunks).toString("utf8");
  if (!text.trim()) return {};
  try {
    return JSON.parse(text);
  } catch {
    const err: any = new Error("invalid_json");
    err.statusCode = 400;
    throw err;
  }
}

/** Serve files from the dashboard directory (GET/HEAD, path-traversal safe). */
export function serveStatic(req: any, res: any, pathname: string, root: string): boolean {
  if (req.method !== "GET" && req.method !== "HEAD") return false;
  let rel: string;
  try {
    rel = decodeURIComponent(pathname);
  } catch {
    return false;
  }
  if (rel === "/" || rel === "") rel = "/index.html";
  const rootResolved = path.resolve(root);
  const target = path.resolve(rootResolved, "." + rel);
  if (target !== rootResolved && !target.startsWith(rootResolved + path.sep)) return false;
  let stat: fs.Stats;
  try {
    stat = fs.statSync(target);
  } catch {
    return false;
  }
  if (!stat.isFile()) return false;
  const ext = path.extname(target).toLowerCase();
  res.setHeader("Content-Type", MIME[ext] || "application/octet-stream");
  res.setHeader("Content-Length", stat.size);
  if (req.method === "HEAD") {
    res.end();
    return true;
  }
  res.end(fs.readFileSync(target));
  return true;
}
