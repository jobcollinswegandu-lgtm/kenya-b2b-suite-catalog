import test from 'node:test';
import assert from 'node:assert/strict';
import { createAppServer } from '../src/server.js';
test("CoffeeTea Factory ERP smoke test", async () => {
  const srv = createAppServer();
  await new Promise(r => srv.listen(0, r));
  const port = srv.address().port;
  const base = 'http://127.0.0.1:' + port;
  const h = await (await fetch(base + '/health')).json();
  assert.equal(h.ok, true);
  const post = await (await fetch(base + '/api/records', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ref: 'TEST-001', type: 'Institutional Audit', amount: 25000 }) })).json();
  assert.equal(post.ok, true);
  const mpesa = await (await fetch(base + '/api/mpesa/c2b-callback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ TransAmount: 10000, BillRefNumber: 'TEST-MPESA' }) })).json();
  assert.equal(mpesa.ResultCode, 0);
  srv.close();
});