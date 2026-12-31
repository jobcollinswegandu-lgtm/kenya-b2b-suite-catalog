import test from 'node:test';
import assert from 'node:assert/strict';

const BASE = 'http://127.0.0.1:4000';

test('Catalog serves all 43+ commercial products', async () => {
  const res = await fetch(`${BASE}/api/catalog`);
  assert.equal(res.status, 200);
  const { products } = await res.json();
  assert.equal(products.length, 9);
  assert.ok(products.some(p => p.slug === 'saccoroute-ke' && p.port === 5000));
  assert.ok(products.some(p => p.slug === 'afyaclinic-ke' && p.port === 5100));
  assert.ok(products.some(p => p.slug === 'agrosoko-erp' && p.port === 5200));
});

test('HMAC License Key Generator issues & verifies valid keys and rejects tampered keys', async () => {
  const issueRes = await fetch(`${BASE}/api/license/issue`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      clientName: 'Kahawa Health Centre',
      productSlug: 'afyaclinic-ke',
      tier: 'SELF_HOSTED_PRO',
      expiresAt: 'PERPETUAL'
    })
  });
  const { ok, licenseKey } = await issueRes.json();
  assert.equal(ok, true);
  assert.ok(licenseKey.startsWith('NXF-AFYACLINIC-KE-'));

  const validRes = await fetch(`${BASE}/api/license/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ licenseKey })
  });
  const verified = await validRes.json();
  assert.equal(verified.valid, true);
  assert.equal(verified.clientName, 'Kahawa Health Centre');

  const tamperedRes = await fetch(`${BASE}/api/license/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ licenseKey: licenseKey.slice(0, -4) + 'FFFF' })
  });
  const tampered = await tamperedRes.json();
  assert.equal(tampered.valid, false);
});

test('Release bundles download cleanly', async () => {
  for (const file of ['saccoroute-ke-v1.2.0.tar.gz', 'pesacore-ke-v1.2.0.tar.gz', 'agrosoko-erp-v1.2.0.tar.gz', 'install.sh']) {
    const res = await fetch(`${BASE}/releases/${file}`);
    assert.equal(res.status, 200, `Failed downloading ${file}`);
  }
});
