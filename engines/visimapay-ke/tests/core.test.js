const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { VisimaStore } = require("../src/store");
test("VisimaPay calculates tiered water tariffs and reconciles M-Pesa", () => {
const tmpFile = path.join(__dirname, "tmp-visimapay.json");
if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
const store = new VisimaStore(tmpFile);
// 15 m3: 250 standing + (10120) + (5150) = 250 + 1200 + 750 = 2200
assert.equal(store.calculateBillKes(15), 2200);
const res = store.reconcileMpesa({
accountRef: "HSE-B4",
mpesaReceipt: "SLM999Z11A",
amountKes: 8450,
payerPhone: "0722333444"
});
assert.equal(res.payment.matched, true);
assert.equal(res.account.balanceKes, 0);
assert.equal(res.account.status, "ACTIVE");
fs.unlinkSync(tmpFile);
});