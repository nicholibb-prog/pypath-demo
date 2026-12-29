/**
 * Serves a build the way GitHub Pages does: under a project folder, no security
 * headers, ten minutes of caching, and 404.html with status 404 for unknown addresses.
 * Used by the browser tests. Usage: node scripts/pages-server.mjs <folder> <port, 0 for any free one>
 */
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";

const [dir = "dist-pages", port = "4174"] = process.argv.slice(2);
const root = path.resolve(dir);
const base = "/pypath-demo/";
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".wasm": "application/wasm",
  ".zip": "application/zip",
};

const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url ?? "/", "http://localhost");
  if (pathname === base.slice(0, -1)) return res.writeHead(301, { Location: base }).end();
  const name = decodeURIComponent(pathname.startsWith(base) ? pathname.slice(base.length) : "\0") || "index.html";
  const file = path.join(root, name);
  const known = !name.includes("\0") && file.startsWith(root + path.sep);
  let status = 200;
  const body = await (known ? readFile(file) : Promise.reject(new Error("outside"))).catch(() => {
    status = 404;
    return readFile(path.join(root, "404.html"));
  });
  const etag = `"${createHash("sha256").update(body).digest("hex").slice(0, 16)}"`;
  if (status === 200 && req.headers["if-none-match"] === etag) return res.writeHead(304, { ETag: etag }).end();
  res.writeHead(status, {
    "Content-Type": status === 404 ? types[".html"] : (types[path.extname(file)] ?? "application/octet-stream"),
    "Cache-Control": "max-age=600",
    ETag: etag,
    "Access-Control-Allow-Origin": "*",
  });
  res.end(body);
});
server.listen(Number(port), "127.0.0.1", () => console.log(`http://127.0.0.1:${server.address().port}${base}`));
