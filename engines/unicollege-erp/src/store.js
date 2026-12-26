import fs from 'node:fs';
import path from 'node:path';
const SEED = [
  {
    "id": "UNI-3001",
    "ref": "REG/ICT/2026/089 • Brian Mwangi",
    "type": "Semester II Tuition + Exam Fee",
    "amount": 42000,
    "status": "CLEARED",
    "meta": "HELB Upkeep + M-Pesa Paybill 522522 • Exam Card Unlocked"
  },
  {
    "id": "UNI-3002",
    "ref": "REG/NUR/2026/114 • Mercy Chebet",
    "type": "Hostel Block C Bed + Lab Practicals",
    "amount": 18500,
    "status": "PARTIAL",
    "meta": "Balance KES 4,500 • GPA 3.74 (First Class Standing)"
  },
  {
    "id": "UNI-3003",
    "ref": "REG/ENG/2026/041 • Kevin Otieno",
    "type": "TVET CDACC Assessment & Attachment",
    "amount": 15200,
    "status": "CLEARED",
    "meta": "KUCCPS Capitation Reconciled"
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
        engine: "unicollege-erp",
        name: "UniCollege ERP",
        count: db.records.length,
        totalKes,
        records: db.records,
        mpesaHooks: db.mpesaHooks
      };
    },
    addRecord(input) {
      const db = read();
      const rec = {
        id: 'UNI-' + (1000 + db.records.length + 1),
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