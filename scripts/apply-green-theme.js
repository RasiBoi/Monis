/**
 * Swap navy/gold/orange palette to green & white across cloned HTML.
 */
const fs = require("fs");
const path = require("path");

const SITE_ROOT = path.join(__dirname, "..", "lesstaxi_clone", "lesstaxi.com");
const THEME_CSS = '<link rel="stylesheet" href="/custom/travel-sri-lanka-theme.css"/>';

const REPLACEMENTS = [
  ["#012c60", "#15803d"],
  ["#012C60", "#15803d"],
  ["#011c3a", "#14532d"],
  ["#011C3A", "#14532d"],
  ["#07386f", "#166534"],
  ["#07386F", "#166534"],
  ["#052b56", "#14532d"],
  ["#075f78", "#16a34a"],
  ["#e2ae3f", "#22c55e"],
  ["#E2AE3F", "#22c55e"],
  ["#f3c55c", "#4ade80"],
  ["#F3C55C", "#4ade80"],
  ["#e9aa24", "#16a34a"],
  ["#f4b936", "#4ade80"],
  ["#f0ae25", "#22c55e"],
  ["#C9A24B", "#15803d"],
  ["#c9a24b", "#15803d"],
  ["#ff6b35", "#15803d"],
  ["#FF6B35", "#15803d"],
  ["#e6615b", "#22c55e"],
  ["rgba(1,44,96,", "rgba(20,83,45,"],
  ["rgba(7,56,111,", "rgba(21,128,61,"],
  ["rgba(226,174,63,", "rgba(34,197,94,"],
];

function walkHtmlFiles(dir, list = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walkHtmlFiles(p, list);
    else if (ent.name.endsWith(".html")) list.push(p);
  }
  return list;
}

function applyReplacements(text) {
  let out = text;
  for (const [from, to] of REPLACEMENTS) {
    out = out.split(from).join(to);
  }
  return out;
}

let count = 0;
for (const file of walkHtmlFiles(SITE_ROOT)) {
  let html = fs.readFileSync(file, "utf8");
  const next = applyReplacements(html);
  let finalHtml = next;
  if (!finalHtml.includes("travel-sri-lanka-theme.css")) {
    if (finalHtml.includes("/custom/travel-sri-lanka.css")) {
      finalHtml = finalHtml.replace(
        'href="/custom/travel-sri-lanka.css"/>',
        'href="/custom/travel-sri-lanka.css"/><link rel="stylesheet" href="/custom/travel-sri-lanka-theme.css"/>'
      );
    } else {
      finalHtml = finalHtml.replace("</head>", `${THEME_CSS}</head>`);
    }
  }
  if (finalHtml !== html) {
    fs.writeFileSync(file, finalHtml);
    count++;
  }
}

console.log(`Green theme applied to ${count} HTML files.`);