import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStore } from './store.js';
import { NexusLicenseGuard } from './nexus-license-guard.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE_DIR = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT || 8400);
const store = createStore(path.join(BASE_DIR, 'data'));
const licenseGuard = new NexusLicenseGuard({
  productSlug: 'hospitalerp-afyamax',
  licenseFile: path.join(BASE_DIR, 'config', 'license.json')
});
const indexHtml = fs.readFileSync(path.join(BASE_DIR, 'public/index.html'), 'utf8');

function parseBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => { raw += chunk; });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
    });
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

export function createAppServer() {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');

    if (req.method === 'GET' && (url.pathname === '/health' || url.pathname === '/api/health')) {
      return sendJson(res, 200, {
        ok: true,
        status: 'ok',
        service: 'hospitalerp-afyamax',
        engine: 'hospitalerp-afyamax',
        version: '1.2.0',
        port: PORT
      });
    }

    if (req.method === 'GET' && url.pathname === '/api/license/status') {
      return sendJson(res, 200, await licenseGuard.getStatus());
    }

    if (req.method === 'POST' && url.pathname === '/api/license/activate') {
      const body = await parseBody(req);
      const result = await licenseGuard.activate(body.licenseKey);
      return sendJson(res, result.ok ? 200 : 400, result);
    }

    if (req.method === 'GET' && url.pathname === '/api/state') {
      const license = await licenseGuard.getStatus();
      return sendJson(res, 200, { ...store.getState(), license });
    }

    if (req.method === 'POST' && url.pathname === '/api/records') {
      const body = await parseBody(req);
      const created = store.addRecord(body);
      return sendJson(res, 201, { ok: true, record: created });
    }

    if (req.method === 'POST' && url.pathname === '/api/mpesa/c2b-callback') {
      const body = await parseBody(req);
      const settled = store.recordMpesaCallback(body);
      return sendJson(res, 200, { ResultCode: 0, ResultDesc: 'Accepted', settled });
    }

    if (req.method === 'GET' && url.pathname === '/api/export/csv') {
      res.writeHead(200, {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="hospitalerp-afyamax-audit-export.csv"'
      });
      return res.end(store.toCsv());
    }

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(indexHtml);
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  createAppServer().listen(PORT, () => {
    console.log(`HospitalERP AfyaMax" + ' v1.2.0 running on http://localhost:${PORT}`);
  });
}
