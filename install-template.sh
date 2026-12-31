#!/usr/bin/env bash
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_NAME="$(basename "$APP_DIR")"
PORT="${PORT:-5000}"

echo "=== Installing $APP_NAME (NEXUS FORGE v1.2.0) ==="
command -v node >/dev/null 2>&1 || { echo "Error: Node.js 22+ is required."; exit 1; }

mkdir -p "$APP_DIR/data/backups" "$APP_DIR/config"
if [ ! -f "$APP_DIR/.env" ]; then
  cat << ENV > "$APP_DIR/.env"
PORT=$PORT
NODE_ENV=production
NEXUS_LICENSE_KEY=REPLACE_WITH_YOUR_ISSUED_KEY
ENV
  echo "Created default .env (PORT=$PORT)"
fi

echo "Running verification test suite..."
(cd "$APP_DIR" && npm test)

echo ""
echo "Installation verified! To run as a systemd daemon on Ubuntu/Debian:"
echo "  sudo tee /etc/systemd/system/${APP_NAME}.service > /dev/null << UNIT"
echo "[Unit]"
echo "Description=${APP_NAME} (NEXUS FORGE Commercial Engine)"
echo "After=network.target"
echo ""
echo "[Service]"
echo "Type=simple"
echo "User=$USER"
echo "WorkingDirectory=$APP_DIR"
echo "EnvironmentFile=$APP_DIR/.env"
echo "ExecStart=$(command -v node) src/server.js"
echo "Restart=always"
echo "RestartSec=3"
echo ""
echo "[Install]"
echo "WantedBy=multi-user.target"
echo "UNIT"
echo "  sudo systemctl daemon-reload && sudo systemctl enable --now ${APP_NAME}"
