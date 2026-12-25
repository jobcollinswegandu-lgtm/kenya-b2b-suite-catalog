# MzigoTrack KE — Client README & Buyer Onboarding Guide

## 1. Product Overview
- **Target Industry:** Upcountry Courier Companies, Sacco Parcel Desks & Riders
- **Commercial Licensing:** KES 28,000 (Self-Hosted) / KES 5,000/mo
- **Default Service Port:** `5400`
- **Architecture:** Zero-dependency Node.js engine with atomic local JSON storage and CSV accounting exports.

## 2. Quick-Start Installation (Ubuntu / Debian VPS)
1. Upload `mzigotrack-ke-v1.0.0.tar.gz` and `install.sh` to your server.
2. Run the automated systemd installer:
   ```bash
   sudo bash install.sh mzigotrack-ke-v1.0.0.tar.gz 5400
   ```
3. Open your browser at `http://<YOUR-SERVER-IP>:5400` (or reverse-proxy via Nginx/Caddy with SSL).

## 3. Day-1 Operational Onboarding Checklist
1. Configure origin/destination towns and tariffs.
2. Generate waybills and scan parcels.
3. Reconcile rider M-Pesa COD collections via CSV.

## 4. Core REST API & Export Endpoints
- `GET /api/state`
- `POST /api/waybills`
- `GET /api/export/csv`

## 5. Backup & License Support
- Back up the `data/` directory daily via cron or rsync.
- Keep your `NXF-MZIGOTRACK-KE-...` activation key stored safely for priority upgrades.
