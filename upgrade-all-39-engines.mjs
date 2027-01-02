import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ENGINES_DIR = path.resolve('engines');
const RELEASES_DIR = path.resolve('releases');
const GUARD_SRC = fs.readFileSync(path.join(ENGINES_DIR, 'saccocore-cbs/src/nexus-license-guard.js'), 'utf8');

const slugs = fs.readdirSync(ENGINES_DIR).filter((d) =>
  fs.statSync(path.join(ENGINES_DIR, d)).isDirectory()
).sort();

console.log(`Upgrading ${slugs.length} engines to v1.2.0...`);

for (const slug of slugs) {
  const dir = path.join(ENGINES_DIR, slug);
  const pkgPath = path.join(dir, 'package.json');
  const srvPath = path.join(dir, 'src/server.js');
  const htmlPath = path.join(dir, 'public/index.html');
  const installPath = path.join(dir, 'install.sh');

  const oldSrv = fs.readFileSync(srvPath, 'utf8');
  const portMatch = oldSrv.match(/PORT\s*\|\|\s*(\d+)/);
  const titleMatch = oldSrv.match(/console\.log\(["'`](.+?)\s+running/);
  const port = portMatch ? portMatch[1] : '8300';
  const title = titleMatch ? titleMatch[1] : slug;

  // 1. Update package.json to v1.2.0
  if (fs.existsSync(pkgPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    pkg.version = '1.2.0';
    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
  }

  // 2. Write NexusLicenseGuard
  fs.writeFileSync(path.join(dir, 'src/nexus-license-guard.js'), GUARD_SRC);

  // 3. Upgrade src/server.js with /api/health, /api/license/status, /api/license/activate
  const newSrv = `import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStore } from './store.js';
import { NexusLicenseGuard } from './nexus-license-guard.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE_DIR = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT || ${port});
const store = createStore(path.join(BASE_DIR, 'data'));
const licenseGuard = new NexusLicenseGuard({
  productSlug: '${slug}',
  licenseFile: path.join(BASE_DIR, 'config', 'license.json')
});
const indexHtml = fs.readFileSync(path.join(BASE_DIR, 'public/index.html'), 'utf8');

function parseBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => { raw += chunk; });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
    });
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

export function createAppServer() {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');

    if (req.method === 'GET' && (url.pathname === '/health' || url.pathname === '/api/health')) {
      return sendJson(res, 200, {
        ok: true,
        status: 'ok',
        service: '${slug}',
        engine: '${slug}',
        version: '1.2.0',
        port: PORT
      });
    }

    if (req.method === 'GET' && url.pathname === '/api/license/status') {
      return sendJson(res, 200, await licenseGuard.getStatus());
    }

    if (req.method === 'POST' && url.pathname === '/api/license/activate') {
      const body = await parseBody(req);
      const result = await licenseGuard.activate(body.licenseKey);
      return sendJson(res, result.ok ? 200 : 400, result);
    }

    if (req.method === 'GET' && url.pathname === '/api/state') {
      const license = await licenseGuard.getStatus();
      return sendJson(res, 200, { ...store.getState(), license });
    }

    if (req.method === 'POST' && url.pathname === '/api/records') {
      const body = await parseBody(req);
      const created = store.addRecord(body);
      return sendJson(res, 201, { ok: true, record: created });
    }

    if (req.method === 'POST' && url.pathname === '/api/mpesa/c2b-callback') {
      const body = await parseBody(req);
      const settled = store.recordMpesaCallback(body);
      return sendJson(res, 200, { ResultCode: 0, ResultDesc: 'Accepted', settled });
    }

    if (req.method === 'GET' && url.pathname === '/api/export/csv') {
      res.writeHead(200, {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="${slug}-audit-export.csv"'
      });
      return res.end(store.toCsv());
    }

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(indexHtml);
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  createAppServer().listen(PORT, () => {
    console.log(\`${title} v1.2.0 running on http://localhost:\${PORT}\`);
  });
}
`;
  fs.writeFileSync(srvPath, newSrv);

  // 4. Inject License Activation bar into public/index.html if not already present
  if (fs.existsSync(htmlPath)) {
    let html = fs.readFileSync(htmlPath, 'utf8');
    if (!html.includes('/api/license/activate')) {
      const licBar = `<div class="row" style="background:#111827;padding:12px;border-radius:10px;border:1px solid #1f2937;align-items:center">
  <input id="licKeyInput" placeholder="Paste NXF-... license key to activate" style="flex:1;min-width:240px" />
  <button type="button" onclick="activateLic()">Activate License</button>
</div>
<script>
async function activateLic(){
  const licenseKey=document.getElementById('licKeyInput').value.trim();
  if(!licenseKey)return;
  const r=await fetch('/api/license/activate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({licenseKey})});
  const d=await r.json();
  alert(d.ok?'Activated: '+d.clientName+' ('+d.tier+')':'Error: '+(d.reason||'Invalid key'));
  if(typeof Load==='function')Load();
}
</script>\n</body>`;
      html = html.replace('</body>', licBar);
      fs.writeFileSync(htmlPath, html);
    }
  }

  // 5. Ensure install.sh runs tests cleanly
  const installSh = `#!/usr/bin/env bash
set -euo pipefail
mkdir -p data config
echo "[${slug}] Running v1.2.0 verification suite..."
node --test tests/*.test.js
echo "[${slug}] Verification passed."
`;
  fs.writeFileSync(installPath, installSh, { mode: 0o755 });

  // 6. Package v1.2.0.tar.gz into releases/
  const tarOut = path.join(RELEASES_DIR, `${slug}-v1.2.0.tar.gz`);
  execFileSync('tar', [
    '--exclude=node_modules',
    '--exclude=.git',
    '--exclude=data/*.json',
    '--exclude=config/license.json',
    '-czf',
    tarOut,
    '-C',
    ENGINES_DIR,
    slug
  ]);
}

// 7. Regenerate SHA256SUMS.txt for all v1.2.0 tarballs
execFileSync('bash', ['-c', 'cd releases && sha256sum *-v1.2.0.tar.gz > SHA256SUMS.txt']);
console.log(`Packaged ${slugs.length} v1.2.0 tarballs and updated releases/SHA256SUMS.txt!`);
