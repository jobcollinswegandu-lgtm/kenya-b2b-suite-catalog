const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { DawaStore } = require("./store");

const PORT = Number(process.env.PORT) || 5700;
const store = new DawaStore();
const sseClients = new Set();

function broadcast(event, data) {
  const nl = String.fromCharCode(10);
  const payload = "event: " + event + nl + "data: " + JSON.stringify(data) + nl + nl;
  for (const res of sseClients) res.write(payload);
}
function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", c => { raw += c; if (raw.length > 1e6) reject(new Error("Too large")); });
    req.on("end", () => { try { resolve(raw ? JSON.parse(raw) : {}); } catch { reject(new Error("Invalid JSON")); } });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://" + req.headers.host);
  if (req.method === "GET" && url.pathname === "/api/health") return sendJson(res, 200, { ok: true, product: "DawaVault KE", port: PORT });
  if (req.method === "GET" && url.pathname === "/api/state") return sendJson(res, 200, { summary: store.getSummary(), batches: store.state.batches, sales: store.state.sales });
  if (req.method === "GET" && url.pathname === "/api/events") {
    const nl = String.fromCharCode(10);
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
    res.write("event: connected" + nl + "data: {}" + nl + nl);
    sseClients.add(res);
    req.on("close", () => sseClients.delete(res));
    return;
  }
  if (req.method === "GET" && url.pathname === "/api/export/etims.csv") {
    res.writeHead(200, { "Content-Type": "text/csv", "Content-Disposition": "attachment; filename=dawavault-etims.csv" });
    return res.end(store.exportEtimsCsv());
  }
  if (req.method === "POST" && url.pathname === "/api/batches") {
    try { const b = store.addBatch(await readBody(req)); broadcast("update", { type: "batch" }); return sendJson(res, 201, b); }
    catch (err) { return sendJson(res, 400, { error: err.message }); }
  }
  if (req.method === "POST" && url.pathname === "/api/sales") {
    try { const s = store.recordSale(await readBody(req)); broadcast("update", { type: "sale" }); return sendJson(res, 201, s); }
    catch (err) { return sendJson(res, 400, { error: err.message }); }
  }
  if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
    const htmlPath = path.join(__dirname, "..", "public", "index.html");
    if (fs.existsSync(htmlPath)) { res.writeHead(200, { "Content-Type": "text/html" }); return res.end(fs.readFileSync(htmlPath)); }
  }
  sendJson(res, 404, { error: "Not found" });
});

if (require.main === module) server.listen(PORT, () => console.log("DawaVault KE running on http://localhost:" + PORT));
module.exports = { server, store };
