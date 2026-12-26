import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';

const ROOT = path.resolve(process.env.HOME, 'kenya-b2b-suite-catalog');
const HUB_PATH = path.join(ROOT, 'control-hub.json');
const SECRET = process.env.NEXUS_LICENSE_SECRET || 'nexus-forge-kenya-b2b-2026-master-key';

const hub = JSON.parse(fs.readFileSync(HUB_PATH, 'utf8'));
const b2bProjects = Object.values(hub.projects || {})
  .filter(p => p.category === '01-Kenya-B2B-Suite' || fs.existsSync(path.join(ROOT, 'engines', p.slug)))
  .sort((a, b) => (a.prodPort || 9999) - (b.prodPort || 9999));

function makeKey(slug, tier) {
  const upper = slug.toUpperCase();
  const token = crypto.createHmac('sha256', SECRET).update(upper + ':' + tier + ':DEMO').digest('hex').slice(0, 12).toUpperCase();
  return 'NXF-' + upper + '-' + tier + '-' + token;
}

// 1. Write master-47-demo-keys.csv
const csvLines = ['Slug,Product_Name,Port,Price_KES,Monthly_KES,Badge,Demo_Key_Pro,Archive_File'];
for (const p of b2bProjects) {
  const c = p.catalog || {};
  const title = c.title || p.slug;
  const price = c.priceKes || 45000;
  const monthly = c.monthlyKes || 5500;
  const badge = c.hotBadge || 'READY';
  const key = makeKey(p.slug, 'SELF_HOSTED_PRO');
  const archive = p.slug + '-v1.0.0.tar.gz';
  csvLines.push([p.slug, title, p.prodPort, price, monthly, badge, key, archive].map(v => '"' + String(v).replaceAll('"', '""') + '"').join(','));
}
fs.writeFileSync(path.join(ROOT, 'master-47-demo-keys.csv'), csvLines.join(String.fromCharCode(10)) + String.fromCharCode(10));
console.log('[SYNCED] master-47-demo-keys.csv (' + b2bProjects.length + ' engines)');

// 2. Write CATALOG-47-SUITE.md
const mdLines = [
  '# NEXUS FORGE — Kenya B2B Enterprise & SME Software Suite (' + b2bProjects.length + ' Engines)',
  '',
  'Zero-dependency Node.js self-hosted applications with HMAC-SHA256 licensing, M-Pesa Daraja C2B/STK hooks, and CSV audit exports.',
  '',
  '| Port | Engine | Slug | Target Buyer | Self-Hosted (KES) | Monthly (KES) | Tier |',
  '| :--- | :--- | :--- | :--- | ---: | ---: | :--- |'
];
for (const p of b2bProjects) {
  const c = p.catalog || {};
  mdLines.push('| `' + p.prodPort + '` | **' + (c.title || p.slug) + '** | `' + p.slug + '` | ' + (c.buyer || 'Kenyan SMEs & Enterprises') + ' | ' + Number(c.priceKes || 45000).toLocaleString() + ' | ' + Number(c.monthlyKes || 5500).toLocaleString() + ' | ' + (c.hotBadge || 'STANDARD') + ' |');
}
fs.writeFileSync(path.join(ROOT, 'CATALOG-47-SUITE.md'), mdLines.join(String.fromCharCode(10)) + String.fromCharCode(10));
console.log('[SYNCED] CATALOG-47-SUITE.md');

// 3. Rebuild portal & docs if scripts exist
for (const script of ['build-portal.mjs', 'generate-docs.mjs']) {
  const sp = path.join(ROOT, script);
  if (fs.existsSync(sp)) {
    try {
      execSync('node "' + sp + '"', { cwd: ROOT, stdio: 'inherit' });
    } catch (e) {
      console.log('[WARN] ' + script + ' exited with warning:', e.message);
    }
  }
}
