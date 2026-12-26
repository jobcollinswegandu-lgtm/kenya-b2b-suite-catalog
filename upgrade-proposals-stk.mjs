import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = path.resolve(process.env.HOME, 'kenya-b2b-suite-catalog');
const cliPath = path.join(ROOT, 'proposal-cli.mjs');
let code = fs.readFileSync(cliPath, 'utf8');

if (!code.includes('M-Pesa Express STK')) {
  const stkMd = [
    "'## 3. Instant M-Pesa & Bank Settlement Instructions',",
    "'- **M-Pesa Paybill / Till:** `522522` &bull; **Account Ref:** `' + quoteRef + '`',",
    "'- **One-Click STK Checkout Link:** `http://localhost:4000/?pay=' + quoteRef + '&amount=' + finalKes + '`',",
    "'- **License Delivery:** Instant HMAC commercial license key + `.tar.gz` release bundle issued automatically upon webhook confirmation.',",
    "''"
  ].join('\n  ');

  const stkHtml = [
    "'<h2>3. Instant M-Pesa Express STK & Settlement</h2>',",
    "'<div style=\"background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:16px;margin:14px 0\">' +",
    "'<div><b>M-Pesa Paybill:</b> <code>522522</code> &nbsp;|&nbsp; <b>Account Number:</b> <code>' + quoteRef + '</code></div>' +",
    "'<div style=\"margin-top:8px\"><a href=\"http://localhost:4000/?pay=' + quoteRef + '&amount=' + finalKes + '\" style=\"display:inline-block;background:#059669;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:700\">Pay KES ' + finalKes.toLocaleString() + ' via M-Pesa STK Push</a></div>' +",
    "'</div>',"
  ].join('\n  ');

  code = code.replace("'## 3. Delivery Timeline & Acceptance',", stkMd + "\n  '## 4. Delivery Timeline & Acceptance',");
  code = code.replace("'<h2>3. Implementation Schedule</h2>',", stkHtml + "\n  '<h2>4. Implementation Schedule</h2>',");
  fs.writeFileSync(cliPath, code);
  console.log('[UPGRADED] Added M-Pesa STK checkout links to proposal-cli.mjs');
}

const sampleQuotes = [
  ['BUNDLE-HEALTH-MAX', 'Neema Level 4 Specialist Hospital', 'Hospital Administrator'],
  ['BUNDLE-AGRI-FACTORY', 'Karatina Farmers Cooperative Society', 'Factory General Manager'],
  ['BUNDLE-EDU-INSTITUTE', 'Rift Valley Technical & TVET Institute', 'Principal / Registrar']
];

for (const [pkg, client, role] of sampleQuotes) {
  execSync('node "' + cliPath + '" "' + pkg + '" "' + client + '" "' + role + '"', { cwd: ROOT, stdio: 'inherit' });
}
