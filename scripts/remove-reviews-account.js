/** Strip TripAdvisor reviews + My Account from saved HTML (all pages). */
const fs = require("fs");
const path = require("path");

const SITE_ROOT = path.join(__dirname, "..", "lesstaxi_clone", "lesstaxi.com");

function walkHtmlFiles(dir, list = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walkHtmlFiles(p, list);
    else if (ent.name.endsWith(".html")) list.push(p);
  }
  return list;
}

function removeSectionContaining(html, needle) {
  let searchFrom = 0;
  while (true) {
    const pos = html.indexOf(needle, searchFrom);
    if (pos === -1) return html;
    const sectionStart = html.lastIndexOf("<section", pos);
    if (sectionStart === -1) {
      searchFrom = pos + needle.length;
      continue;
    }
    const tagRe = /<(\/?)section\b/gi;
    tagRe.lastIndex = sectionStart;
    let depth = 0;
    let end = -1;
    while (true) {
      const m = tagRe.exec(html);
      if (!m) break;
      if (m[1] === "") depth++;
      else depth--;
      if (depth === 0) {
        end = tagRe.lastIndex;
        break;
      }
    }
    if (end === -1) return html;
    html = html.slice(0, sectionStart) + html.slice(end);
    searchFrom = sectionStart;
  }
}

const ACCOUNT = /<a\s[^>]*href="\/cust_loginPage[^"]*"[^>]*>[\s\S]*?<\/a>/gi;

let n = 0;
for (const file of walkHtmlFiles(SITE_ROOT)) {
  const rel = path.relative(SITE_ROOT, file).replace(/\\/g, "/");
  let html = fs.readFileSync(file, "utf8");
  const before = html;
  html = html.replace(ACCOUNT, "");
  if (rel === "index.html" || rel === "home.html") {
    html = removeSectionContaining(html, "What Our Customers Say");
    html = removeSectionContaining(html, "GUEST STORIES");
  }
  if (html !== before) {
    fs.writeFileSync(file, html);
    n++;
  }
}

console.log(`Removed reviews/account from ${n} HTML files.`);