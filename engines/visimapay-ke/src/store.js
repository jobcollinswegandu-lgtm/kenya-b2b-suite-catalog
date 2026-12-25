const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const DATA_FILE = path.join(__dirname, "..", "data", "visimapay.json");

function defaultState() {
  return {
    meta: { product: "VisimaPay KE", version: "1.0.0", currency: "KES", standingChargeKes: 250 },
    boreholeLogs: [
      { id: "BH-01", date: "2026-12-24", masterStartM3: 18400, masterEndM3: 18720, pumpedM3: 320 }
    ],
    accounts: [
      {
        id: "ACC-101",
        meterNo: "MTR-101",
        accountRef: "HSE-A1",
        customerName: "Grace Wanjiku",
        phone: "254712111222",
        zone: "Kahawa Sukari Phase 2",
        prevReadingM3: 410,
        currReadingM3: 432,
        balanceKes: 3310,
        status: "ACTIVE"
      },
      {
        id: "ACC-102",
        meterNo: "MTR-102",
        accountRef: "HSE-B4",
        customerName: "David Ochieng",
        phone: "254722333444",
        zone: "Kahawa Sukari Phase 2",
        prevReadingM3: 890,
        currReadingM3: 928,
        balanceKes: 8450,
        status: "OVERDUE"
      }
    ],
    payments: [
      {
        id: "PAY-901",
        accountRef: "HSE-A1",
        mpesaReceipt: "SLM419K82Q",
        amountKes: 2500,
        payerPhone: "0712111222",
        matched: true,
        paidAt: "2026-12-23T10:15:00Z"
      }
    ]
  };
}

class VisimaStore {
  constructor(filePath = DATA_FILE) {
    this.filePath = filePath;
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    if (!fs.existsSync(this.filePath)) this.save(defaultState());
    this.state = JSON.parse(fs.readFileSync(this.filePath, "utf8"));
  }

  save(next = this.state) {
    this.state = next;
    const tmp = `${this.filePath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(this.state, null, 2));
    fs.renameSync(tmp, this.filePath);
  }

  calculateBillKes(unitsM3) {
    if (unitsM3 <= 0) return this.state.meta.standingChargeKes;
    let bill = this.state.meta.standingChargeKes;
    const tier1 = Math.min(unitsM3, 10);
    const tier2 = Math.max(0, Math.min(unitsM3 - 10, 20));
    const tier3 = Math.max(0, unitsM3 - 30);
    bill += tier1 * 120 + tier2 * 150 + tier3 * 180;
    return Math.round(bill);
  }

  addAccount(payload) {
    const prev = Number(payload.prevReadingM3) || 0;
    const acc = {
      id: `ACC-${crypto.randomBytes(2).toString("hex").toUpperCase()}`,
      meterNo: String(payload.meterNo || "").toUpperCase().trim(),
      accountRef: String(payload.accountRef || "").toUpperCase().trim(),
      customerName: String(payload.customerName || "").trim(),
      phone: String(payload.phone || "").trim(),
      zone: String(payload.zone || "Main Grid").trim(),
      prevReadingM3: prev,
      currReadingM3: prev,
      balanceKes: Number(payload.openingBalanceKes) || 0,
      status: "ACTIVE"
    };
    if (!acc.accountRef || !acc.customerName) throw new Error("Account Ref and Customer Name required");
    this.state.accounts.unshift(acc);
    this.save();
    return acc;
  }

  recordMeterReading(payload) {
    const acc = this.state.accounts.find(
      (a) => a.accountRef === String(payload.accountRef || "").toUpperCase().trim() || a.id === payload.accountId
    );
    if (!acc) throw new Error("Meter account not found");

    const newReading = Number(payload.currReadingM3);
    if (newReading < acc.currReadingM3) throw new Error("New reading cannot be lower than previous reading");

    const unitsConsumed = newReading - acc.currReadingM3;
    const chargeKes = this.calculateBillKes(unitsConsumed);

    acc.prevReadingM3 = acc.currReadingM3;
    acc.currReadingM3 = newReading;
    acc.balanceKes += chargeKes;
    acc.status = acc.balanceKes > 5000 ? "DISCONNECT_QUEUE" : acc.balanceKes > 0 ? "OVERDUE" : "ACTIVE";

    this.save();
    return { account: acc, unitsConsumed, chargeKes };
  }

  reconcileMpesa(payload) {
    const ref = String(payload.accountRef || "").toUpperCase().trim();
    const amountKes = Number(payload.amountKes);
    const mpesaReceipt = String(payload.mpesaReceipt || "").toUpperCase().trim();
    if (!mpesaReceipt || amountKes <= 0) throw new Error("Valid M-Pesa receipt and positive amount required");

    const acc = this.state.accounts.find((a) => a.accountRef === ref || a.meterNo === ref);
    const payment = {
      id: `PAY-${crypto.randomBytes(2).toString("hex").toUpperCase()}`,
      accountRef: ref,
      mpesaReceipt,
      amountKes,
      payerPhone: String(payload.payerPhone || "").trim(),
      matched: Boolean(acc),
      paidAt: new Date().toISOString()
    };

    if (acc) {
      acc.balanceKes = Math.max(0, acc.balanceKes - amountKes);
      acc.status = acc.balanceKes === 0 ? "ACTIVE" : acc.balanceKes > 5000 ? "DISCONNECT_QUEUE" : "OVERDUE";
    }

    this.state.payments.unshift(payment);
    this.save();
    return { payment, account: acc || null };
  }

  logBoreholePump(payload) {
    const start = Number(payload.masterStartM3);
    const end = Number(payload.masterEndM3);
    if (end <= start) throw new Error("End master reading must exceed start reading");
    const entry = {
      id: `BH-${crypto.randomBytes(2).toString("hex").toUpperCase()}`,
      date: new Date().toISOString().slice(0, 10),
      masterStartM3: start,
      masterEndM3: end,
      pumpedM3: end - start
    };
    this.state.boreholeLogs.unshift(entry);
    this.save();
    return entry;
  }

  getSummary() {
    const totalArrearsKes = this.state.accounts.reduce((s, a) => s + a.balanceKes, 0);
    const totalCollectedKes = this.state.payments.reduce((s, p) => s + p.amountKes, 0);
    const disconnectQueue = this.state.accounts.filter((a) => a.balanceKes > 5000);
    const totalPumpedM3 = this.state.boreholeLogs.reduce((s, b) => s + b.pumpedM3, 0);
    const totalBilledM3 = this.state.accounts.reduce((s, a) => s + Math.max(0, a.currReadingM3 - a.prevReadingM3), 0);
    const nrwLossPct = totalPumpedM3 > 0 ? Number((((totalPumpedM3 - totalBilledM3) / totalPumpedM3) * 100).toFixed(1)) : 0;

    return {
      customerCount: this.state.accounts.length,
      totalCollectedKes,
      totalArrearsKes,
      disconnectCount: disconnectQueue.length,
      nrwLossPct,
      leakAlert: nrwLossPct > 15
    };
  }

  exportBillingCsv() {
    const headers = ["AccountRef", "MeterNo", "Customer", "Phone", "Zone", "PrevM3", "CurrM3", "UnitsM3", "BalanceKES", "Status"];
    const rows = this.state.accounts.map((a) => [
      a.accountRef, a.meterNo, `"${a.customerName}"`, a.phone, `"${a.zone}"`,
      a.prevReadingM3, a.currReadingM3, a.currReadingM3 - a.prevReadingM3, a.balanceKes, a.status
    ].join(","));
    return [headers.join(","), ...rows].join("\n");
  }
}

module.exports = { VisimaStore };
