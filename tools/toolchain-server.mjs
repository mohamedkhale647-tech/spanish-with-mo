// Dev-only static server for Playwright/axe. Serves repo root, no APIs, no student data.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
const root = new URL("..", import.meta.url).pathname;
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".mp3": "audio/mpeg",
  ".xml": "application/xml",
  ".txt": "text/plain",
};
createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.endsWith("/")) p += "index.html";
    const f = join(root, normalize(p).replace(/^(\.\.[/\\])+/, ""));
    const st = await stat(f);
    if (!st.isFile()) throw 0;
    res.writeHead(200, {
      "content-type": types[extname(f)] || "application/octet-stream",
      "cache-control": "no-store",
    });
    res.end(await readFile(f));
  } catch {
    res.writeHead(404, { "content-type": "text/html" });
    res.end("<h1>404</h1>");
  }
}).listen(4173, "127.0.0.1");
