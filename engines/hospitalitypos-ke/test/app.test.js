import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
process.env.NODE_ENV = 'test';
process.env.DATA_FILE = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "hospitalitypos-ke-")), 'test.json');
const { createApp } = await import('../src/server.js');
test("HospitalityPOS KE full API suite", async () => {
  const srv = createApp();
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  try {
    const base = 'http://127.0.0.1:' + srv.address().port;
    const h = await fetch(base + '/health').then(r => r.json()); assert.equal(h.ok, true);
    const st1 = await fetch(base + '/api/state').then(r => r.json()); assert.ok(st1.records.length >= 2);
    const post = await fetch(base + '/api/records', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ member: 'Test Client KE', type: 'Enterprise Test', amount: 50000, ref: 'REF-01' }) }).then(r => r.json()); assert.equal(post.ok, true);
    const csv = await fetch(base + '/api/export/csv').then(r => r.text()); assert.ok(csv.includes('Test Client KE'));
  } finally { srv.close(); }
});