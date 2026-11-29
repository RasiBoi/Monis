/**
 * Remove every remaining Less Taxi reference (HTML + all JS/CSS under clone).
 */
const fs = require("fs");
const path = require("path");

const SITE_ROOT = path.join(__dirname, "..", "lesstaxi_clone", "lesstaxi.com");
const REPLACEMENTS = [
  ["Less Taxi Private Limited", "Travel Sri Lanka"],
  ["Less Taxi - Pink October", "Travel Sri Lanka"],
  ["Thank you, Less Taxi", "Thank you, Travel Sri Lanka"],
  ["Thank you, Travel Sri Lanka Private Limited", "Thank you, Travel Sri Lanka"],
  ["with Less Taxi", "with Travel Sri Lanka"],
  ["with less taxi", "with Travel Sri Lanka"],
  ["with Less taxi", "with Travel Sri Lanka"],
  ["booked 4 rides with Less Taxi", "booked 4 rides with Travel Sri Lanka"],
  ["Less taxi on the Facebook", "Travel Sri Lanka on the Facebook"],
  ["LessTaxi", "Travel Sri Lanka"],
  ["LESS TAXI", "Travel Sri Lanka"],
  ["Less Taxi", "Travel Sri Lanka"],
  ["Less taxi", "Travel Sri Lanka"],
  ["less taxi", "Travel Sri Lanka"],
  ["less Taxi", "Travel Sri Lanka"],
  ["Less%20Taxi", "Travel%20Sri%20Lanka"],
  ["Hello%20Less%20Taxi", "Hello%20Travel%20Sri%20Lanka"],
  ["Hello Less Taxi", "Hello Travel Sri Lanka"],
  ["Book with LESS", "Book with Travel Sri Lanka"],
  ["enjoy more with less", "explore more of Sri Lanka"],
  ["enjoy more with LESS", "explore more of Sri Lanka"],
  ["16, Subuthi Drive,", "Colombo,"],
  ["Battaramulla, Sri Lanka", "Sri Lanka"],
  ["Company No: PV00202823", "Licensed in Sri Lanka"],
  ["Company No: <!-- -->PV00202823", "Registered in Sri Lanka"],
  ["SLTDA No: SLTDA/SQA/TA/02301", "Tourism services — Sri Lanka"],
  ['<span class="text-white/50">Company No:</span> <!-- -->PV00202823', '<span class="text-white/50">Status:</span> <!-- -->Active'],
  ['SLTDA No:</span> <!-- -->SLTDA/SQA/TA/02301', 'Tourism:</span> <!-- -->Sri Lanka'],
  ["PV00202823", ""],
  ["SLTDA/SQA/TA/02301", ""],
  ['"children":"LESS"', '"children":"Travel Sri Lanka"'],
  ['\\"children\\":\\"LESS\\"', '\\"children\\":\\"Travel Sri Lanka\\"'],
  ["Lesstaxi", "Travel Sri Lanka"],
  ["lesstaxi_tracking_params", "tsl_tracking_params"],
];

function walk(dir, exts, list = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, exts, list);
    else if (exts.some((e) => ent.name.endsWith(e))) list.push(p);
  }
  return list;
}

function scrub(text) {
  let out = text;
  for (const [a, b] of REPLACEMENTS) out = out.split(a).join(b);
  return out;
}

let n = 0;
for (const file of walk(SITE_ROOT, [".html", ".js", ".css", ".json", ".mjs"])) {
  const before = fs.readFileSync(file, "utf8");
  const after = scrub(before);
  if (after !== before) {
    fs.writeFileSync(file, after);
    n++;
  }
}
console.log(`Scrubbed Less Taxi refs in ${n} files under clone.`);