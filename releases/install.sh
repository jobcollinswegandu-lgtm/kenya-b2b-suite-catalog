#!/usr/bin/env bash
set -euo pipefail

# NEXUS FORGE — One-Click Kenya B2B Self-Hosted VPS Installer (Ubuntu/Debian)
ARCHIVE="${1:-}"
PORT="${2:-4300}"
APP_NAME="${ARCHIVE%%-v*}"

if [ -z "$ARCHIVE" ] || [ ! -f "$ARCHIVE" ]; then
  echo "Usage: sudo bash install.sh <product-v1.0.tar.gz> [port]"
  exit 1
fi

echo "==> Installing $APP_NAME on port $PORT..."
mkdir -p /opt/nexus-forge
tar -xzf "$ARCHIVE" -C /opt/nexus-forge
APP_DIR=$(find /opt/nexus-forge -maxdepth 1 -mindepth 1 -type d | head -n 1)

cat << UNIT > "/etc/systemd/system/${APP_NAME}.service"
[Unit]
Description=NEXUS FORGE - ${APP_NAME}
After=network.target

[Service]
Type=simple
WorkingDirectory=${APP_DIR}
ExecStart=/usr/bin/node src/server.js
Restart=always
RestartSec=3
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
UNIT

systemctl daemon-reload
systemctl enable --now "${APP_NAME}.service"
echo "==> $APP_NAME is LIVE! Check: systemctl status ${APP_NAME}"
