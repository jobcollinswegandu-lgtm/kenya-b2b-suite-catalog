import fs from 'node:fs';
import path from 'node:path';
const SEED = [
  {
    "id": "CTF-4001",
    "ref": "FM-1088 • Joseph Njoroge (420 kg)",
    "type": "Grade AA Cherry Delivery Ticket",
    "amount": 54600,
    "status": "WEIGHED",
    "meta": "Wet Mill Batch #BM-19 • Advance KES 30/kg + Bonus Pool"
  },
  {
    "id": "CTF-4002",
    "ref": "LOT-NCE-77 • Nairobi Coffee Exchange",
    "type": "Auction Settlement (60 Bags AA/AB)",
    "amount": 2840000,
    "status": "SETTLED",
    "meta": "USD 21,846 @ 130.00 • 82% Farmer Payout Rate"
  },
  {
    "id": "CTF-4003",
    "ref": "FM-2104 • Beatrice Nyambura (315 kg)",
    "type": "Green Leaf First & Second Payment",
    "amount": 28980,
    "status": "PAID_MPESA",
    "meta": "Fertilizer Input Deduction KES 4,200 Reconciled"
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
        engine: "coffeetea-factory",
        name: "CoffeeTea Factory ERP",
        count: db.records.length,
        totalKes,
        records: db.records,
        mpesaHooks: db.mpesaHooks
      };
    },
    addRecord(input) {
      const db = read();
      const rec = {
        id: 'COF-' + (1000 + db.records.length + 1),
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