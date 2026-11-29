const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const ROOT = path.join(__dirname, "..", "lesstaxi_clone", "lesstaxi.com");
const PORT = Number(process.env.PORT) || 3000;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "application/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".map": "application/json",
  ".xml": "application/xml",
  ".txt": "text/plain",
};

function resolveFile(urlPath) {
  let p = decodeURIComponent(urlPath.split("?")[0]);
  if (p.endsWith("/")) {
    const index = path.join(ROOT, p, "index.html");
    if (fs.existsSync(index)) return index;
    const alt = path.join(ROOT, p.slice(0, -1) + ".html");
    if (fs.existsSync(alt)) return alt;
  }
  const direct = path.join(ROOT, p);
  if (fs.existsSync(direct) && fs.statSync(direct).isFile()) return direct;
  const withHtml = direct + ".html";
  if (fs.existsSync(withHtml)) return withHtml;
  return null;
}

const server = http.createServer((req, res) => {
  const u = new URL(req.url, `http://127.0.0.1:${PORT}`);
  const file = resolveFile(u.pathname);
  if (!file) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found");
    return;
  }
  const ext = path.extname(file).toLowerCase();
  res.writeHead(200, {
    "Content-Type": MIME[ext] || "application/octet-stream",
  });
  fs.createReadStream(file).pipe(res);
});

server.listen(PORT, () => {
  console.log(`Travel Sri Lanka — http://localhost:${PORT}/`);
});