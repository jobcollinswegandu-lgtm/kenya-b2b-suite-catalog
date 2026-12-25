#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SECRET = process.env.NEXUS_LICENSE_SECRET || 'nexus-forge-kenya-b2b-2026-master-key';
const LEDGER_PATH = path.join(__dirname, 'data', 'issued-licenses.json');

const VALID_SLUGS = [
  "pesatax-etims",
  "pesapayroll-ke",
  "kejaledger",
  "dukastock-ke",
  "chamavault-ke",
  "shulefees-ke",
  "saccoroute-ke",
  "afyaclinic-ke",
  "agrosoko-erp",
  "mjenzisite-ke",
  "mzigotrack-ke",
  "visimapay-ke",
  "dawavault-ke",
  "chamaledger-ke",
  "wakilicase-ke",
  "mafutafleet-ke",
  "bimabroker-ke",
  "hospitalitypos-ke",
  "microlend-ke",
  "coldchain-agro-ke",
  "clearanceport-ke",
  "labmedics-ke",
  "opticare-ke",
  "vetagrovet-ke",
  "garageauto-ke",
  "carwashdetailing-ke",
  "salonspapro-ke",
  "gympulse-ke",
  "dobidryclean-ke",
  "bakerymill-ke",
  "butcherycold-ke",
  "gascylinder-ke",
  "solarpaygo-ke",
  "ispwifibill-ke",
  "guardpatrol-ke",
  "eventtenthire-ke",
  "printstudio-ke",
  "toursafari-ke",
  "drivingschool-ke",
  "estatehoa-ke",
  "wasterecycle-ke",
  "saccodividend-ke",
  "tenderbid-ke"
];

function loadLedger() {
  fs.mkdirSync(path.dirname(LEDGER_PATH), { recursive: true });
  if (!fs.existsSync(LEDGER_PATH)) return { issued: [] };
  return JSON.parse(fs.readFileSync(LEDGER_PATH, 'utf8'));
}

function saveLedger(data) {
  const tmp = LEDGER_PATH + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, LEDGER_PATH);
}

function signKey(slug, tier, serial, client) {
  const slugTag = slug.toUpperCase();
  const tierTag = tier.toUpperCase().replace(/[^A-Z0-9_]/g, '_');
  const payload = `${slugTag}:${tierTag}:${serial}:${client}`;
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('hex').slice(0, 8).toUpperCase();
  return `NXF-${slugTag}-${tierTag}-${serial}-${sig}`;
}

function verifyKey(key, client = '') {
  const parts = String(key || '').trim().split('-');
  if (parts.length < 5 || parts[0] !== 'NXF') {
    return { valid: false, reason: 'Invalid NXF key structure' };
  }
  const sig = parts[parts.length - 1];
  const serial = parts[parts.length - 2];
  const tier = parts[parts.length - 3];
  const slug = parts.slice(1, parts.length - 3).join('-');
  if (client) {
    const expected = signKey(slug, tier, serial, client).split('-').pop();
    if (sig !== expected) return { valid: false, reason: 'HMAC signature mismatch for client' };
  }
  return { valid: true, slug: slug.toLowerCase(), tier, serial, sig };
}

function parseArgs(argv) {
  const opts = { cmd: argv[2] || 'help', slug: '', tier: 'PRO', count: 1, client: 'Walk-In Enterprise Client', amountKes: 0, out: '' };
  for (let i = 3; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--slug') opts.slug = argv[++i];
    else if (a === '--tier') opts.tier = argv[++i];
    else if (a === '--count') opts.count = Math.max(1, Number(argv[++i] || 1));
    else if (a === '--client') opts.client = argv[++i];
    else if (a === '--kes') opts.amountKes = Number(argv[++i] || 0);
    else if (a === '--out') opts.out = argv[++i];
    else if (a === '--key') opts.key = argv[++i];
  }
  return opts;
}

const opts = parseArgs(process.argv);

if (opts.cmd === 'list-slugs') {
  console.log('Available Kenya B2B Suite Slugs (' + VALID_SLUGS.length + '):');
  VALID_SLUGS.forEach((s, idx) => console.log(`  ${String(idx + 1).padStart(2, '0')}. ${s}`));
  process.exit(0);
}

if (opts.cmd === 'verify') {
  const res = verifyKey(opts.key, opts.client === 'Walk-In Enterprise Client' ? '' : opts.client);
  console.log(JSON.stringify(res, null, 2));
  process.exit(res.valid ? 0 : 1);
}

if (opts.cmd === 'issue') {
  if (!opts.slug) {
    console.error('❌ Error: --slug is required (e.g. --slug wakilicase-ke or --slug all)');
    process.exit(1);
  }
  const targets = opts.slug === 'all' ? VALID_SLUGS : [opts.slug.toLowerCase()];
  for (const t of targets) {
    if (!VALID_SLUGS.includes(t)) {
      console.error(`❌ Unknown slug "${t}". Run: node license-cli.mjs list-slugs`);
      process.exit(1);
    }
  }

  const ledger = loadLedger();
  const batch = [];
  const dateTag = new Date().toISOString().slice(0, 10).replace(/-/g, '');

  for (const slug of targets) {
    for (let i = 0; i < opts.count; i++) {
      const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
      const serial = `${dateTag}${rand}`;
      const key = signKey(slug, opts.tier, serial, opts.client);
      const entry = {
        key,
        slug,
        tier: opts.tier.toUpperCase(),
        client: opts.client,
        amountKes: opts.amountKes,
        issuedAt: new Date().toISOString()
      };
      ledger.issued.unshift(entry);
      batch.push(entry);
    }
  }

  saveLedger(ledger);

  console.log(`\n🔑 ISSUED ${batch.length} NEXUS FORGE LICENSE KEY(S)`);
  console.log('========================================================================');
  batch.forEach(b => {
    console.log(`${b.key}  |  ${b.slug}  |  Client: ${b.client}`);
  });
  console.log('========================================================================');
  console.log(`📒 Saved to ${LEDGER_PATH}`);

  if (opts.out) {
    const outPath = path.resolve(opts.out);
    if (opts.out.endsWith('.csv')) {
      const csv = ['Key,Slug,Tier,Client,Amount_KES,Issued_At', ...batch.map(b =>
        [b.key, b.slug, b.tier, JSON.stringify(b.client), b.amountKes, b.issuedAt].join(',')
      )].join('\n');
      fs.writeFileSync(outPath, csv);
    } else if (batch.length === 1) {
      fs.writeFileSync(outPath, batch[0].key + '\n');
    } else {
      fs.writeFileSync(outPath, JSON.stringify(batch, null, 2));
    }
    console.log(`💾 Exported batch to ${outPath}`);
  }
  process.exit(0);
}

console.log(`
NEXUS FORGE — Bulk License Key Generator CLI (21 Kenya B2B Engines)

Usage:
  node license-cli.mjs list-slugs
  node license-cli.mjs issue --slug wakilicase-ke --tier PRO --client "Kamau & Co Advocates" --kes 40000
  node license-cli.mjs issue --slug mafutafleet-ke --tier ENTERPRISE --count 5 --client "TotalEnergies Dealer" --out keys.csv
  node license-cli.mjs issue --slug all --tier DEMO --client "Sales Demo Pack" --out demo-keys.csv
  node license-cli.mjs verify --key NXF-WAKILICASE-KE-PRO-20261225A1B2-9F8E7D6C --client "Kamau & Co Advocates"
`);
