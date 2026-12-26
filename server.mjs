// Tiny zero-dependency static server for local preview.
// Mirrors the clean URLs used by careers.kimi.ai: /, /land-on, /about-us, /campus, /social.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_ROOT = path.resolve(__dirname, process.argv[2] || process.env.SITE_DIR || ".");
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "127.0.0.1";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".webm": "video/webm",
  ".mp4": "video/mp4",
  ".txt": "text/plain; charset=utf-8"
};

const CLEAN_ROUTES = new Set(["/land-on", "/about-us", "/campus", "/social"]);

function resolveFile(urlPath) {
  let pathname = decodeURIComponent(urlPath.split("?")[0]);
  if (pathname === "/") return path.join(SITE_ROOT, "index.html");
  if (CLEAN_ROUTES.has(pathname)) pathname += "/";
  const target = path.normalize(path.join(SITE_ROOT, pathname));
  if (target !== SITE_ROOT && !target.startsWith(SITE_ROOT + path.sep)) return null;
  if (!fs.existsSync(target)) return null;
  const stat = fs.statSync(target);
  if (stat.isDirectory()) {
    const index = path.join(target, "index.html");
    return fs.existsSync(index) ? index : null;
  }
  return target;
}

const server = http.createServer((req, res) => {
  const file = resolveFile(req.url || "/");
  if (!file) {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }
  const ext = path.extname(file).toLowerCase();
  res.writeHead(200, {
    "content-type": MIME[ext] || "application/octet-stream",
    "cache-control": "no-cache"
  });
  fs.createReadStream(file).pipe(res);
});

server.listen(PORT, HOST, () => {
  console.log(`Kimi Careers rebuild running at http://${HOST}:${PORT} (root: ${SITE_ROOT})`);
});
