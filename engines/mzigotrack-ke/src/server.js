const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { MzigoStore } = require("./store");

const PORT = Number(process.env.PORT) || 5500;
const store = new MzigoStore();
const sseClients = new Set();

function broadcast(event, data) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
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
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === "GET" && url.pathname === "/api/health") {
    return sendJson(res, 200, { ok: true, product: "MzigoTrack KE", port: PORT });
  }

  if (req.method === "GET" && url.pathname === "/api/state") {
    return sendJson(res, 200, {
      summary: store.getSummary(),
      trucks: store.state.trucks,
      trips: store.state.trips,
      fuelLogs: store.state.fuelLogs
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

  if (req.method === "GET" && url.pathname === "/api/export/trips.csv") {
    res.writeHead(200, {
      "Content-Type": "text/csv",
      "Content-Disposition": "attachment; filename=\"mzigotrack-trips.csv\""
    });
    return res.end(store.exportTripsCsv());
  }

  if (req.method === "POST" && url.pathname === "/api/trucks") {
    try {
      const truck = store.addTruck(await readBody(req));
      broadcast("update", { type: "truck" });
      return sendJson(res, 201, truck);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/trips") {
    try {
      const trip = store.logTrip(await readBody(req));
      broadcast("update", { type: "trip" });
      return sendJson(res, 201, trip);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/fuel") {
    try {
      const log = store.logFuel(await readBody(req));
      broadcast("update", { type: "fuel" });
      return sendJson(res, 201, log);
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
  server.listen(PORT, () => console.log(`MzigoTrack KE running on http://localhost:${PORT}`));
}

module.exports = { server, store };
