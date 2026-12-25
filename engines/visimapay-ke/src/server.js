const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { VisimaStore } = require("./store");

const PORT = Number(process.env.PORT) || 5600;
const store = new VisimaStore();
const sseClients = new Set();

function broadcast(event, data) {
  const payload = "event: " + event + "\ndata: " + JSON.stringify(data) + "\n\n";
  for (const res of sseClients) res.write(payload);
}

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) reject(new Error("Payload too large"));
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://" + req.headers.host);

  if (req.method === "GET" && url.pathname === "/api/health") {
    return sendJson(res, 200, { ok: true, product: "VisimaPay KE", port: PORT });
  }

  if (req.method === "GET" && url.pathname === "/api/state") {
    return sendJson(res, 200, {
      summary: store.getSummary(),
      accounts: store.state.accounts,
      payments: store.state.payments,
      boreholeLogs: store.state.boreholeLogs
    });
  }

  if (req.method === "GET" && url.pathname === "/api/events") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive"
    });
    res.write("event: connected\ndata: {}\n\n");
    sseClients.add(res);
    req.on("close", () => sseClients.delete(res));
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/export/billing.csv") {
    res.writeHead(200, {
      "Content-Type": "text/csv",
      "Content-Disposition": "attachment; filename=\"visimapay-billing.csv\""
    });
    return res.end(store.exportBillingCsv());
  }

  if (req.method === "POST" && url.pathname === "/api/accounts") {
    try {
      const acc = store.addAccount(await readBody(req));
      broadcast("update", { type: "account" });
      return sendJson(res, 201, acc);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/readings") {
    try {
      const result = store.recordMeterReading(await readBody(req));
      broadcast("update", { type: "reading" });
      return sendJson(res, 201, result);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/mpesa") {
    try {
      const result = store.reconcileMpesa(await readBody(req));
      broadcast("update", { type: "mpesa" });
      return sendJson(res, 201, result);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
    const htmlPath = path.join(__dirname, "..", "public", "index.html");
    if (fs.existsSync(htmlPath)) {
      res.writeHead(200, { "Content-Type": "text/html" });
      return res.end(fs.readFileSync(htmlPath));
    }
  }

  sendJson(res, 404, { error: "Not found" });
});

if (require.main === module) {
  server.listen(PORT, () => console.log("VisimaPay KE running on http://localhost:" + PORT));
}

module.exports = { server, store };
