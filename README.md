# SlateRule Agency & MSP Prospect Audit Pack

[![SlateRule Trust Score](https://slaterule.com/badge/slaterule.com.svg?size=pill&theme=auto)](https://slaterule.com/audit?domain=slaterule.com&ref=agency-pack)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Zero-dependency Node 18+ CLI & GitHub Action template for **web agencies, MSPs, fractional CISOs, and security consultants**. Batch-audit any list of client or prospect domains across 6 live compliance & security instruments in seconds, and output a ready-to-share **Markdown + printable HTML Executive Scorecard** with self-updating SVG trust badges.

## What It Checks (1 Live Keyless Call per Domain)
- **DMARCPulse** (`getdmarcpulse.com`) — DMARC, SPF, and email spoofing enforcement
- **EAAPulse** (`eaapulse.com`) — EU European Accessibility Act (EAA) & WCAG 2.2 AA telemetry
- **ScriptVouch** (`scriptvouch.com`) — PCI DSS 4.0.1 Requirement 6.4.3 / 11.6.1 SRI & CSP script guard
- **SignetRoom** (`signetroom.com`) — Public Trust Center & security disclosure posture
- **BreachRate** (`breachrate.com`) — External attack-surface & breach-risk grade
- **VeriSBOM** (`verisbom.com`) — EU CRA CycloneDX / SPDX SBOM readiness

## 30-Second Quickstart
```bash
git clone https://github.com/karimdjermoun-svg/slaterule-agency-audit-pack.git
cd slaterule-agency-audit-pack
node audit-prospects.mjs example.com slaterule.com
# Outputs: COMPLIANCE-SCORECARD.md + COMPLIANCE-SCORECARD.html
```

Or audit a whole portfolio from a file:
```bash
node audit-prospects.mjs --file domains.example.txt --out CLIENT-SCORECARD.md
```

## Automated Weekly Client Badge Sync (GitHub Action)
Copy `.github/workflows/slaterule-badge-sync.yml` into any client repository to regenerate `COMPLIANCE-SCORECARD.md` and refresh live SVG badges every Monday morning at 08:00 UTC.

## Free vs. Paid
This CLI, workflow template, live SVG badges (`slaterule.com/badges`), and single-domain checks are **free and MIT-licensed**. Optional paid plans on [SlateRule](https://slaterule.com/#pricing?ref=agency-pack) add continuous 24/7 drift alerts, multi-domain dashboards, and auditor-ready PDF evidence packs.
