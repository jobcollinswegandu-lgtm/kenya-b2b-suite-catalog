import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HUB_PATH = path.join(__dirname, 'control-hub.json');
const BUNDLES_PATH = path.join(__dirname, 'bundles.json');
const OUT_DIR = path.join(__dirname, 'proposals');

const query = (process.argv[2] || '').trim().toLowerCase();
const clientName = (process.argv[3] || 'Valued Enterprise Client').trim();
const contactPerson = (process.argv[4] || 'Managing Director / ICT Lead').trim();

const hub = JSON.parse(fs.readFileSync(HUB_PATH, 'utf8'));
const bundlesData = fs.existsSync(BUNDLES_PATH) ? JSON.parse(fs.readFileSync(BUNDLES_PATH, 'utf8')).bundles : [];

if (!query) {
  console.log('Usage: node proposal-cli.mjs <engine-slug-or-bundle-id> "<Client Name>" ["<Contact Role>"]');
  console.log('\nAvailable Bundle IDs:');
  for (const b of bundlesData) console.log('  ' + b.id + '  ->  ' + b.name + ' (KES ' + b.bundleKes.toLocaleString() + ')');
  console.log('\nSample Engine Slugs: saccocore-cbs, hospitalerp-afyamax, unicollege-erp, coffeetea-factory, wakilicase-ke, dawavault-ke');
  process.exit(0);
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const today = new Date().toISOString().slice(0, 10);
const quoteRef = 'NXF-' + today.replaceAll('-', '') + '-' + Math.floor(100 + Math.random() * 899);

let itemTitle = '';
let itemType = '';
let targetBuyer = '';
let scopeLines = [];
let standaloneKes = 0;
let finalKes = 0;
let monthlyKes = 0;
let savingsKes = 0;

const matchedBundle = bundlesData.find(b => b.id.toLowerCase() === query || b.name.toLowerCase().includes(query));
if (matchedBundle) {
  itemTitle = matchedBundle.name;
  itemType = 'Multi-Engine Industry Bundle (' + matchedBundle.engines.length + ' Integrated Systems)';
  targetBuyer = matchedBundle.targetBuyer;
  standaloneKes = matchedBundle.individualKes;
  finalKes = matchedBundle.bundleKes;
  monthlyKes = matchedBundle.monthlyKes;
  savingsKes = matchedBundle.savingsKes;
  scopeLines = matchedBundle.engines.map(slug => {
    const p = Object.values(hub.projects || {}).find(x => x.slug === slug);
    const t = p?.catalog?.title || slug;
    const s = p?.catalog?.summary || 'Full Kenyan B2B operations, M-Pesa Daraja C2B reconciliation & CSV audit exports.';
    return { name: t, slug, port: p?.prodPort || 'N/A', summary: s };
  });
} else {
  const proj = Object.values(hub.projects || {}).find(x => x.slug === query || (x.catalog?.title || '').toLowerCase().includes(query));
  if (!proj) {
    console.error('No engine or bundle matched "' + query + '". Run `node proposal-cli.mjs` with no args to list options.');
    process.exit(1);
  }
  const c = proj.catalog || {};
  itemTitle = c.title || proj.slug;
  itemType = c.hotBadge || 'Self-Hosted Commercial Engine';
  targetBuyer = c.buyer || 'Kenyan Enterprises & SMEs';
  standaloneKes = Number(c.priceKes || 45000);
  finalKes = standaloneKes;
  monthlyKes = Number(c.monthlyKes || 5500);
  scopeLines = [{
    name: itemTitle,
    slug: proj.slug,
    port: proj.prodPort || 5000,
    summary: c.summary || 'Zero-dependency Node.js deployment with M-Pesa Daraja C2B/STK hooks and KRA audit export.'
  }];
}

const safeSlug = clientName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const baseName = quoteRef + '-' + safeSlug;

const md = [
  '# COMMERCIAL SOFTWARE PROPOSAL & QUOTATION',
  '',
  '- **Quote Reference:** `' + quoteRef + '`',
  '- **Date Issued:** ' + today + ' (Valid for 21 Days)',
  '- **Prepared For:** **' + clientName + '** (Attn: ' + contactPerson + ')',
  '- **Prepared By:** NEXUS FORGE — Kenya B2B Enterprise Systems',
  '- **Solution Package:** **' + itemTitle + '** (' + itemType + ')',
  '',
  '---',
  '',
  '## 1. Executive Scope & Included Modules',
  'Designed specifically for **' + targetBuyer + '**, this self-hosted deployment eliminates recurring foreign-currency SaaS lock-in while providing native M-Pesa Daraja C2B/STK reconciliation and audit-ready CSV exports.',
  '',
  ...scopeLines.map((m, idx) => (idx + 1) + '. **' + m.name + '** (`' + m.slug + '`, Default Port `' + m.port + '`): ' + m.summary),
  '',
  '## 2. Commercial Investment Options (KES)',
  '',
  '| Licensing Model | One-Time License (KES) | Ongoing Subscription (KES) | Ownership & SLA Terms |',
  '| :--- | ---: | ---: | :--- |',
  '| **Option A: Perpetual Self-Hosted License** | **KES ' + finalKes.toLocaleString() + '** | KES 0 / month | Full source/binary deployment on client VPS or on-premise server + 90-day priority onboarding. |',
  '| **Option B: Managed Monthly SaaS** | KES 0 | **KES ' + monthlyKes.toLocaleString() + ' / month** | Hosted cloud instance, automated daily backups (`suite-ops`), & continuous updates. |',
  ...(savingsKes > 0 ? ['', '> **Bundle Advantage:** Standalone value KES ' + standaloneKes.toLocaleString() + ' — **You save KES ' + savingsKes.toLocaleString() + ' (25% multi-engine discount)** with Option A.'] : []),
  '',
  '## 3. Delivery Timeline & Acceptance',
  '- **Day 1–2:** Server provisioning, HMAC commercial license activation, & M-Pesa Daraja C2B/STK webhook configuration.',
  '- **Day 3–4:** Historical CSV ledger import, staff role training, & automated backup verification.',
  '- **Day 5:** Production sign-off & handover.'
].join(String.fromCharCode(10)) + String.fromCharCode(10);

const html = [
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>' + quoteRef + ' — ' + clientName + '</title>',
  '<style>',
  'body{font-family:system-ui,-apple-system,sans-serif;color:#0f172a;max-width:860px;margin:32px auto;padding:0 24px;line-height:1.55}',
  '.hdr{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #0f172a;padding-bottom:16px;margin-bottom:24px}',
  '.tag{background:#0f172a;color:#38bdf8;padding:4px 10px;border-radius:6px;font-size:12px;font-weight:700;display:inline-block}',
  'table{width:100%;border-collapse:collapse;margin:16px 0}',
  'th,td{border:1px solid #cbd5e1;padding:12px;text-align:left}',
  'th{background:#f1f5f9}',
  '.save{background:#ecfdf5;border-left:4px solid #059669;padding:12px 16px;margin:16px 0;font-weight:600;color:#065f46}',
  '@media print{body{margin:0}}',
  '</style></head><body>',
  '<div class="hdr"><div><div class="tag">NEXUS FORGE KENYA B2B</div><h1 style="margin:8px 0 4px">Commercial Software Proposal</h1><div style="color:#475569">Prepared for <b>' + clientName + '</b> (' + contactPerson + ')</div></div>',
  '<div style="text-align:right;font-size:14px"><div><b>Quote #:</b> ' + quoteRef + '</div><div><b>Date:</b> ' + today + '</div><div><b>Validity:</b> 21 Days</div></div></div>',
  '<h2>1. Solution Overview: ' + itemTitle + '</h2>',
  '<p>Tailored for <b>' + targetBuyer + '</b>. Zero-dependency Node.js architecture with native M-Pesa Daraja C2B reconciliation, atomic JSON ledgers, and one-click CSV audit exports.</p>',
  '<ul>' + scopeLines.map(m => '<li><b>' + m.name + '</b> (<code>' + m.slug + '</code>): ' + m.summary + '</li>').join('') + '</ul>',
  '<h2>2. Investment Summary (KES)</h2>',
  '<table><thead><tr><th>Licensing Tier</th><th>Upfront Fee</th><th>Recurring Fee</th><th>Included Deliverables</th></tr></thead><tbody>',
  '<tr><td><b>Perpetual Self-Hosted License</b></td><td><b>KES ' + finalKes.toLocaleString() + '</b></td><td>KES 0 / mo</td><td>On-premise/VPS install, commercial license key, M-Pesa webhook setup & 90-day support</td></tr>',
  '<tr><td><b>Managed Cloud Subscription</b></td><td>KES 0</td><td><b>KES ' + monthlyKes.toLocaleString() + ' / mo</b></td><td>Managed hosting, automated daily backups & continuous feature upgrades</td></tr>',
  '</tbody></table>',
  ...(savingsKes > 0 ? ['<div class="save">Bundle Savings Applied: Standalone value KES ' + standaloneKes.toLocaleString() + ' — You save KES ' + savingsKes.toLocaleString() + ' (25% discount).</div>'] : []),
  '<h2>3. Implementation Schedule</h2>',
  '<p><b>Days 1–2:</b> Environment setup & M-Pesa Daraja integration &bull; <b>Days 3–4:</b> Data migration & team onboarding &bull; <b>Day 5:</b> Go-live sign-off.</p>',
  '</body></html>'
].join(String.fromCharCode(10));

const mdPath = path.join(OUT_DIR, baseName + '.md');
const htmlPath = path.join(OUT_DIR, baseName + '.html');
fs.writeFileSync(mdPath, md);
fs.writeFileSync(htmlPath, html);
console.log('[PROPOSAL GENERATED]\n  Markdown: ' + mdPath + '\n  Printable HTML/PDF: ' + htmlPath);
