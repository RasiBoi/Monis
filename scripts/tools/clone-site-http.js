/**
 * HTTP-only mirror (no Puppeteer). Works for SSR Next.js HTML pages.
 */
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const BASE = "https://lesstaxi.com";
const OUT_ROOT = path.join(__dirname, "..", "..", "lesstaxi_clone", "lesstaxi.com");
const ASSET_HOSTS = new Set([
  "lesstaxi.com",
  "www.lesstaxi.com",
  "dxk1acp76n912.cloudfront.net",
  "cdnjs.cloudflare.com",
]);

const SEED_PATHS = require("./seed-paths.json");

const queue = [];
const seen = new Set();
const seenAssets = new Set();

function enqueue(url) {
  const norm = url.replace(/\/$/, "") || url;
  if (seen.has(norm)) return;
  seen.add(norm);
  queue.push(url);
}

function urlToLocalPath(url) {
  const u = new URL(url);
  if (!ASSET_HOSTS.has(u.hostname)) return null;
  const hostDir =
    u.hostname === "lesstaxi.com" || u.hostname === "www.lesstaxi.com"
      ? OUT_ROOT
      : path.join(__dirname, "..", "..", "lesstaxi_clone", u.hostname);
  let pathname = decodeURIComponent(u.pathname);
  if (pathname.endsWith("/")) pathname += "index.html";
  if (!path.extname(pathname) && u.hostname.includes("lesstaxi")) {
    if (!pathname.endsWith(".html")) pathname += ".html";
  }
  return path.join(hostDir, pathname);
}

async function fetchBuffer(url) {
  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept: "*/*",
    },
    redirect: "follow",
  });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const ct = res.headers.get("content-type") || "";
  return { buf, ct };
}

function decodeHtmlInUrl(raw) {
  return raw
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#x27;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

function extractLinks(html, pageUrl) {
  const found = [];
  const patterns = [
    /href="([^"]+)"/gi,
    /href='([^']+)'/gi,
    /src="([^"]+)"/gi,
    /srcset="([^"]+)"/gi,
    /url\(([^)]+)\)/gi,
  ];
  for (const re of patterns) {
    let m;
    while ((m = re.exec(html))) {
      let raw = decodeHtmlInUrl(
        m[1].trim().replace(/^['"]|['"]$/g, "")
      );
      if (re === patterns[3]) {
        raw.split(",").forEach((part) => {
          const u = part.trim().split(/\s+/)[0];
          if (u) found.push(u);
        });
        continue;
      }
      found.push(raw);
    }
  }
  const resolved = [];
  for (const raw of found) {
    if (
      raw.startsWith("data:") ||
      raw.startsWith("mailto:") ||
      raw.startsWith("tel:") ||
      raw.startsWith("javascript:") ||
      raw.includes("${") ||
      raw.includes("+nr(") ||
      raw.includes("window.location") ||
      raw.includes("location.origin")
    ) {
      continue;
    }
    try {
      const abs = new URL(raw, pageUrl);
      if (
        abs.hostname === "lesstaxi.com" ||
        abs.hostname === "www.lesstaxi.com"
      ) {
        resolved.push({ type: "page", url: abs.href.split("#")[0] });
      } else if (ASSET_HOSTS.has(abs.hostname)) {
        resolved.push({ type: "asset", url: abs.href.split("#")[0] });
      }
    } catch {
      /* ignore */
    }
  }
  return resolved;
}

async function saveUrl(url) {
  if (seenAssets.has(url)) return null;
  seenAssets.add(url);
  const local = urlToLocalPath(url);
  if (!local) return null;
  fs.mkdirSync(path.dirname(local), { recursive: true });
  const { buf } = await fetchBuffer(url);
  fs.writeFileSync(local, buf);
  return { local, buf, url };
}

async function main() {
  if (fs.existsSync(path.join(__dirname, "..", "..", "lesstaxi_clone"))) {
    fs.rmSync(path.join(__dirname, "..", "..", "lesstaxi_clone"), {
      recursive: true,
      force: true,
    });
  }

  for (const p of SEED_PATHS) {
    enqueue(new URL(p, BASE).href);
  }

  let pages = 0;
  const maxPages = Number(process.env.MAX_PAGES) || 2000;

  while (queue.length && pages < maxPages) {
    const url = queue.shift();
    try {
      const saved = await saveUrl(url);
      if (!saved) continue;
      pages++;
      const isHtml =
        saved.local.endsWith(".html") ||
        (saved.buf[0] === 0x3c && saved.buf[1] === 0x21); // <!
      if (!isHtml && !url.includes("lesstaxi.com")) continue;
      const html = saved.buf.toString("utf8");
      if (!html.includes("<") || html.length < 200) continue;
      for (const link of extractLinks(html, url)) {
        if (link.type === "page") enqueue(link.url);
        else if (link.type === "asset") {
          saveUrl(link.url).catch(() => {});
        }
      }
      process.stdout.write(`\rPages: ${pages}  Queue: ${queue.length}   `);
    } catch (e) {
      process.stdout.write(`\nSkip ${url}: ${e.message}\n`);
    }
  }

  console.log(`\nSaved ${pages} resources. Output: ${OUT_ROOT}`);
}

main().catch(console.error);