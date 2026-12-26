import fs from 'node:fs';
import path from 'node:path';

const CAT_ROOT = path.resolve(process.env.HOME, 'kenya-b2b-suite-catalog');
const HUB_ROOT = path.resolve(process.env.HOME, 'control-hub');

// 1. Copy bundles.json & all release tarballs to ~/control-hub
fs.copyFileSync(path.join(CAT_ROOT, 'bundles.json'), path.join(HUB_ROOT, 'bundles.json'));
const catRel = path.join(CAT_ROOT, 'releases');
const hubRel = path.join(HUB_ROOT, 'releases');
fs.mkdirSync(hubRel, { recursive: true });
let copied = 0;
for (const f of fs.readdirSync(catRel)) {
  if (f.endsWith('.tar.gz')) {
    fs.copyFileSync(path.join(catRel, f), path.join(hubRel, f));
    copied++;
  }
}
console.log('[SYNCED RELEASES] Copied ' + copied + ' release tarballs + bundles.json into ~/control-hub');

// 2. Merge new institutional flagships into ~/control-hub/control-hub.json safely
const catHub = JSON.parse(fs.readFileSync(path.join(CAT_ROOT, 'control-hub.json'), 'utf8'));
const liveHubPath = path.join(HUB_ROOT, 'control-hub.json');
fs.copyFileSync(liveHubPath, liveHubPath + '.pre-47.bak');
const liveHub = JSON.parse(fs.readFileSync(liveHubPath, 'utf8'));
liveHub.projects = liveHub.projects || {};

let added = 0;
for (const [k, v] of Object.entries(catHub.projects || {})) {
  if (!liveHub.projects[k]) {
    liveHub.projects[k] = v;
    added++;
  }
}
liveHub.nextTestPort = Math.max(liveHub.nextTestPort || 4167, catHub.nextTestPort || 4167);
liveHub.nextProdPort = Math.max(liveHub.nextProdPort || 5167, catHub.nextProdPort || 5167);
fs.writeFileSync(liveHubPath, JSON.stringify(liveHub, null, 2));
console.log('[SYNCED HUB JSON] Added ' + added + ' new projects (Total: ' + Object.keys(liveHub.projects).length + ')');

// 3. Inject GET /api/bundles into ~/control-hub/server.js
const srvPath = path.join(HUB_ROOT, 'server.js');
let srv = fs.readFileSync(srvPath, 'utf8');
if (!srv.includes('/api/bundles')) {
  fs.copyFileSync(srvPath, srvPath + '.pre-bundles.bak');
  const routeSnippet = [
    "const { pathname } = url;",
    "    if (req.method === 'GET' && pathname === '/api/bundles') {",
    "      const bFile = path.join(workspaceDir, 'bundles.json');",
    "      const data = fs.existsSync(bFile) ? JSON.parse(fs.readFileSync(bFile, 'utf8')) : { bundles: [] };",
    "      return sendJson(res, 200, data);",
    "    }"
  ].join('\n');
  srv = srv.replace('const { pathname } = url;', routeSnippet);
  fs.writeFileSync(srvPath, srv);
  console.log('[PATCHED SERVER] Added GET /api/bundles to ~/control-hub/server.js');
}

// 4. Inject Industry Bundle Packs banner into ~/control-hub/public/index.html
const htmlPath = path.join(HUB_ROOT, 'public/index.html');
let html = fs.readFileSync(htmlPath, 'utf8');
if (!html.includes('nxf-bundles-bar')) {
  fs.copyFileSync(htmlPath, htmlPath + '.pre-bundles.bak');
  const widget = [
    '<section id="nxf-bundles-bar" style="max-width:1380px;margin:14px auto;padding:14px 18px;background:#0f172a;border:1px solid #1e293b;border-radius:12px;color:#f8fafc;font-family:system-ui,sans-serif">',
    '  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">',
    '    <div><strong style="color:#38bdf8">NEXUS FORGE Enterprise Bundles (25% Multi-Engine Savings)</strong> <span style="color:#94a3b8;font-size:13px">&bull; 47 Total Engines &bull; Institutional Flagships Live on :8300–:8600</span></div>',
    '    <button id="nxf-toggle-bundles" type="button" style="background:#2563eb;color:#fff;border:none;padding:6px 12px;border-radius:8px;font-weight:600;cursor:pointer">Show / Hide 5 Bundle Packs</button>',
    '  </div>',
    '  <div id="nxf-bundles-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-top:12px"></div>',
    '</section>',
    '<script>',
    '(async function(){',
    '  try {',
    '    const r = await fetch("/api/bundles"); const d = await r.json();',
    '    const g = document.getElementById("nxf-bundles-grid");',
    '    document.getElementById("nxf-toggle-bundles").onclick = () => { g.style.display = g.style.display === "none" ? "grid" : "none"; };',
    '    g.innerHTML = (d.bundles || []).map(b =>',
    '      "<div style=\\"background:#111827;border:1px solid #334155;border-radius:10px;padding:12px\\">" +',
    '      "<div style=\\"font-weight:700;color:#f8fafc;font-size:14px\\">" + b.name + "</div>" +',
    '      "<div style=\\"color:#4ade80;font-weight:800;font-size:16px;margin:4px 0\\">KES " + Number(b.bundleKes).toLocaleString() + " <span style=\\"font-size:11px;color:#94a3b8;font-weight:400\\">(Save " + Number(b.savingsKes).toLocaleString() + ")</span></div>" +',
    '      "<div style=\\"color:#94a3b8;font-size:12px\\">" + b.engines.join(" + ") + "</div>" +',
    '      "</div>"',
    '    ).join("");',
    '  } catch(e) {}',
    '})();',
    '</script>',
    '</body>'
  ].join('\n');
  html = html.replace('</body>', widget);
  fs.writeFileSync(htmlPath, html);
  console.log('[PATCHED UI] Added 5 Industry Bundle Packs showcase to ~/control-hub/public/index.html');
}
