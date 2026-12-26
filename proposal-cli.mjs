import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HUB_PATH = path.join(__dirname, 'control-hub.json');
const BUNDLES_PATH = path.join(__dirname, 'bundles.json');
const OUT_DIR = path.join(__dirname, 'proposals');

const query = (process.argv[2] || '').trim().toLowerCase();
const clientName = (process.argv[3] || 'Valued Enterprise Client').trim();
const contactPerson = (process.argv[4] || 'Managing Director').trim();

const hub = JSON.parse(fs.readFileSync(HUB_PATH, 'utf8'));
const bundlesData = fs.existsSync(BUNDLES_PATH) ? JSON.parse(fs.readFileSync(BUNDLES_PATH, 'utf8')).bundles : [];

if (!query) {
  console.log('Usage: node proposal-cli.mjs <slug-or-bundle> "<Client Name>" ["<Role>"]');
  process.exit(0);
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const today = new Date().toISOString().slice(0, 10);
const quoteRef = 'NXF-' + today.replaceAll('-', '') + '-' + Math.floor(100 + Math.random() * 899);

let itemTitle = '', itemType = '', targetBuyer = '', scopeLines = [];
let standaloneKes = 0, finalKes = 0, monthlyKes = 0, savingsKes = 0;

const matchedBundle = bundlesData.find(b => b.id.toLowerCase() === query || b.name.toLowerCase().includes(query));
if (matchedBundle) {
  itemTitle = matchedBundle.name;
  itemType = 'Multi-Engine Industry Bundle (' + matchedBundle.engines.length + ' Systems)';
  targetBuyer = matchedBundle.targetBuyer;
  standaloneKes = matchedBundle.individualKes;
  finalKes = matchedBundle.bundleKes;
  monthlyKes = matchedBundle.monthlyKes;
  savingsKes = matchedBundle.savingsKes;
  scopeLines = matchedBundle.engines.map(slug => {
    const p = Object.values(hub.projects || {}).find(x => x.slug === slug);
    return { name: p?.catalog?.title || slug, slug, summary: p?.catalog?.summary || 'Kenyan B2B operations & M-Pesa Daraja reconciliation.' };
  });
} else {
  const proj = Object.values(hub.projects || {}).find(x => x.slug === query || (x.catalog?.title || '').toLowerCase().includes(query));
  if (!proj) { console.error('No match for: ' + query); process.exit(1); }
  const c = proj.catalog || {};
  itemTitle = c.title || proj.slug;
  itemType = c.hotBadge || 'Self-Hosted Commercial Engine';
  targetBuyer = c.buyer || 'Kenyan Enterprises & SMEs';
  standaloneKes = Number(c.priceKes || 45000);
  finalKes = standaloneKes;
  monthlyKes = Number(c.monthlyKes || 5500);
  scopeLines = [{ name: itemTitle, slug: proj.slug, summary: c.summary || 'Zero-dependency Node.js deployment with M-Pesa Daraja C2B & KRA audit export.' }];
}

const safeSlug = clientName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const outBase = path.join(OUT_DIR, quoteRef + '-' + safeSlug);

const md = [
  '# COMMERCIAL SOFTWARE PROPOSAL (KES)',
  '- **Quote Ref:** `' + quoteRef + '` | **Date:** ' + today,
  '- **Prepared For:** **' + clientName + '** (' + contactPerson + ')',
  '- **Solution:** **' + itemTitle + '** (' + itemType + ')',
  '## Scope',
  ...scopeLines.map((m, i) => (i + 1) + '. **' + m.name + '** (`' + m.slug + '`): ' + m.summary),
  '## Investment Summary (KES)',
  '- **Perpetual Self-Hosted License:** **KES ' + finalKes.toLocaleString() + '**' + (savingsKes ? ' *(Saves KES ' + savingsKes.toLocaleString() + ' — 25% Bundle Discount)*' : ''),
  '- **Managed Cloud SaaS:** **KES ' + monthlyKes.toLocaleString() + ' / month**',
  '- **Instant M-Pesa Express STK:** Paybill `522522` | Account `' + quoteRef + '` | `http://localhost:4000/?pay=' + quoteRef + '&amount=' + finalKes + '`'
].join(String.fromCharCode(10)) + String.fromCharCode(10);

const html = [
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>' + quoteRef + ' — ' + clientName + '</title>',
  '<style>body{font-family:system-ui,sans-serif;color:#0f172a;max-width:860px;margin:32px auto;padding:0 24px;line-height:1.55}.hdr{display:flex;justify-content:space-between;border-bottom:3px solid #0f172a;padding-bottom:16px;margin-bottom:24px}.tag{background:#0f172a;color:#38bdf8;padding:4px 10px;border-radius:6px;font-size:12px;font-weight:700;display:inline-block}table{width:100%;border-collapse:collapse;margin:16px 0}th,td{border:1px solid #cbd5e1;padding:12px;text-align:left}th{background:#f1f5f9}.save{background:#ecfdf5;border-left:4px solid #059669;padding:12px 16px;margin:16px 0;font-weight:600;color:#065f46}</style></head><body>',
  '<div class="hdr"><div><div class="tag">NEXUS FORGE KENYA B2B</div><h1 style="margin:8px 0 4px">Commercial Software Proposal</h1><div style="color:#475569">Prepared for <b>' + clientName + '</b> (' + contactPerson + ')</div></div><div style="text-align:right;font-size:14px"><div><b>Quote #:</b> ' + quoteRef + '</div><div><b>Date:</b> ' + today + '</div></div></div>',
  '<h2>1. Solution Overview: ' + itemTitle + '</h2><p>Designed for <b>' + targetBuyer + '</b> with native M-Pesa Daraja C2B reconciliation and CSV audit exports.</p>',
  '<ul>' + scopeLines.map(m => '<li><b>' + m.name + '</b> (<code>' + m.slug + '</code>): ' + m.summary + '</li>').join('') + '</ul>',
  '<h2>2. Commercial Investment (KES)</h2><table><thead><tr><th>Tier</th><th>Upfront</th><th>Recurring</th><th>Deliverables</th></tr></thead><tbody>',
  '<tr><td><b>Perpetual Self-Hosted License</b></td><td><b>KES ' + finalKes.toLocaleString() + '</b></td><td>KES 0 / mo</td><td>On-premise/VPS deployment, NXF license key & 90-day onboarding</td></tr>',
  '<tr><td><b>Managed Cloud Subscription</b></td><td>KES 0</td><td><b>KES ' + monthlyKes.toLocaleString() + ' / mo</b></td><td>Managed hosting, automated daily backups & updates</td></tr></tbody></table>',
  ...(savingsKes ? ['<div class="save">25% Multi-Engine Bundle Savings: Standalone KES ' + standaloneKes.toLocaleString() + ' — You save KES ' + savingsKes.toLocaleString() + '.</div>'] : []),
  '<h2>3. M-Pesa Express STK Settlement</h2><p>Paybill <code>522522</code> &bull; Account <code>' + quoteRef + '</code> &bull; <a href="http://localhost:4000/?pay=' + quoteRef + '&amount=' + finalKes + '" style="background:#059669;color:#fff;padding:8px 14px;border-radius:6px;text-decoration:none;font-weight:700">Pay KES ' + finalKes.toLocaleString() + ' via M-Pesa STK</a></p></body></html>'
].join(String.fromCharCode(10));

fs.writeFileSync(outBase + '.md', md);
fs.writeFileSync(outBase + '.html', html);
console.log('[KENYA PROPOSAL] ' + outBase + '.md + .html (KES ' + finalKes.toLocaleString() + ')');
