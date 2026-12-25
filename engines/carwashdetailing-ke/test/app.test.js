import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
process.env.NODE_ENV = 'test';
process.env.DATA_FILE = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "carwashdetailing-ke-")), 't.json');
const { createApp } = await import('../src/server.js');
test("CarWashDetailing KE", async () => {
  const srv = createApp(); await new Promise(r => srv.listen(0, '127.0.0.1', r));
  try {
    const base = 'http://127.0.0.1:' + srv.address().port;
    assert.equal((await fetch(base + '/health').then(r => r.json())).ok, true);
    assert.equal((await fetch(base + '/api/records', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ member: 'KE Client', type: 'Test', amount: 25000, ref: 'R1' }) }).then(r => r.json())).ok, true);
    assert.ok((await fetch(base + '/api/export/csv').then(r => r.text())).includes('KE Client'));
  } finally { srv.close(); }
});