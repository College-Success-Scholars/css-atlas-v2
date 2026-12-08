#!/usr/bin/env node
/**
 * Print a Markdown table of the median Lighthouse run per URL, for the CI job
 * summary. Reads the manifest.json that `lhci upload --target=filesystem` writes.
 *
 * Usage: node scripts/lighthouse-summary.mjs <reports-dir>
 */
import fs from "node:fs";
import path from "node:path";

const dir = process.argv[2] ?? "lhci-reports";
const manifestPath = path.join(dir, "manifest.json");
if (!fs.existsSync(manifestPath)) {
  console.log("Lighthouse produced no reports.");
  process.exit(0);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const audit = (lhr, id) => lhr.audits[id]?.numericValue;
const score = (v) => (v == null ? "–" : Math.round(v * 100));
const ms = (v) => (v == null ? "–" : `${Math.round(v)} ms`);

console.log("### Lighthouse (median of 3 runs)\n");
console.log("| Page | Perf | A11y | LCP ≤2500 | CLS ≤0.1 | TBT ≤200 |");
console.log("|---|---|---|---|---|---|");
for (const entry of manifest.filter((e) => e.isRepresentativeRun)) {
  const lhr = JSON.parse(fs.readFileSync(entry.jsonPath, "utf8"));
  const cls = audit(lhr, "cumulative-layout-shift");
  console.log(
    `| ${new URL(entry.url).pathname} | ${score(entry.summary.performance)} | ${score(entry.summary.accessibility)} | ${ms(audit(lhr, "largest-contentful-paint"))} | ${cls == null ? "–" : cls.toFixed(3)} | ${ms(audit(lhr, "total-blocking-time"))} |`,
  );
}
