import fs from 'node:fs';
import path from 'node:path';
const SEED = [
  {
    "id": "SAC-1001",
    "ref": "M-0412 • Grace Wanjiku",
    "type": "BOSA Deposit + Check-Off",
    "amount": 48500,
    "status": "POSTED",
    "meta": "SASRA Core Capital Tier-1 • M-Pesa C2B RKL92X81"
  },
  {
    "id": "SAC-1002",
    "ref": "LN-882 • Peter Kamau",
    "type": "Development Loan (3x Shares)",
    "amount": 450000,
    "status": "APPROVED",
    "meta": "12% p.a. Reducing Balance • 2 Guarantors Verified"
  },
  {
    "id": "SAC-1003",
    "ref": "FOSA-209 • Faith Mutua",
    "type": "FOSA Salary Advance STK",
    "amount": 35000,
    "status": "DISBURSED",
    "meta": "Instant B2C M-Pesa • 10% Excise & Fee Deducted"
  }
];
export function createStore(dataDir) {
  fs.mkdirSync(dataDir, { recursive: true });
  const file = path.join(dataDir, 'ledger.json');
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify({ records: SEED, mpesaHooks: [] }, null, 2));
  }
  const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  const write = (next) => {
    const tmp = file + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(next, null, 2));
    fs.renameSync(tmp, file);
  };
  return {
    getState() {
      const db = read();
      const totalKes = db.records.reduce((s, r) => s + Number(r.amount || 0), 0);
      return {
        engine: "saccocore-cbs",
        name: "SaccoCore CBS",
        count: db.records.length,
        totalKes,
        records: db.records,
        mpesaHooks: db.mpesaHooks
      };
    },
    addRecord(input) {
      const db = read();
      const rec = {
        id: 'SAC-' + (1000 + db.records.length + 1),
        ref: String(input.ref || 'Walk-in Institutional Entry'),
        type: String(input.type || 'Standard Posting'),
        amount: Number(input.amount || 0),
        status: String(input.status || 'POSTED'),
        meta: String(input.meta || 'M-Pesa Daraja C2B / eTIMS Synced • ' + new Date().toISOString().slice(0, 10))
      };
      db.records.unshift(rec);
      write(db);
      return rec;
    },
    recordMpesaCallback(payload) {
      const db = read();
      const entry = {
        transId: payload.TransID || 'RKL' + Date.now().toString().slice(-7),
        amount: Number(payload.TransAmount || 0),
        msisdn: payload.MSISDN || '254700000000',
        accountRef: payload.BillRefNumber || 'INST-001',
        receivedAt: new Date().toISOString()
      };
      db.mpesaHooks.unshift(entry);
      db.records.unshift({
        id: 'MPESA-' + entry.transId,
        ref: entry.accountRef + ' (' + entry.msisdn + ')',
        type: 'M-Pesa Daraja C2B Instant Settlement',
        amount: entry.amount,
        status: 'RECONCILED',
        meta: 'Daraja Callback ' + entry.transId
      });
      write(db);
      return entry;
    },
    toCsv() {
      const { records } = read();
      const rows = ['ID,Reference,Type,Amount_KES,Status,Audit_Metadata'];
      for (const r of records) {
        rows.push([r.id, r.ref, r.type, r.amount, r.status, r.meta].map(v => '"' + String(v).replaceAll('"', '""') + '"').join(','));
      }
      return rows.join(String.fromCharCode(10));
    }
  };
}