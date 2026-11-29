/** Re-apply Travel Sri Lanka customizations after a fresh mirror download. */
const { execSync } = require("child_process");
const path = require("path");

const root = path.join(__dirname, "..");
const steps = [
  "apply-branding.js",
  "apply-green-theme.js",
  "apply-fork.js",
  "remove-reviews-account.js",
];

for (const file of steps) {
  console.log(`\n→ ${file}`);
  execSync(`node scripts/${file}`, { stdio: "inherit", cwd: root });
}

console.log("\nPostprocess complete.");