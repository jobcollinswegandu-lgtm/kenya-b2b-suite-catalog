#!/usr/bin/env bash
set -euo pipefail

# NEXUS FORGE — Production Ubuntu/Debian VPS Installer
# Usage:
#   sudo ./deploy-vps.sh --slug pesacore-ke --port 8081 --key NXF-PESACORE-KE-... [--domain pay.company.co.ke] [--tarball ./pesacore-ke-v1.2.0.tar.gz]

SLUG=""
PORT="8080"
LICENSE_KEY=""
DOMAIN=""
TARBALL=""
HUB_URL="${NEXUS_HUB_URL:-http://127.0.0.1:4000}"
INSTALL_ROOT="/opt/nexus"
BACKUP_ROOT="/var/backups/nexus"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --slug) SLUG="$2"; shift 2 ;;
    --port) PORT="$2"; shift 2 ;;
    --key) LICENSE_KEY="$2"; shift 2 ;;
    --domain) DOMAIN="$2"; shift 2 ;;
    --tarball) TARBALL="$2"; shift 2 ;;
    --hub-url) HUB_URL="$2"; shift 2 ;;
    *) echo "Unknown option: $1"; exit 1 ;;
  esac
done

if [[ -z "$SLUG" ]]; then
  echo "Error: --slug <product-slug> is required (e.g., --slug pesacore-ke)"
  exit 1
fi

if [[ -z "$TARBALL" ]]; then
  TARBALL="./releases/${SLUG}-v1.2.0.tar.gz"
fi

if [[ ! -f "$TARBALL" ]]; then
  echo "Error: Release archive not found at $TARBALL"
  exit 1
fi

if ! command -v node >/dev/null 2>&1; then
  echo "Error: Node.js 22+ is required. Install Node.js first."
  exit 1
fi

APP_DIR="${INSTALL_ROOT}/${SLUG}"
SERVICE_NAME="nexus-${SLUG}"

echo "==> [1/5] Extracting ${TARBALL} into ${APP_DIR}..."
mkdir -p "$APP_DIR" "${BACKUP_ROOT}/${SLUG}"
tar -xzf "$TARBALL" -C "$INSTALL_ROOT"
mkdir -p "${APP_DIR}/data" "${APP_DIR}/config"

echo "==> [2/5] Running integrity & verification tests..."
(cd "$APP_DIR" && bash install.sh)

echo "==> [3/5] Writing production environment & license configuration..."
cat << ENVEOF > "${APP_DIR}/.env"
NODE_ENV=production
PORT=${PORT}
NEXUS_HUB_URL=${HUB_URL}
NEXUS_LICENSE_KEY=${LICENSE_KEY}
ENVEOF
chmod 600 "${APP_DIR}/.env"

echo "==> [4/5] Configuring systemd daemon (${SERVICE_NAME}.service)..."
cat << SVCEOF > "/etc/systemd/system/${SERVICE_NAME}.service"
[Unit]
Description=Nexus Forge B2B Engine - ${SLUG}
After=network.target

[Service]
Type=simple
WorkingDirectory=${APP_DIR}
EnvironmentFile=${APP_DIR}/.env
ExecStart=$(command -v node) ${APP_DIR}/src/server.js
Restart=always
RestartSec=3
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
SVCEOF

systemctl daemon-reload
systemctl enable "${SERVICE_NAME}"
systemctl restart "${SERVICE_NAME}"

echo "==> [5/5] Scheduling automated daily backups (02:00 EAT)..."
cat << CRONEOF > "/etc/cron.d/${SERVICE_NAME}-backup"
0 2 * * * root tar -czf ${BACKUP_ROOT}/${SLUG}/backup-\$(date +\%F).tar.gz -C ${APP_DIR} data config && find ${BACKUP_ROOT}/${SLUG} -name "backup-*.tar.gz" -mtime +14 -delete
CRONEOF
chmod 644 "/etc/cron.d/${SERVICE_NAME}-backup"

if [[ -n "$DOMAIN" ]] && command -v nginx >/dev/null 2>&1; then
  echo "==> Configuring Nginx reverse proxy for ${DOMAIN}..."
  cat << NGXEOF > "/etc/nginx/sites-available/${SERVICE_NAME}"
server {
    listen 80;
    server_name ${DOMAIN};

    location / {
        proxy_pass http://127.0.0.1:${PORT};
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_cache_bypass \$http_upgrade;
    }
}
NGXEOF
  ln -sf "/etc/nginx/sites-available/${SERVICE_NAME}" "/etc/nginx/sites-enabled/${SERVICE_NAME}"
  nginx -t && systemctl reload nginx
  echo "    Run: sudo certbot --nginx -d ${DOMAIN} to enable HTTPS."
fi

sleep 1
echo "==> Verifying live health endpoint on port ${PORT}..."
curl -fsS "http://127.0.0.1:${PORT}/api/health" && echo ""
echo "Deployment complete! ${SLUG} is live on port ${PORT}."
