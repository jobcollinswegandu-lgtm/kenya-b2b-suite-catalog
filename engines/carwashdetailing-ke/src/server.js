import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStore } from './store.js';
import { checkLicense } from './license-guard.js';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE_DIR = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT || 5000);
const store = createStore(path.join(BASE_DIR, 'data'));
const indexHtml = fs.readFileSync(path.join(BASE_DIR, 'public/index.html'), 'utf8');
function parseBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', chunk => { raw += chunk; });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
    });
  });
}
export function createAppServer() {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const license = checkLicense(BASE_DIR);
    if (req.method === 'GET' && url.pathname === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ ok: true, engine: "carwashdetailing-ke", port: PORT, license }));
    }
    if (req.method === 'GET' && url.pathname === '/api/state') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ ...store.getState(), license }));
    }
    if (req.method === 'POST' && url.pathname === '/api/records') {
      const body = await parseBody(req);
      const created = store.addRecord(body);
      res.writeHead(201, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ ok: true, record: created }));
    }
    if (req.method === 'POST' && url.pathname === '/api/mpesa/c2b-callback') {
      const body = await parseBody(req);
      const settled = store.recordMpesaCallback(body);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ ResultCode: 0, ResultDesc: 'Accepted', settled }));
    }
    if (req.method === 'GET' && url.pathname === '/api/export/csv') {
      res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="carwashdetailing-ke-audit-export.csv"' });
      return res.end(store.toCsv());
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(indexHtml);
  });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  createAppServer().listen(PORT, () => {
    console.log("Carwashdetailing KE" + ' running on http://localhost:' + PORT);
  });
}