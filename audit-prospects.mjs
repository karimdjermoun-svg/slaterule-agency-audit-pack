#!/usr/bin/env node
/**
 * SlateRule Agency & MSP Prospect Audit Pack (MIT, zero dependencies)
 * Usage: node audit-prospects.mjs example.com slaterule.com
 *    or: node audit-prospects.mjs --file domains.example.txt --out COMPLIANCE-SCORECARD.md
 */
import fs from "node:fs";

const args = process.argv.slice(2);
let outMd = "COMPLIANCE-SCORECARD.md";
let outHtml = "COMPLIANCE-SCORECARD.html";
const domains = [];

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--file" && args[i + 1]) {
    const raw = fs.readFileSync(args[++i], "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const d = line.trim().toLowerCase().replace(/^https?:\/\//, "").split(/[/?#]/)[0].replace(/^www\./, "");
      if (d && !d.startsWith("#")) domains.push(d);
    }
  } else if (args[i] === "--out" && args[i + 1]) {
    outMd = args[++i];
    outHtml = outMd.replace(/\.md$/i, ".html");
  } else if (!args[i].startsWith("-")) {
    domains.push(args[i].trim().toLowerCase().replace(/^https?:\/\//, "").split(/[/?#]/)[0].replace(/^www\./, ""));
  }
}

const unique = [...new Set(domains)].filter((d) => /^[a-z0-9.-]+\.[a-z]{2,}$/.test(d));
if (unique.length === 0) {
  console.error("Usage: node audit-prospects.mjs <domain...> | --file domains.example.txt [--out COMPLIANCE-SCORECARD.md]");
  process.exit(1);
}

const rows = [];
for (const domain of unique) {
  const url = `https://slaterule.com/api/suite-check?domain=${encodeURIComponent(domain)}`;
  const res = await fetch(url, { headers: { "User-Agent": "SlateRule-Agency-Pack/1.0", Accept: "application/json" } });
  if (!res.ok) {
    rows.push({ domain, error: `HTTP ${res.status}` });
    continue;
  }
  const data = await res.json();
  rows.push({ domain, data });
}

const now = new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC";
const mdLines = [
  "# Client & Prospect Compliance Scorecard",
  `_Generated ${now} via [SlateRule](https://slaterule.com/?ref=agency-pack) (live 6-instrument telemetry: DMARC, EU EAA/WCAG 2.2, PCI 6.4.3 SRI, Trust Center, CRA SBOM, BreachRate)._`,
  "",
  "| Domain | Live Badge | Score | Grade | DMARC | EAA / WCAG | PCI 6.4.3 SRI | BreachRate | Full Audit |",
  "|---|---|---|---|---|---|---|---|---|",
];

const htmlRows = [];
for (const r of rows) {
  if (r.error) {
    mdLines.push(`| **${r.domain}** | — | Error (${r.error}) | — | — | — | — | — | — |`);
    continue;
  }
  const d = r.data;
  const inst = d.instruments || {};
  const badge = `https://slaterule.com/badge/${encodeURIComponent(r.domain)}.svg?size=pill&theme=auto`;
  const auditUrl = `https://slaterule.com/audit?domain=${encodeURIComponent(r.domain)}&ref=agency-pack`;
  mdLines.push(
    `| **${r.domain}** | [![Badge](${badge})](${auditUrl}) | ${d.composite ?? "—"} | ${d.grade ?? "—"} | ${inst.dmarcpulse?.value ?? "—"} | ${inst.eaapulse?.value ?? "—"} | ${inst.scriptvouch?.value ?? "—"} | ${inst.breachrate?.value ?? "—"} | [View Audit](${auditUrl}) |`
  );
  htmlRows.push(`<tr><td><strong>${r.domain}</strong></td><td><a href="${auditUrl}" target="_blank" rel="noopener"><img src="${badge}" alt="SlateRule Badge" /></a></td><td>${d.composite ?? "—"}</td><td>${d.grade ?? "—"}</td><td>${inst.dmarcpulse?.value ?? "—"}</td><td>${inst.eaapulse?.value ?? "—"}</td><td>${inst.scriptvouch?.value ?? "—"}</td><td>${inst.breachrate?.value ?? "—"}</td><td><a href="${auditUrl}" target="_blank" rel="noopener">Audit →</a></td></tr>`);
}

mdLines.push(
  "",
  "---",
  "**Next step for client retainers:** Embed each live SVG badge in client READMEs or footers via [Badge Studio](https://slaterule.com/badges?ref=agency-pack), or enable 24/7 drift alerts, multi-domain monitoring, and auditor-ready PDF evidence packs at [slaterule.com/#pricing](https://slaterule.com/#pricing?ref=agency-pack).",
  ""
);

const htmlDoc = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Client Compliance Scorecard</title><style>body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;max-width:1080px;margin:32px auto;padding:0 16px;color:#0f172a}table{width:100%;border-collapse:collapse;margin:20px 0;font-size:14px}th,td{border:1px solid #e2e8f0;padding:10px 12px;text-align:left}th{background:#f8fafc}a{color:#2563eb;text-decoration:none}.cta{background:#0f172a;color:#fff;padding:16px 20px;border-radius:10px;display:flex;justify-content:space-between;align-items:center}.cta a{background:#3b82f6;color:#fff;padding:9px 14px;border-radius:7px;font-weight:600}</style></head><body><h1>Client &amp; Prospect Compliance Scorecard</h1><p>Generated ${now} via SlateRule 6-instrument live telemetry.</p><table><thead><tr><th>Domain</th><th>Live Badge</th><th>Score</th><th>Grade</th><th>DMARC</th><th>EAA / WCAG</th><th>PCI 6.4.3 SRI</th><th>BreachRate</th><th>Report</th></tr></thead><tbody>${htmlRows.join("")}</tbody></table><div class="cta"><div><strong>Need continuous drift alerts &amp; client-ready PDF evidence?</strong><br><small>Monitor client domains across DMARC, EAA/WCAG, PCI 6.4.3, Trust Center, CRA SBOM, and BreachRate.</small></div><a href="https://slaterule.com/#pricing?ref=agency-pack" target="_blank" rel="noopener">View Agency &amp; Team Plans →</a></div></body></html>`;

fs.writeFileSync(outMd, mdLines.join("\n"), "utf8");
fs.writeFileSync(outHtml, htmlDoc, "utf8");
console.log(`Audited ${rows.length} domain(s) -> wrote ${outMd} and ${outHtml}`);
