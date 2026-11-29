/**
 * Rebrand clone to Travel Sri Lanka and remove requested nav/sections.
 */
const fs = require("fs");
const path = require("path");

const SITE_ROOT = path.join(__dirname, "..", "lesstaxi_clone", "lesstaxi.com");
const LOGO = "/images/travel-sri-lanka-logo.svg";
const CSS =
  '<link rel="stylesheet" href="/custom/travel-sri-lanka.css"/><link rel="stylesheet" href="/custom/travel-sri-lanka-theme.css"/><link rel="stylesheet" href="/custom/travel-sri-lanka-refresh.css"/>';
const JS =
  '<script src="/custom/travel-sri-lanka.js" defer></script>';

const NAV_LINK_PATTERNS = [
  /<a\s[^>]*href="\/Loris-watching"[^>]*>[\s\S]*?<\/a>/gi,
  /<a\s[^>]*href="\/tuk-packages"[^>]*>[\s\S]*?<\/a>/gi,
  /<a\s[^>]*href="\/ramayana-trail-sri-lanka"[^>]*>[\s\S]*?<\/a>/gi,
  /<a\s[^>]*href="\/best-safari-deals-in-sri-lanka"[^>]*>[\s\S]*?<\/a>/gi,
  /<a\s[^>]*href="\/best-activities-in-sri-lanka"[^>]*>[\s\S]*?<\/a>/gi,
];

const CITY_LINK = /<a\s[^>]*href="\/travel-deals-in\/[^"]*"[^>]*>[\s\S]*?<\/a>/gi;
const ACCOUNT_LINK = /<a\s[^>]*href="\/cust_loginPage[^"]*"[^>]*>[\s\S]*?<\/a>/gi;

const LOGO_IMG = new RegExp(
  '<a href="/" class="flex-shrink-0"><img[^>]*alt="[^"]*"[^>]*\\/></a>',
  "g"
);
const LOGO_IMG2 = new RegExp(
  '<a href="/" aria-label="Less Taxi home"[^>]*>\\s*<img[^>]*>\\s*</a>',
  "g"
);

const NEW_LOGO = `<a href="/" class="flex-shrink-0 flex items-center gap-2" aria-label="Travel Sri Lanka home"><img src="${LOGO}" alt="Travel Sri Lanka" width="180" height="40" class="h-10 w-auto"/></a>`;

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

function transformHtml(html, { isHome }) {
  for (const re of NAV_LINK_PATTERNS) {
    html = html.replace(re, "");
  }
  html = html.replace(CITY_LINK, "");
  html = html.replace(ACCOUNT_LINK, "");

  html = html.replace(LOGO_IMG, NEW_LOGO);
  html = html.replace(LOGO_IMG2, NEW_LOGO);

  html = html.replace(/Less Taxi Private Limited/g, "Travel Sri Lanka");
  html = html.replace(/Less Taxi home/g, "Travel Sri Lanka home");
  html = html.replace(/alt="Less Taxi[^"]*"/g, 'alt="Travel Sri Lanka"');
  html = html.replace(
    /<title>[^<]*LESS TAXI[^<]*<\/title>/gi,
    "<title>Sri Lanka Tour Packages - Travel Sri Lanka</title>"
  );
  html = html.replace(/LESS TAXI/g, "Travel Sri Lanka");
  html = html.replace(/Less Taxi/g, "Travel Sri Lanka");

  if (isHome) {
    html = removeSectionContaining(html, "Browse by Activity");
    html = removeSectionContaining(html, "Meet Our Driver");
    html = removeSectionContaining(html, "What Our Customers Say");
    html = removeSectionContaining(html, "GUEST STORIES");
  }

  if (!html.includes("travel-sri-lanka.css")) {
    html = html.replace("</head>", `${CSS}</head>`);
  }
  if (!html.includes("travel-sri-lanka.js")) {
    html = html.replace("</body>", `${JS}</body>`);
  }

  return html;
}

const files = walkHtmlFiles(SITE_ROOT);
let count = 0;
for (const file of files) {
  const rel = path.relative(SITE_ROOT, file).replace(/\\/g, "/");
  const isHome = rel === "index.html";
  let html = fs.readFileSync(file, "utf8");
  const next = transformHtml(html, { isHome });
  if (next !== html) {
    fs.writeFileSync(file, next);
    count++;
  }
}

console.log(`Updated ${count} HTML files under ${SITE_ROOT}`);