import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(process.env.HOME, 'kenya-b2b-suite-catalog');
fs.mkdirSync(path.join(ROOT, 'backups'), { recursive: true });

// 1. Create Industry Bundle Packs (bundles.json + BUNDLES-KENYA-B2B.md)
const BUNDLES = [
  {
    id: 'BUNDLE-HEALTH-MAX',
    name: 'AfyaMax Healthcare & Diagnostics Pack',
    targetBuyer: 'Level 4/5 Hospitals, Polyclinics, Diagnostic Labs & Retail Pharmacies',
    engines: ['hospitalerp-afyamax', 'dawavault-ke', 'labmedics-ke', 'opticare-ke'],
    individualKes: 300000,
    bundleKes: 225000,
    monthlyKes: 28000,
    savingsKes: 75000
  },
  {
    id: 'BUNDLE-FINANCE-SACCO',
    name: 'SaccoCore Banking & Lending Suite',
    targetBuyer: 'Deposit-Taking SACCOs, Chamas, Microfinance & Credit Institutions',
    engines: ['saccocore-cbs', 'saccodividend-ke', 'chamaledger-ke', 'microlend-ke'],
    individualKes: 280000,
    bundleKes: 210000,
    monthlyKes: 26000,
    savingsKes: 70000
  },
  {
    id: 'BUNDLE-AGRI-FACTORY',
    name: 'AgriFactory & Cold-Chain Export Pack',
    targetBuyer: 'Coffee/Tea Cooperatives, Agro-Processors, Cold Storage & Vet Distributors',
    engines: ['coffeetea-factory', 'coldchain-agro-ke', 'vetagrovet-ke', 'butcherycold-ke'],
    individualKes: 270000,
    bundleKes: 199000,
    monthlyKes: 24500,
    savingsKes: 71000
  },
  {
    id: 'BUNDLE-EDU-INSTITUTE',
    name: 'ElimuCampus University & TVET Pack',
    targetBuyer: 'Universities, TVET Colleges, Technical Academies & Driving Schools',
    engines: ['unicollege-erp', 'drivingschool-ke', 'printstudio-ke', 'ispwifibill-ke'],
    individualKes: 260000,
    bundleKes: 190000,
    monthlyKes: 22500,
    savingsKes: 70000
  },
  {
    id: 'BUNDLE-FLEET-LOGISTICS',
    name: 'Safari & Fleet Operations Command Pack',
    targetBuyer: 'Courier Networks, Clearing Agents, Fuel Stations, Garages & Tour Operators',
    engines: ['mzigotrack-ke', 'clearanceport-ke', 'mafutafleet-ke', 'garageauto-ke', 'toursafari-ke'],
    individualKes: 225000,
    bundleKes: 165000,
    monthlyKes: 19500,
    savingsKes: 60000
  }
];

fs.writeFileSync(path.join(ROOT, 'bundles.json'), JSON.stringify({ generatedAt: new Date().toISOString(), bundles: BUNDLES }, null, 2) + String.fromCharCode(10));

const md = [
  '# NEXUS FORGE — Kenya B2B Industry Bundle Packs (25% Multi-Engine Savings)',
  '',
  'Self-hosted enterprise & SME bundle tiers with unified HMAC licensing, M-Pesa Daraja C2B reconciliation, and automated backup CLI.',
  '',
  '| Bundle Pack | Included Engines | Target Institutions | Standalone (KES) | Bundle Price (KES) | You Save (KES) |',
  '| :--- | :--- | :--- | ---: | ---: | ---: |'
];
for (const b of BUNDLES) {
  md.push('| **' + b.name + '** | `' + b.engines.join('`, `') + '` | ' + b.targetBuyer + ' | ' + b.individualKes.toLocaleString() + ' | **' + b.bundleKes.toLocaleString() + '** | ' + b.savingsKes.toLocaleString() + ' |');
}
fs.writeFileSync(path.join(ROOT, 'BUNDLES-KENYA-B2B.md'), md.join(String.fromCharCode(10)) + String.fromCharCode(10));

// 2. Create Suite-Wide Automated Backup & Health Monitor CLI (suite-ops.mjs)
const cliLines = [
  "import fs from 'node:fs';",
  "import path from 'node:path';",
  "import { execSync } from 'node:child_process';",
  "import { fileURLToPath } from 'node:url';",
  "",
  "const __dirname = path.dirname(fileURLToPath(import.meta.url));",
  "const ENGINES_DIR = path.join(__dirname, 'engines');",
  "const BACKUPS_DIR = path.join(__dirname, 'backups');",
  "const HUB_PATH = path.join(__dirname, 'control-hub.json');",
  "",
  "const cmd = process.argv[2] || 'health';",
  "",
  "async function checkHealth() {",
  "  const hub = fs.existsSync(HUB_PATH) ? JSON.parse(fs.readFileSync(HUB_PATH, 'utf8')) : { projects: {} };",
  "  const targets = Object.values(hub.projects || {}).filter(p => p && p.prodPort && fs.existsSync(path.join(ENGINES_DIR, p.slug || '')));",
  "  let online = 0;",
  "  for (const t of targets.sort((a, b) => a.prodPort - b.prodPort)) {",
  "    try {",
  "      const ctrl = new AbortController();",
  "      const timer = setTimeout(() => ctrl.abort(), 600);",
  "      const res = await fetch('http://127.0.0.1:' + t.prodPort + '/health', { signal: ctrl.signal });",
  "      clearTimeout(timer);",
  "      if (res.ok) {",
  "        online++;",
  "        console.log('[ONLINE]  :' + t.prodPort + '  ' + t.slug);",
  "      }",
  "    } catch {}",
  "  }",
  "  console.log('\\nSummary: ' + online + '/' + targets.length + ' engines currently online.');",
  "}",
  "",
  "function runBackup() {",
  "  fs.mkdirSync(BACKUPS_DIR, { recursive: true });",
  "  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);",
  "  const out = path.join(BACKUPS_DIR, 'kenya-b2b-data-' + stamp + '.tar.gz');",
  "  execSync('tar -czf \"' + out + '\" -C \"' + __dirname + '\" --wildcards \"engines/*/data\"');",
  "  const size = fs.statSync(out).size;",
  "  console.log('[BACKUP CREATED] ' + out + ' (' + size + ' bytes)');",
  "}",
  "",
  "function runRestore(archiveArg) {",
  "  if (!archiveArg) {",
  "    console.error('Usage: node suite-ops.mjs restore <path-to-backup.tar.gz>');",
  "    process.exit(1);",
  "  }",
  "  const resolved = path.resolve(archiveArg);",
  "  if (!fs.existsSync(resolved)) {",
  "    console.error('Backup file not found: ' + resolved);",
  "    process.exit(1);",
  "  }",
  "  execSync('tar -xzf \"' + resolved + '\" -C \"' + __dirname + '\"');",
  "  console.log('[RESTORED] Tenant ledgers restored from ' + resolved);",
  "}",
  "",
  "if (cmd === 'health') await checkHealth();",
  "else if (cmd === 'backup') runBackup();",
  "else if (cmd === 'restore') runRestore(process.argv[3]);",
  "else console.log('Commands: node suite-ops.mjs [health | backup | restore <file>]');"
];
fs.writeFileSync(path.join(ROOT, 'suite-ops.mjs'), cliLines.join(String.fromCharCode(10)) + String.fromCharCode(10));
console.log('[CREATED] bundles.json, BUNDLES-KENYA-B2B.md, and suite-ops.mjs');
