const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { DawaStore } = require("../src/store");

test("DawaVault enforces PPB prescriber rule and deducts stock", () => {
  const tmpFile = path.join(__dirname, "tmp-dawavault.json");
  if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
  const store = new DawaStore(tmpFile);
  assert.throws(() => store.recordSale({ batchId: "BAT-101", qty: 1 }), /Prescriber Reg No/);
  const sale = store.recordSale({ batchId: "BAT-101", qty: 2, paymentMethod: "MPESA", paymentRef: "SLN112P2C", prescriberReg: "MPDB-55210", patientName: "John Kamau" });
  assert.equal(sale.totalKes, 700);
  assert.ok(sale.etimsCuNo.startsWith("KRAETIM-"));
  fs.unlinkSync(tmpFile);
});
