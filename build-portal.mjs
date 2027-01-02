import fs from 'node:fs';

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>NEXUS FORGE — Kenya B2B Commercial Software Catalog</title>
  <style>
    :root { --bg:#080c14; --card:#101724; --border:#1e293b; --muted:#94a3b8; --accent:#22c55e; }
    body { margin:0; font-family:system-ui,-apple-system,sans-serif; background:var(--bg); color:#f8fafc; padding:28px; }
    .wrap { max-width:1240px; margin:0 auto; }
    header { display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border); padding-bottom:18px; margin-bottom:24px; flex-wrap:wrap; gap:12px; }
    .grid { display:grid; grid-template-columns:repeat(3, 1fr); gap:18px; }
    .card { background:var(--card); border:1px solid var(--border); border-radius:12px; padding:18px; display:flex; flex-direction:column; justify-content:space-between; }
    .top { display:flex; justify-content:space-between; align-items:center; font-size:.72rem; letter-spacing:.04em; margin-bottom:10px; }
    .cat { color:#38bdf8; font-weight:700; }
    .st { padding:3px 8px; border-radius:999px; font-weight:700; }
    .ON { background:#064e3b; color:#6ee7b7; }
    .OFF { background:#1e293b; color:#94a3b8; }
    h3 { margin:0 0 8px; font-size:1.18rem; }
    p { margin:0 0 16px; color:var(--muted); font-size:.86rem; line-height:1.45; }
    .price { color:#fbbf24; font-weight:700; font-size:.85rem; margin-bottom:12px; }
    .btns { display:flex; gap:10px; }
    .open-btn, .btn { flex:1; text-align:center; padding:9px 12px; border-radius:8px; font-weight:700; font-size:.83rem; cursor:pointer; text-decoration:none; border:none; }
    .open-btn { background:var(--accent); color:#052e16; }
    .dl-btn { background:#1e293b; color:#e2e8f0; }
    .lic-box { margin-top:28px; background:var(--card); border:1px solid var(--border); border-radius:12px; padding:20px; }
    .lic-row { display:grid; grid-template-columns:2fr 1.5fr 1.2fr 1.2fr auto; gap:10px; margin-top:12px; }
    input, select { background:#0b1120; border:1px solid #334155; color:#fff; padding:9px 12px; border-radius:8px; font-size:.85rem; }
    .out-key { margin-top:12px; padding:10px 14px; background:#052e16; border:1px solid #166534; color:#86efac; border-radius:8px; font-family:monospace; font-size:.85rem; word-break:break-all; display:none; }
    @media(max-width:960px){ .grid{grid-template-columns:repeat(2,1fr);} .lic-row{grid-template-columns:1fr;} }
    @media(max-width:620px){ .grid{grid-template-columns:1fr;} }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <h2 style="margin:0 0 4px;">NEXUS FORGE — Kenya B2B SaaS &amp; Self-Hosted Catalog</h2>
        <div style="color:var(--muted);font-size:.85rem;">Zero-dependency Node.js engines • M-Pesa Daraja &amp; KRA iTax Ready • Docker &amp; VPS Packaged</div>
      </div>
      <div style="color:#4ade80;font-weight:700;font-size:.92rem;">43 Commercial Products Ready</div>
    </header>
    <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin:14px 0;padding:12px;background:#0f172a;border:1px solid #1e293b;border-radius:10px;">
    <input id="searchBox" oninput="filterCards()" placeholder="Search products (M-Pesa, KRA eTIMS, ERP, Sacco, POS)..." style="flex:1;min-width:240px;padding:8px 12px;border-radius:6px;border:1px solid #334155;background:#020617;color:#f8fafc;" />
    <div id="auditBadge" style="font-size:.85rem;color:#38bdf8;font-weight:600;">Auditing suite...</div>
    <button type="button" onclick="backupSuite()" style="padding:8px 12px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#f8fafc;cursor:pointer;">Snapshot Suite</button><a href="/releases/SHA256SUMS.txt" target="_blank" style="padding:8px 12px;border-radius:6px;border:1px solid #334155;background:#020617;color:#34d399;text-decoration:none;font-size:.85rem;">SHA256 Manifest</a>
  </div>
  <div id="grid" class="grid"></div>

<section style="margin:18px 0;padding:16px;background:#0f172a;border:1px solid #1e293b;border-radius:10px;">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
    <h2 style="margin:0;font-size:1.05rem;color:#f8fafc;">Issued Client Licenses &amp; Revocation Control</h2>
    <button type="button" onclick="loadLicenses()" style="padding:6px 12px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#38bdf8;cursor:pointer;font-size:.8rem;">Refresh Ledger</button>
  </div>
  <div style="overflow-x:auto;">
    <table style="width:100%;border-collapse:collapse;font-size:.82rem;color:#cbd5e1;">
      <thead>
        <tr style="border-bottom:1px solid #1e293b;text-align:left;color:#94a3b8;">
          <th style="padding:8px;">Client</th>
          <th style="padding:8px;">Product</th>
          <th style="padding:8px;">Tier</th>
          <th style="padding:8px;">License Key</th>
          <th style="padding:8px;">Status</th>
          <th style="padding:8px;">Actions</th>
        </tr>
      </thead>
      <tbody id="licenseLedgerBody">
        <tr><td colspan="6" style="padding:10px;color:#64748b;">Loading issued licenses...</td></tr>
      </tbody>
    </table>
  </div>
</section>

    <section style="margin-top:20px;background:#0f172a;border:1px solid #1e293b;border-radius:12px;padding:18px;">
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
      <div>
        <h3 style="margin:0;color:#f8fafc;">Fleet Health Telemetry & One-Click Snapshot Backup</h3>
        <span id="fleetSummary" style="color:#94a3b8;font-size:.82rem;">Polling live engine fleet...</span>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" onclick="loadFleetStatus()" style="padding:7px 12px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#38bdf8;cursor:pointer;font-size:.82rem;">Refresh Fleet</button>
        <button type="button" id="backupAllBtn" onclick="triggerFleetBackup()" style="padding:7px 14px;border-radius:6px;border:1px solid #059669;background:#065f46;color:#ecfdf5;cursor:pointer;font-size:.82rem;font-weight:600;">Backup All 43 Engines</button>
      </div>
    </div>
    <div id="backupStatusBanner" style="display:none;margin-bottom:12px;padding:10px 12px;border-radius:8px;background:#064e3b;border:1px solid #10b981;color:#d1fae5;font-size:.82rem;"></div>
    <div id="fleetChips" style="display:flex;flex-wrap:wrap;gap:6px;max-height:130px;overflow-y:auto;"></div>
  </section>

  <div class="lic-box">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h3 style="margin:0;">Commercial HMAC-SHA256 License Key Issuer</h3>
        <span style="color:var(--muted);font-size:.8rem;">Instant Buyer Activation Key Generator</span>
      </div>
      <div class="lic-row">
        <input id="clientName" placeholder="Buyer Business Name (e.g. MetroStar Sacco)" />
        <select id="productSlug"></select>
        <select id="tier">
          <option value="SELF_HOSTED_PRO">Self-Hosted Perpetual</option>
          <option value="SAAS_MONTHLY">SaaS Monthly Plan</option>
          <option value="ENTERPRISE_MULTI">Enterprise Multi-Branch</option>
        </select>
        <input id="expiresAt" value="PERPETUAL" placeholder="PERPETUAL or YYYY-MM-DD" />
        <button class="open-btn" type="button" onclick="issueKey()">Generate Key</button>
      </div>
      <div id="keyOut" class="out-key"></div>
    </div>
  </div>
  <script>
    const h = (t, a, c) => "<" + t + (a ? " " + a : "") + ">" + (c ?? "") + "</" + t + ">";
    async function render() {
      const res = await fetch("/api/catalog");
      const { products } = await res.json();
      document.getElementById("grid").innerHTML = products.map((p) =>
        h("div", 'class="card"',
          h("div", "",
            h("div", 'class="top"', h("span", 'class="cat"', p.category) + h("span", 'class="st ' + (p.online ? "ON" : "OFF") + '"', p.online ? "● LIVE :" + p.port : "○ STANDBY :" + p.port)) +
            h("h3", "", p.name) +
      h("p", "", p.summary) + h("div", 'style="font-size:.78rem;margin:6px 0;display:flex;gap:10px;"', '<a href="https://github.com' + p.slug + '" target="_blank" style="color:#58a6ff;">GitHub</a> <a href="https://gitlab.com' + p.slug + '" target="_blank" style="color:#fb923c;">GitLab</a> <a href="/releases/' + p.slug + '-v1.2.0.tar.gz" style="color:#34d399;font-weight:600;">Download v1.2.0</a>')
          ) +
          h("div", "",
            h("div", 'class="price"', p.priceKes) +
            h("div", 'class="btns"',
              h("button", 'type="button" class="open-btn" data-launch="' + p.slug + '"', p.online ? "Open Live App ↗" : "Launch & Open ↗") +
              h("a", 'class="btn dl-btn" href="/releases/' + p.archive + '"', "TAR.GZ (" + p.sizeKb + " KB)")
            )
          )
        )
      ).join("");
      const sel = document.getElementById("productSlug");
      if (!sel.options.length) {
        sel.innerHTML = products.map((p) => '<option value="' + p.slug + '">' + p.name + '</option>').join("");
      }
    }
    async function issueKey() {
      const res = await fetch("/api/license/issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName: document.getElementById("clientName").value || "Nairobi Client Ltd",
          productSlug: document.getElementById("productSlug").value,
          tier: document.getElementById("tier").value,
          expiresAt: document.getElementById("expiresAt").value || "PERPETUAL"
        })
      });
      const data = await res.json();
      const box = document.getElementById("keyOut");
      box.style.display = "block";
      box.textContent = "ISSUED LICENSE KEY: " + data.licenseKey;
  if (typeof loadLicenses === "function") loadLicenses();
    }
    document.addEventListener("DOMContentLoaded", () => {
      document.getElementById("grid").addEventListener("click", async (e) => {
        const btn = e.target.closest("[data-launch]");
        if (!btn) return;
        const slug = btn.getAttribute("data-launch");
        const res = await fetch("/api/launch/" + slug, { method: "POST" });
        const data = await res.json();
        if (data.url) window.open(data.url, "_blank");
        setTimeout(render, 600);
      });
      async function loadAudit() {
    try {
      const r = await fetch("/api/suite/audit");
      const d = await r.json();
      document.getElementById("auditBadge").textContent = "Suite Readiness: " + d.readyCount + "/" + d.totalEngines + " Engines (" + d.scorePct + "%)";
    } catch {}
  }
  function filterCards() {
    const q = document.getElementById("searchBox").value.toLowerCase();
    for (const card of document.querySelectorAll("#grid .card")) {
      card.style.display = card.textContent.toLowerCase().includes(q) ? "" : "none";
    }
  }
  async function stopApp(slug) { await fetch("/api/fleet/stop/" + slug, { method: "POST" }); setTimeout(render, 400); }
  async function backupSuite() {
    const r = await fetch("/api/suite/backup-all", { method: "POST" });
    if (r.ok) {
      const d = await r.json();
      alert("Nexus Suite Snapshot saved (" + d.filesCopied + " core files)");
    }
  }
  render();
  loadAudit();

  async function loadLicenses() {
  try {
    const r = await fetch("/api/licenses");
    const d = await r.json();
    const tbody = document.getElementById("licenseLedgerBody");
    const list = d.licenses || [];
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="6" style="padding:10px;color:#64748b;">No licenses issued yet. Use the form above to mint your first client key.</td></tr>';
      return;
    }
    tbody.innerHTML = list.map((item) => {
      const badge = item.revoked
        ? '<span style="color:#f87171;font-weight:600;">REVOKED</span>'
        : '<span style="color:#34d399;font-weight:600;">ACTIVE</span>';
      const revokeBtn = item.revoked
        ? ''
        : '<button type="button" onclick="revokeLicense(\\'' + item.licenseKey + '\\')" style="margin-left:6px;padding:4px 8px;border-radius:4px;border:1px solid #991b1b;background:#7f1d1d;color:#fecaca;cursor:pointer;">Revoke</button>';
      return '<tr style="border-bottom:1px solid #1e293b;">' +
        '<td style="padding:8px;">' + item.clientName + '</td>' +
        '<td style="padding:8px;"><code>' + item.productSlug + '</code></td>' +
        '<td style="padding:8px;">' + item.tier + '</td>' +
        '<td style="padding:8px;font-family:monospace;">' + item.licenseKey.slice(0, 18) + '...</td>' +
        '<td style="padding:8px;">' + badge + '</td>' +
        '<td style="padding:8px;"><button type="button" onclick="navigator.clipboard.writeText(\\'' + item.licenseKey + '\\')" style="padding:4px 8px;border-radius:4px;border:1px solid #334155;background:#1e293b;color:#f8fafc;cursor:pointer;">Copy</button>' + revokeBtn + '</td>' +
      '</tr>';
    }).join("");
  } catch {}
}
async function revokeLicense(licenseKey) {
    await fetch("/api/license/revoke", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ licenseKey }) });
    loadLicenses();
  }
  loadLicenses();
  
    });
  
async function loadFleetStatus() {
  try {
    const [catRes, fleetRes] = await Promise.all([
      fetch("/api/catalog"),
      fetch("/api/fleet/status")
    ]);
    const catData = await catRes.json();
    const fleetData = await fleetRes.json();
    const runningMap = new Map((fleetData.running || []).map((r) => [r.slug, r]));
    const products = catData.products || [];
    const onlineCount = products.filter((p) => p.online || runningMap.has(p.slug)).length;

    const sum = document.getElementById("fleetSummary");
    if (sum) sum.textContent = "Live Telemetry: " + onlineCount + " / " + products.length + " engines online (" + runningMap.size + " hub-managed PIDs)";

    const box = document.getElementById("fleetChips");
    if (box) {
      box.innerHTML = products.map((p) => {
        const proc = runningMap.get(p.slug);
        const isUp = Boolean(p.online || proc);
        const dot = isUp ? "#10b981" : "#64748b";
        const bg = isUp ? "rgba(16,185,129,0.12)" : "rgba(15,23,42,0.8)";
        const stopHtml = proc
          ? ' <button type="button" onclick="stopFleetEngine(\\'' + p.slug + '\\')" title="Stop PID ' + proc.pid + '" style="margin-left:4px;padding:1px 5px;border-radius:4px;border:1px solid #991b1b;background:#7f1d1d;color:#fecaca;font-size:.68rem;cursor:pointer;">Stop</button>'
          : '';
        return '<span style="display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:999px;font-size:.76rem;background:' + bg + ';border:1px solid #1e293b;color:#e2e8f0;">' +
          '<span style="width:7px;height:7px;border-radius:50%;background:' + dot + ';"></span>' +
          p.slug + ' <span style="color:#94a3b8;">:' + p.port + '</span>' + stopHtml + '</span>';
      }).join("");
    }
  } catch {}
}

async function stopFleetEngine(slug) {
  await fetch("/api/fleet/stop/" + slug, { method: "POST" });
  loadFleetStatus();
}

async function triggerFleetBackup() {
  const btn = document.getElementById("backupAllBtn");
  const banner = document.getElementById("backupStatusBanner");
  if (btn) { btn.disabled = true; btn.textContent = "Creating Snapshots..."; }
  try {
    const r = await fetch("/api/suite/backup-all", { method: "POST" });
    const d = await r.json();
    if (banner) {
      banner.style.display = "block";
      banner.textContent = d.ok
        ? "Snapshot Complete: Copied " + d.filesCopied + " hub state files into " + d.backupDir + " at " + new Date(d.createdAt).toLocaleTimeString()
        : "Backup failed: " + (d.error || "Unknown error");
    }
  } catch (e) {
    if (banner) { banner.style.display = "block"; banner.textContent = "Backup error: " + e.message; }
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = "Backup All 43 Engines"; }
  }
}

loadFleetStatus();
setInterval(loadFleetStatus, 15000);
</script>
</body>
</html>`;

fs.writeFileSync('public/index.html', html);
console.log('Generated 41-Product Master Catalog + HMAC License Key UI');
