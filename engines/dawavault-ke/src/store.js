const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const DATA_FILE = path.join(__dirname, "..", "data", "dawavault.json");

function defaultState() {
  return {
    meta: { product: "DawaVault KE", version: "1.0.0", currency: "KES" },
    batches: [
      { id: "BAT-101", drugName: "Amoxicillin 500mg Caps (20s)", batchNo: "AMX-2026-08", expiryDate: "2027-02-10", qtyInStock: 42, unitPriceKes: 350, vatRate: 0, controlled: true },
      { id: "BAT-102", drugName: "Coartem 20/120 Tabs (24s)", batchNo: "CTM-9912", expiryDate: "2027-09-30", qtyInStock: 65, unitPriceKes: 550, vatRate: 0, controlled: false },
      { id: "BAT-103", drugName: "Panadol Extra (10s)", batchNo: "PND-4410", expiryDate: "2027-11-15", qtyInStock: 120, unitPriceKes: 150, vatRate: 0.16, controlled: false }
    ],
    sales: [
      { id: "SLE-5001", etimsCuNo: "KRAETIM-8829104", batchId: "BAT-102", drugName: "Coartem 20/120 Tabs (24s)", qty: 2, totalKes: 1100, vatKes: 0, paymentMethod: "MPESA", paymentRef: "SLN912X80A", prescriberReg: "", patientName: "Walk-in Customer", soldAt: "2026-12-25T09:00:00Z" }
    ]
  };
}

class DawaStore {
  constructor(filePath = DATA_FILE) {
    this.filePath = filePath;
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    if (!fs.existsSync(this.filePath)) this.save(defaultState());
    this.state = JSON.parse(fs.readFileSync(this.filePath, "utf8"));
  }
  save(next = this.state) {
    this.state = next;
    const tmp = this.filePath + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(this.state, null, 2));
    fs.renameSync(tmp, this.filePath);
  }
  daysUntil(dateStr) {
    return Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000);
  }
  getExpiryAlerts() {
    return this.state.batches
      .map(b => ({ ...b, daysRemaining: this.daysUntil(b.expiryDate) }))
      .filter(b => b.daysRemaining <= 60 && b.qtyInStock > 0)
      .sort((a, b) => a.daysRemaining - b.daysRemaining);
  }
  addBatch(p) {
    const batch = {
      id: "BAT-" + crypto.randomBytes(2).toString("hex").toUpperCase(),
      drugName: String(p.drugName || "").trim(),
      batchNo: String(p.batchNo || "").toUpperCase().trim(),
      expiryDate: p.expiryDate,
      qtyInStock: Number(p.qtyInStock) || 0,
      unitPriceKes: Number(p.unitPriceKes) || 0,
      vatRate: Number(p.vatRate) || 0,
      controlled: p.controlled === true || p.controlled === "true"
    };
    if (!batch.drugName || !batch.batchNo) throw new Error("Drug name and batch number required");
    this.state.batches.unshift(batch);
    this.save();
    return batch;
  }
  recordSale(p) {
    const batch = this.state.batches.find(b => b.id === p.batchId);
    if (!batch) throw new Error("Stock batch not found");
    const qty = Number(p.qty);
    if (qty <= 0 || qty > batch.qtyInStock) throw new Error("Invalid quantity or insufficient stock");
    if (batch.controlled && !String(p.prescriberReg || "").trim()) {
      throw new Error("PPB Rule: Prescriber Reg No required for controlled drugs");
    }
    const gross = qty * batch.unitPriceKes;
    const vatKes = Math.round(gross * batch.vatRate);
    batch.qtyInStock -= qty;
    const sale = {
      id: "SLE-" + crypto.randomBytes(2).toString("hex").toUpperCase(),
      etimsCuNo: "KRAETIM-" + crypto.randomInt(1000000, 9999999),
      batchId: batch.id,
      drugName: batch.drugName,
      qty,
      totalKes: gross,
      vatKes,
      paymentMethod: String(p.paymentMethod || "CASH").toUpperCase(),
      paymentRef: String(p.paymentRef || "").toUpperCase().trim(),
      prescriberReg: String(p.prescriberReg || "").toUpperCase().trim(),
      patientName: String(p.patientName || "Walk-in Customer").trim(),
      soldAt: new Date().toISOString()
    };
    this.state.sales.unshift(sale);
    this.save();
    return sale;
  }
  getSummary() {
    const totalSalesKes = this.state.sales.reduce((s, x) => s + x.totalKes, 0);
    const totalVatKes = this.state.sales.reduce((s, x) => s + x.vatKes, 0);
    const expiryAlerts = this.getExpiryAlerts();
    return { activeBatches: this.state.batches.length, totalSalesKes, totalVatKes, expiryAlertsCount: expiryAlerts.length, expiryAlerts };
  }
  exportEtimsCsv() {
    const headers = ["SaleID","eTIMS_CU","Drug","Qty","TotalKES","VAT_KES","Method","Ref","Prescriber","Patient","Timestamp"];
    const rows = this.state.sales.map(s => [s.id, s.etimsCuNo, JSON.stringify(s.drugName), s.qty, s.totalKes, s.vatKes, s.paymentMethod, s.paymentRef, s.prescriberReg, JSON.stringify(s.patientName), s.soldAt].join(","));
    return [headers.join(","), ...rows].join(String.fromCharCode(10));
  }
}
module.exports = { DawaStore };
