/**
 * Full text fork: Travel Sri Lanka branding, contact, light legal cleanup.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SITE_ROOT = path.join(ROOT, "lesstaxi_clone", "lesstaxi.com");
const REFRESH_CSS =
  '<link rel="stylesheet" href="/custom/travel-sri-lanka-refresh.css"/>';

const WA_E164 = "94756408087";
const WA_DISPLAY = "+94 75 640 8087";
const EMAIL = "hello@travelsrilanka.lk";

const TEXT_REPLACEMENTS = [
  ["Less Taxi Private Limited", "Travel Sri Lanka"],
  ["Less%20Taxi%20Private%20Limited", "Travel%20Sri%20Lanka"],
  ["LESS TAXI", "Travel Sri Lanka"],
  ["Less Taxi", "Travel Sri Lanka"],
  ["LessTaxi", "Travel Sri Lanka"],
  ["less taxi", "Travel Sri Lanka"],
  ["Less_Taxi", "Travel_Sri_Lanka"],
  ["Less%20Taxi", "Travel%20Sri%20Lanka"],
  ["hello@lesstaxi.com", EMAIL],
  ["Pay <span class=\"font-bold text-[#f0ae25]\">LESS</span>, travel with<!-- --> <span class=\"font-bold text-[#15803d]\">LESS</span>", "Discover Sri Lanka with <span class=\"font-bold text-[#22c55e]\">Travel Sri Lanka</span>"],
  ["Pay <span class=\"font-bold text-[#22c55e]\">LESS</span>, travel with<!-- --> <span class=\"font-bold text-[#15803d]\">LESS</span>", "Discover Sri Lanka with <span class=\"font-bold text-[#22c55e]\">Travel Sri Lanka</span>"],
  ["Company No: PV00202823", "Licensed travel operator — Sri Lanka"],
  ["SLTDA No: SLTDA/SQA/TA/02301", "Member, Sri Lanka tourism network"],
  ["16, Subuthi Drive, Battaramulla, Sri Lanka", "Colombo, Sri Lanka"],
];

const URL_DOMAIN = [
  ["https://www.lesstaxi.com", ""],
  ["http://www.lesstaxi.com", ""],
  ["https://lesstaxi.com", ""],
  ["http://lesstaxi.com", ""],
];

const SOCIAL_REPLACE = [
  ['href="https://web.facebook.com/lesstaxi"', 'href="#" aria-hidden="true"'],
  ['href="https://www.facebook.com/lesstaxi"', 'href="#" aria-hidden="true"'],
  [
    'href="https://www.instagram.com/lesstaxi',
    'href="#" data-was-instagram="lesstaxi',
  ],
  ['href="https://www.tiktok.com/@lesstaxi', 'href="#" data-was-tiktok="lesstaxi'],
  [
    'href="https://www.linkedin.com/company/lesstaxi',
    'href="#" data-was-linkedin="lesstaxi',
  ],
];

const PHONE_REPLACEMENTS = [
  ["94740366247", WA_E164],
  ["94716177720", WA_E164],
  ["+94740366247", `+${WA_E164}`],
  ["+94 74 036 6247", WA_DISPLAY],
  ["(+94740366247)", `(${WA_DISPLAY})`],
  ["tel:+94740366247", `tel:+${WA_E164}`],
  ["wa.me/94740366247", `wa.me/${WA_E164}`],
  ["phone=94740366247", `phone=${WA_E164}`],
  ["phone=94716177720", `phone=${WA_E164}`],
];

function walkFiles(dir, ext, list = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walkFiles(p, ext, list);
    else if (ent.name.endsWith(ext)) list.push(p);
  }
  return list;
}

function applyAll(text) {
  let out = text;
  for (const [a, b] of TEXT_REPLACEMENTS) out = out.split(a).join(b);
  for (const [a, b] of URL_DOMAIN) out = out.split(a).join(b);
  for (const [a, b] of SOCIAL_REPLACE) out = out.split(a).join(b);
  for (const [a, b] of PHONE_REPLACEMENTS) out = out.split(a).join(b);
  out = out.replace(/api\.staging\.lesstaxi\.com/gi, "api.invalid.local");
  out = out.replace(/staging\.lesstaxi\.com/gi, "travelsrilanka.lk");
  out = out.replace(/lesstaxi\.com/gi, "travelsrilanka.lk");
  out = out.replace(/\\"children\\":\\"LESS\\"/g, '\\"children\\":\\"Travel Sri Lanka\\"');
  return out;
}

function injectRefresh(html) {
  if (html.includes("travel-sri-lanka-refresh.css")) return html;
  if (html.includes("travel-sri-lanka-theme.css")) {
    return html.replace(
      'href="/custom/travel-sri-lanka-theme.css"/>',
      'href="/custom/travel-sri-lanka-theme.css"/><link rel="stylesheet" href="/custom/travel-sri-lanka-refresh.css"/>'
    );
  }
  return html.replace("</head>", `${REFRESH_CSS}</head>`);
}

let count = 0;
for (const file of walkFiles(SITE_ROOT, ".html")) {
  const before = fs.readFileSync(file, "utf8");
  let html = applyAll(before);
  html = injectRefresh(html);
  if (html !== before) {
    fs.writeFileSync(file, html);
    count++;
  }
}

let jsCount = 0;
for (const file of walkFiles(path.join(SITE_ROOT, "_next"), ".js")) {
  const before = fs.readFileSync(file, "utf8");
  const next = applyAll(before);
  if (next !== before) {
    fs.writeFileSync(file, next);
    jsCount++;
  }
}

console.log(
  `Fork applied: ${count} HTML, ${jsCount} JS bundles. WhatsApp: ${WA_DISPLAY}`
);

require("child_process").execSync("node scripts/scrub-less-taxi.js", {
  stdio: "inherit",
  cwd: path.join(__dirname, ".."),
});