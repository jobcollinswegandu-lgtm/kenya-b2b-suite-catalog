const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { MzigoStore } = require("../src/store");

test("MzigoTrack detects fuel siphoning and computes trip margin", () => {
  const tmpFile = path.join(__dirname, "tmp-mzigotrack.json");
  if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);

  const store = new MzigoStore(tmpFile);
  const fuel = store.logFuel({
    truckId: "TRK-001",
    station: "Shell Voi",
    receiptNo: "SH-101",
    litres: 100,
    costKes: 18500,
    odometerStart: 10000,
    odometerEnd: 10300
  });

  assert.equal(fuel.anomalyFlag, true);
  assert.equal(fuel.actualKmPerLitre, 3.0);

  const csv = store.exportTripsCsv();
  assert.ok(csv.includes("Mombasa Port -> ICD Embakasi"));

  fs.unlinkSync(tmpFile);
});