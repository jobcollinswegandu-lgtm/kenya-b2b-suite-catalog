# NEXUS FORGE — Self-Hosting & Production Deployment Guide

Every engine in the **Nexus Forge Kenya B2B Suite (`v1.2.0`)** is a zero-dependency Node.js 22+ application engineered for low-resource Ubuntu/Debian VPS servers (1 vCPU / 1 GB RAM).

## 1. Verify Package Integrity
Before installing on a production server, verify the release archive against `SHA256SUMS.txt`:

```bash
sha256sum -c SHA256SUMS.txt --ignore-missing
```

## 2. One-Command Production Install (Ubuntu / Debian)
Use `deploy-vps.sh` to extract the release archive, run the built-in test suite, register a `systemd` background daemon, configure daily 02:00 EAT backups, and optionally bind an Nginx domain:

```bash
sudo ./deploy-vps.sh \
  --slug pesacore-ke \
  --port 8081 \
  --key NXF-PESACORE-KE-YOUR-ISSUED-KEY \
  --domain pay.yourdomain.co.ke
```

### Enable Free HTTPS (Let's Encrypt)
```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d pay.yourdomain.co.ke
```

## 3. Manual / Local Evaluation Mode
To run any engine locally in sandbox evaluation mode without `systemd`:

```bash
tar -xzf pesacore-ke-v1.2.0.tar.gz
cd pesacore-ke
bash install.sh
PORT=8081 node src/server.js
```

Open `http://localhost:8081` and paste your `NXF-...` license key into the activation bar at the bottom of the dashboard (or `POST /api/license/activate` with `{"licenseKey":"NXF-..."}`).

## 4. Backups & Disaster Recovery
* Automated daily snapshots are saved to `/var/backups/nexus/<slug>/backup-YYYY-MM-DD.tar.gz` (14-day retention).
* Flagship SQLite engines also support on-demand hot snapshots via `POST /api/admin/backup`.
