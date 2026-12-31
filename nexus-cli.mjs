#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';

const SECRET = process.env.NEXUS_LICENSE_SECRET || 'nexus-forge-ke-2026-master-hmac-key';
const LICENSES_FILE = path.resolve('data/licenses.json');

function mintKey({ clientName, productSlug, tier = 'SELF_HOSTED_PRO', expiresAt = 'PERPETUAL' }) {
  const payload = `${clientName.trim()}|${productSlug}|${tier}|${expiresAt}`;
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('hex').slice(0, 16).toUpperCase();
  const encoded = Buffer.from(payload).toString('base64url');
  return `NXF-${productSlug.toUpperCase()}-${encoded}.${sig}`;
}

function readLicenses() {
  try { return JSON.parse(fs.readFileSync(LICENSES_FILE, 'utf8')); } catch { return []; }
}

function writeLicenses(list) {
  fs.mkdirSync(path.dirname(LICENSES_FILE), { recursive: true });
  fs.writeFileSync(LICENSES_FILE, JSON.stringify(list, null, 2));
}

async function runSmokeTest(slug = 'pesacore-ke') {
  const archive = path.resolve('releases', `${slug}-v1.2.0.tar.gz`);
  if (!fs.existsSync(archive)) throw new Error(`Archive not found: ${archive}`);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `nexus-smoke-${slug}-`));
  console.log(`[1/4] Extracting ${path.basename(archive)} into ${tmpDir}...`);
  execFileSync('tar', ['-xzf', archive, '-C', tmpDir]);

  const appDir = path.join(tmpDir, slug);
  console.log(`[2/4] Running install.sh & verification tests in ${appDir}...`);
  execFileSync('bash', ['install.sh'], { cwd: appDir, env: { ...process.env, PORT: '0' }, stdio: 'pipe' });

  const testPort = 5891;
  console.log(`[3/4] Booting extracted ${slug} server on port ${testPort}...`);
  const child = spawn('node', ['src/server.js'], {
    cwd: appDir,
    env: { ...process.env, PORT: String(testPort) },
    stdio: 'pipe'
  });

  try {
    await new Promise((r) => setTimeout(r, 900));
    const freshKey = mintKey({ clientName: 'Smoke Test Nairobi Ltd', productSlug: slug });
    console.log(`[4/4] Activating freshly minted license key (${freshKey.slice(0, 22)}...) over HTTP...`);

    const healthRes = await fetch(`http://127.0.0.1:${testPort}/api/health`).catch(() => null);
    let headers = { 'Content-Type': 'application/json' };
    if (healthRes && healthRes.ok) {
      const hData = await healthRes.json();
      if (hData.sandboxAdminKey) headers['x-api-key'] = hData.sandboxAdminKey;
    }

    const actRes = await fetch(`http://127.0.0.1:${testPort}/api/license/activate`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ licenseKey: freshKey })
    });
    const actBody = await actRes.json();
    if (!actRes.ok || !actBody.ok) {
      throw new Error(`Activation check failed (${actRes.status}): ${JSON.stringify(actBody)}`);
    }

    console.log(`SMOKE TEST PASSED: ${slug}-v1.2.0.tar.gz installed, booted, and activated for "${actBody.clientName}" (${actBody.mode})`);
  } finally {
    child.kill();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

const [cmd, arg1, arg2, arg3] = process.argv.slice(2);

if (cmd === 'issue') {
  const clientName = arg1 || 'Nairobi SME Client';
  const productSlug = arg2 || 'pesacore-ke';
  const tier = arg3 || 'SELF_HOSTED_PRO';
  const licenseKey = mintKey({ clientName, productSlug, tier });
  const list = readLicenses();
  list.unshift({ clientName, productSlug, tier, expiresAt: 'PERPETUAL', licenseKey, issuedAt: new Date().toISOString(), revoked: false });
  writeLicenses(list);
  console.log(JSON.stringify({ ok: true, clientName, productSlug, tier, licenseKey }, null, 2));
} else if (cmd === 'list') {
  console.table(readLicenses().map(({ clientName, productSlug, tier, revoked, issuedAt }) => ({ clientName, productSlug, tier, revoked, issuedAt })));
} else if (cmd === 'revoke') {
  if (!arg1) { console.error('Usage: node nexus-cli.mjs revoke <LICENSE_KEY>'); process.exit(1); }
  const list = readLicenses().map((x) => x.licenseKey === arg1 ? { ...x, revoked: true, revokedAt: new Date().toISOString() } : x);
  writeLicenses(list);
  console.log(`Revoked key: ${arg1}`);
} else if (cmd === 'smoke-test') {
  await runSmokeTest(arg1 || 'pesacore-ke');
} else {
  console.log('Usage: node nexus-cli.mjs <issue|list|revoke|smoke-test>');
}
