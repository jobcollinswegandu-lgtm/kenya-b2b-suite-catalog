# NEXUS FORGE — Kenya B2B Commercial Software Suite
## Complete Buyer Onboarding & Deployment Playbook (All 9 Products)

**System Requirements (Self-Hosted VPS or Local Server):**
- Ubuntu 22.04 / 24.04 LTS (or Debian 12 / Windows WSL2)
- Node.js v20+ (Zero external `npm install` dependencies required)
- 512 MB RAM minimum • Atomic JSON file persistence included

---

# PesaTax eTIMS — Client README & Buyer Onboarding Guide

## 1. Product Overview
- **Target Industry:** Retail Shops, Supermarkets, Hardwares & Agro-Dealers
- **Commercial Licensing:** KES 15,000 (Self-Hosted) / KES 2,500/mo
- **Default Service Port:** `4300`
- **Architecture:** Zero-dependency Node.js engine with atomic local JSON storage and CSV accounting exports.

## 2. Quick-Start Installation (Ubuntu / Debian VPS)
1. Upload `pesatax-etims-v1.0.tar.gz` and `install.sh` to your server.
2. Run the automated systemd installer:
   ```bash
   sudo bash install.sh pesatax-etims-v1.0.tar.gz 4300
   ```
3. Open your browser at `http://<YOUR-SERVER-IP>:4300` (or reverse-proxy via Nginx/Caddy with SSL).

## 3. Day-1 Operational Onboarding Checklist
1. Configure your KRA PIN, eTIMS Control Unit Serial, and M-Pesa Daraja Consumer Key/Secret in `.env` or Settings.
2. Set Cashier PIN locks for shift accountability and load your VAT-able (16%) and Zero-Rated SKU catalog.
3. Process walk-in sales via M-Pesa STK Push; export monthly iTax VAT3 and Turnover Tax (TOT) CSV returns.

## 4. Core REST API & Export Endpoints
- `GET /api/state (POS & Ledger State)`
- `POST /api/sale (Record M-Pesa Sale)`
- `GET /api/export/vat3 (iTax Return CSV)`

## 5. Backup & License Support
- Back up the `data/` directory daily via cron or rsync.
- Keep your `NXF-PESATAX-ETIMS-...` activation key stored safely for priority upgrades.

---

# PesaPayroll KE — Client README & Buyer Onboarding Guide

## 1. Product Overview
- **Target Industry:** SMEs, Security Firms, Schools, Clinics & Accounting Bureaus
- **Commercial Licensing:** KES 18,000 (Self-Hosted) / KES 3,000/mo
- **Default Service Port:** `4400`
- **Architecture:** Zero-dependency Node.js engine with atomic local JSON storage and CSV accounting exports.

## 2. Quick-Start Installation (Ubuntu / Debian VPS)
1. Upload `pesapayroll-ke-v1.0.tar.gz` and `install.sh` to your server.
2. Run the automated systemd installer:
   ```bash
   sudo bash install.sh pesapayroll-ke-v1.0.tar.gz 4400
   ```
3. Open your browser at `http://<YOUR-SERVER-IP>:4400` (or reverse-proxy via Nginx/Caddy with SSL).

## 3. Day-1 Operational Onboarding Checklist
1. Import employee master list with KRA PINs, NSSF numbers, SHIF numbers, and M-Pesa phone numbers.
2. Run monthly payroll to auto-compute PAYE bands, NSSF Tier I/II, SHIF (2.75%), and Affordable Housing Levy (1.5%).
3. Download bulk M-Pesa B2C salary disbursement CSVs, printable payslips, and annual KRA P9A Tax Deduction Cards.

## 4. Core REST API & Export Endpoints
- `GET /api/state (Payroll Register)`
- `POST /api/run (Execute Monthly Statutory Run)`
- `GET /api/export/b2c (M-Pesa Bulk Salary CSV)`

## 5. Backup & License Support
- Back up the `data/` directory daily via cron or rsync.
- Keep your `NXF-PESAPAYROLL-KE-...` activation key stored safely for priority upgrades.

---

# KejaLedger — Client README & Buyer Onboarding Guide

## 1. Product Overview
- **Target Industry:** Landlords, Estate Agents & Apartment Management Companies
- **Commercial Licensing:** KES 20,000 (Self-Hosted) / KES 3,500/mo
- **Default Service Port:** `4500`
- **Architecture:** Zero-dependency Node.js engine with atomic local JSON storage and CSV accounting exports.

## 2. Quick-Start Installation (Ubuntu / Debian VPS)
1. Upload `kejaledger-v1.0.tar.gz` and `install.sh` to your server.
2. Run the automated systemd installer:
   ```bash
   sudo bash install.sh kejaledger-v1.0.tar.gz 4500
   ```
3. Open your browser at `http://<YOUR-SERVER-IP>:4500` (or reverse-proxy via Nginx/Caddy with SSL).

## 3. Day-1 Operational Onboarding Checklist
1. Add properties, house numbers (e.g., A1–B12), base monthly rent, and water/garbage meter rates.
2. Connect your M-Pesa Paybill C2B Validation/Confirmation URL so tenant payments auto-match by House Number.
3. Generate one-click WhatsApp arrears reminders and monthly Landlord Remittance Statements.

## 4. Core REST API & Export Endpoints
- `GET /api/state (Units & Arrears)`
- `POST /api/payment (Reconcile Rent Receipt)`
- `GET /api/export/statement (Landlord Payout CSV)`

## 5. Backup & License Support
- Back up the `data/` directory daily via cron or rsync.
- Keep your `NXF-KEJALEDGER-...` activation key stored safely for priority upgrades.

---

# DukaStock KE — Client README & Buyer Onboarding Guide

## 1. Product Overview
- **Target Industry:** Chemists, Mini-Marts, Cosmetics & Wholesale Distributors
- **Commercial Licensing:** KES 15,000 (Self-Hosted) / KES 2,500/mo
- **Default Service Port:** `4600`
- **Architecture:** Zero-dependency Node.js engine with atomic local JSON storage and CSV accounting exports.

## 2. Quick-Start Installation (Ubuntu / Debian VPS)
1. Upload `dukastock-ke-v1.0.tar.gz` and `install.sh` to your server.
2. Run the automated systemd installer:
   ```bash
   sudo bash install.sh dukastock-ke-v1.0.tar.gz 4600
   ```
3. Open your browser at `http://<YOUR-SERVER-IP>:4600` (or reverse-proxy via Nginx/Caddy with SSL).

## 3. Day-1 Operational Onboarding Checklist
1. Scan or enter product barcodes, batch numbers, buying/selling prices, and expiry dates.
2. Monitor the 30-day FEFO (First-Expired, First-Out) alert panel to clear expiring stock before loss.
3. Generate supplier Local Purchase Orders (LPOs) automatically when items drop below reorder thresholds.

## 4. Core REST API & Export Endpoints
- `GET /api/state (Inventory & Expiry Alerts)`
- `POST /api/stock (Receive / Deduct Stock)`
- `GET /api/export/valuation (Stock Valuation CSV)`

## 5. Backup & License Support
- Back up the `data/` directory daily via cron or rsync.
- Keep your `NXF-DUKASTOCK-KE-...` activation key stored safely for priority upgrades.

---

# ChamaVault KE — Client README & Buyer Onboarding Guide

## 1. Product Overview
- **Target Industry:** Investment Chamas, Table Banking Groups & Micro-Saccos
- **Commercial Licensing:** KES 22,000 (Self-Hosted) / KES 4,000/mo
- **Default Service Port:** `4700`
- **Architecture:** Zero-dependency Node.js engine with atomic local JSON storage and CSV accounting exports.

## 2. Quick-Start Installation (Ubuntu / Debian VPS)
1. Upload `chamavault-ke-v1.0.tar.gz` and `install.sh` to your server.
2. Run the automated systemd installer:
   ```bash
   sudo bash install.sh chamavault-ke-v1.0.tar.gz 4700
   ```
3. Open your browser at `http://<YOUR-SERVER-IP>:4700` (or reverse-proxy via Nginx/Caddy with SSL).

## 3. Day-1 Operational Onboarding Checklist
1. Register group members, monthly share contribution targets, and interest rates.
2. Auto-post M-Pesa Paybill member deposits and track live equity ownership percentages.
3. Issue 3x guarantor-backed member loans with automated repayment schedules and printable member statements.

## 4. Core REST API & Export Endpoints
- `GET /api/state (Shares & Loan Book)`
- `POST /api/contribution (Post Member Deposit)`
- `GET /api/export/members (Member Statement CSV)`

## 5. Backup & License Support
- Back up the `data/` directory daily via cron or rsync.
- Keep your `NXF-CHAMAVAULT-KE-...` activation key stored safely for priority upgrades.

---

# ShuleFees KE — Client README & Buyer Onboarding Guide

## 1. Product Overview
- **Target Industry:** Private Academies, Junior Secondary Schools & TVET Colleges
- **Commercial Licensing:** KES 25,000 (Self-Hosted) / KES 4,500/mo
- **Default Service Port:** `4900`
- **Architecture:** Zero-dependency Node.js engine with atomic local JSON storage and CSV accounting exports.

## 2. Quick-Start Installation (Ubuntu / Debian VPS)
1. Upload `shulefees-ke-v1.0.tar.gz` and `install.sh` to your server.
2. Run the automated systemd installer:
   ```bash
   sudo bash install.sh shulefees-ke-v1.0.tar.gz 4900
   ```
3. Open your browser at `http://<YOUR-SERVER-IP>:4900` (or reverse-proxy via Nginx/Caddy with SSL).

## 3. Day-1 Operational Onboarding Checklist
1. Upload student Admission Numbers, classes, term tuition structures, and transport/lunch add-ons.
2. Link school Paybill C2B callback to credit student fee ledgers automatically using Admission Number as Account Reference.
3. Print official school fee receipts and send instant WhatsApp fee balance notices to guardians.

## 4. Core REST API & Export Endpoints
- `GET /api/state (Fee Balances)`
- `POST /api/fee (Record Fee Payment)`
- `GET /api/export/arrears (Term Arrears CSV)`

## 5. Backup & License Support
- Back up the `data/` directory daily via cron or rsync.
- Keep your `NXF-SHULEFEES-KE-...` activation key stored safely for priority upgrades.

---

# SaccoRoute KE — Client README & Buyer Onboarding Guide

## 1. Product Overview
- **Target Industry:** Matatu Saccos, PSV Fleet Owners & Shuttle Operators
- **Commercial Licensing:** KES 25,000 (Self-Hosted) / KES 4,500/mo
- **Default Service Port:** `5000`
- **Architecture:** Zero-dependency Node.js engine with atomic local JSON storage and CSV accounting exports.

## 2. Quick-Start Installation (Ubuntu / Debian VPS)
1. Upload `saccoroute-ke-v1.0.tar.gz` and `install.sh` to your server.
2. Run the automated systemd installer:
   ```bash
   sudo bash install.sh saccoroute-ke-v1.0.tar.gz 5000
   ```
3. Open your browser at `http://<YOUR-SERVER-IP>:5000` (or reverse-proxy via Nginx/Caddy with SSL).

## 3. Day-1 Operational Onboarding Checklist
1. Register fleet number plates, assigned drivers, daily remittance targets, and NTSA/Insurance expiry dates.
2. Log stage marshal collections and M-Pesa Till remittances alongside daily fuel deductions.
3. Export end-of-day net surplus settlement sheets for vehicle owners and Sacco management.

## 4. Core REST API & Export Endpoints
- `GET /api/state (Live Fleet Board)`
- `POST /api/remit (Post Stage/M-Pesa Remittance)`
- `GET /api/export/csv (Daily Settlement CSV)`

## 5. Backup & License Support
- Back up the `data/` directory daily via cron or rsync.
- Keep your `NXF-SACCOROUTE-KE-...` activation key stored safely for priority upgrades.

---

# AfyaClinic KE — Client README & Buyer Onboarding Guide

## 1. Product Overview
- **Target Industry:** Outpatient Clinics, Nursing Homes, Dental Centres & Pharmacies
- **Commercial Licensing:** KES 28,000 (Self-Hosted) / KES 5,000/mo
- **Default Service Port:** `5100`
- **Architecture:** Zero-dependency Node.js engine with atomic local JSON storage and CSV accounting exports.

## 2. Quick-Start Installation (Ubuntu / Debian VPS)
1. Upload `afyaclinic-ke-v1.0.tar.gz` and `install.sh` to your server.
2. Run the automated systemd installer:
   ```bash
   sudo bash install.sh afyaclinic-ke-v1.0.tar.gz 5100
   ```
3. Open your browser at `http://<YOUR-SERVER-IP>:5100` (or reverse-proxy via Nginx/Caddy with SSL).

## 3. Day-1 Operational Onboarding Checklist
1. Configure consultation fees, lab panels, pharmacy stock tariffs, and SHA (Social Health Authority) benefit caps.
2. Log OPD patient encounters splitting SHA tariff coverage from M-Pesa patient co-payments.
3. Export clean SHA batch claim CSVs at month-end for seamless reimbursement reconciliation.

## 4. Core REST API & Export Endpoints
- `GET /api/state (OPD Queue & Revenue)`
- `POST /api/visit (Record Encounter & Co-Pay)`
- `GET /api/export/sha-claims (SHA Claims Batch CSV)`

## 5. Backup & License Support
- Back up the `data/` directory daily via cron or rsync.
- Keep your `NXF-AFYACLINIC-KE-...` activation key stored safely for priority upgrades.

---

# AgroSoko ERP — Client README & Buyer Onboarding Guide

## 1. Product Overview
- **Target Industry:** Dairy Co-operatives, Coffee Factories, Tea Buying Centres & Grain Aggregators
- **Commercial Licensing:** KES 30,000 (Self-Hosted) / KES 5,500/mo
- **Default Service Port:** `5200`
- **Architecture:** Zero-dependency Node.js engine with atomic local JSON storage and CSV accounting exports.

## 2. Quick-Start Installation (Ubuntu / Debian VPS)
1. Upload `agrosoko-erp-v1.0.tar.gz` and `install.sh` to your server.
2. Run the automated systemd installer:
   ```bash
   sudo bash install.sh agrosoko-erp-v1.0.tar.gz 5200
   ```
3. Open your browser at `http://<YOUR-SERVER-IP>:5200` (or reverse-proxy via Nginx/Caddy with SSL).

## 3. Day-1 Operational Onboarding Checklist
1. Register farmer member numbers, M-Pesa payout phone numbers, and seasonal per-kg/liter payout rates.
2. Record daily milk/cherry/tea weight intakes and deduct agrovet feed or fertilizer advances automatically.
3. Export net monthly M-Pesa B2C bulk farmer payout CSVs with zero manual spreadsheet errors.

## 4. Core REST API & Export Endpoints
- `GET /api/state (Farmer Intake Ledger)`
- `POST /api/intake (Log Delivery & Credit)`
- `GET /api/export/b2c-payout (M-Pesa B2C Payout CSV)`

## 5. Backup & License Support
- Back up the `data/` directory daily via cron or rsync.
- Keep your `NXF-AGROSOKO-ERP-...` activation key stored safely for priority upgrades.

---

