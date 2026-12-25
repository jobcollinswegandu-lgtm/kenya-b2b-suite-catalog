import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execSync } from 'node:child_process';

const HOME = os.homedir();

const GUIDES = [
  {
    slug: 'pesatax-etims',
    name: 'PesaTax eTIMS',
    port: 4300,
    dir: path.join(HOME, 'etims-mpesa-bridge'),
    archive: 'pesatax-etims-v1.0.tar.gz',
    price: 'KES 15,000 (Self-Hosted) / KES 2,500/mo',
    buyer: 'Retail Shops, Supermarkets, Hardwares & Agro-Dealers',
    setupSteps: [
      'Configure your KRA PIN, eTIMS Control Unit Serial, and M-Pesa Daraja Consumer Key/Secret in `.env` or Settings.',
      'Set Cashier PIN locks for shift accountability and load your VAT-able (16%) and Zero-Rated SKU catalog.',
      'Process walk-in sales via M-Pesa STK Push; export monthly iTax VAT3 and Turnover Tax (TOT) CSV returns.'
    ],
    endpoints: ['GET /api/state (POS & Ledger State)', 'POST /api/sale (Record M-Pesa Sale)', 'GET /api/export/vat3 (iTax Return CSV)']
  },
  {
    slug: 'pesapayroll-ke',
    name: 'PesaPayroll KE',
    port: 4400,
    dir: path.join(HOME, 'pesapayroll-ke'),
    archive: 'pesapayroll-ke-v1.0.tar.gz',
    price: 'KES 18,000 (Self-Hosted) / KES 3,000/mo',
    buyer: 'SMEs, Security Firms, Schools, Clinics & Accounting Bureaus',
    setupSteps: [
      'Import employee master list with KRA PINs, NSSF numbers, SHIF numbers, and M-Pesa phone numbers.',
      'Run monthly payroll to auto-compute PAYE bands, NSSF Tier I/II, SHIF (2.75%), and Affordable Housing Levy (1.5%).',
      'Download bulk M-Pesa B2C salary disbursement CSVs, printable payslips, and annual KRA P9A Tax Deduction Cards.'
    ],
    endpoints: ['GET /api/state (Payroll Register)', 'POST /api/run (Execute Monthly Statutory Run)', 'GET /api/export/b2c (M-Pesa Bulk Salary CSV)']
  },
  {
    slug: 'kejaledger',
    name: 'KejaLedger',
    port: 4500,
    dir: path.join(HOME, 'kejaledger'),
    archive: 'kejaledger-v1.0.tar.gz',
    price: 'KES 20,000 (Self-Hosted) / KES 3,500/mo',
    buyer: 'Landlords, Estate Agents & Apartment Management Companies',
    setupSteps: [
      'Add properties, house numbers (e.g., A1–B12), base monthly rent, and water/garbage meter rates.',
      'Connect your M-Pesa Paybill C2B Validation/Confirmation URL so tenant payments auto-match by House Number.',
      'Generate one-click WhatsApp arrears reminders and monthly Landlord Remittance Statements.'
    ],
    endpoints: ['GET /api/state (Units & Arrears)', 'POST /api/payment (Reconcile Rent Receipt)', 'GET /api/export/statement (Landlord Payout CSV)']
  },
  {
    slug: 'dukastock-ke',
    name: 'DukaStock KE',
    port: 4600,
    dir: path.join(HOME, 'dukastock-ke'),
    archive: 'dukastock-ke-v1.0.tar.gz',
    price: 'KES 15,000 (Self-Hosted) / KES 2,500/mo',
    buyer: 'Chemists, Mini-Marts, Cosmetics & Wholesale Distributors',
    setupSteps: [
      'Scan or enter product barcodes, batch numbers, buying/selling prices, and expiry dates.',
      'Monitor the 30-day FEFO (First-Expired, First-Out) alert panel to clear expiring stock before loss.',
      'Generate supplier Local Purchase Orders (LPOs) automatically when items drop below reorder thresholds.'
    ],
    endpoints: ['GET /api/state (Inventory & Expiry Alerts)', 'POST /api/stock (Receive / Deduct Stock)', 'GET /api/export/valuation (Stock Valuation CSV)']
  },
  {
    slug: 'chamavault-ke',
    name: 'ChamaVault KE',
    port: 4700,
    dir: path.join(HOME, 'chamavault-ke'),
    archive: 'chamavault-ke-v1.0.tar.gz',
    price: 'KES 22,000 (Self-Hosted) / KES 4,000/mo',
    buyer: 'Investment Chamas, Table Banking Groups & Micro-Saccos',
    setupSteps: [
      'Register group members, monthly share contribution targets, and interest rates.',
      'Auto-post M-Pesa Paybill member deposits and track live equity ownership percentages.',
      'Issue 3x guarantor-backed member loans with automated repayment schedules and printable member statements.'
    ],
    endpoints: ['GET /api/state (Shares & Loan Book)', 'POST /api/contribution (Post Member Deposit)', 'GET /api/export/members (Member Statement CSV)']
  },
  {
    slug: 'shulefees-ke',
    name: 'ShuleFees KE',
    port: 4900,
    dir: path.join(HOME, 'shulefees-ke'),
    archive: 'shulefees-ke-v1.0.tar.gz',
    price: 'KES 25,000 (Self-Hosted) / KES 4,500/mo',
    buyer: 'Private Academies, Junior Secondary Schools & TVET Colleges',
    setupSteps: [
      'Upload student Admission Numbers, classes, term tuition structures, and transport/lunch add-ons.',
      'Link school Paybill C2B callback to credit student fee ledgers automatically using Admission Number as Account Reference.',
      'Print official school fee receipts and send instant WhatsApp fee balance notices to guardians.'
    ],
    endpoints: ['GET /api/state (Fee Balances)', 'POST /api/fee (Record Fee Payment)', 'GET /api/export/arrears (Term Arrears CSV)']
  },
  {
    slug: 'saccoroute-ke',
    name: 'SaccoRoute KE',
    port: 5000,
    dir: path.join(HOME, 'saccoroute-ke'),
    archive: 'saccoroute-ke-v1.0.tar.gz',
    price: 'KES 25,000 (Self-Hosted) / KES 4,500/mo',
    buyer: 'Matatu Saccos, PSV Fleet Owners & Shuttle Operators',
    setupSteps: [
      'Register fleet number plates, assigned drivers, daily remittance targets, and NTSA/Insurance expiry dates.',
      'Log stage marshal collections and M-Pesa Till remittances alongside daily fuel deductions.',
      'Export end-of-day net surplus settlement sheets for vehicle owners and Sacco management.'
    ],
    endpoints: ['GET /api/state (Live Fleet Board)', 'POST /api/remit (Post Stage/M-Pesa Remittance)', 'GET /api/export/csv (Daily Settlement CSV)']
  },
  {
    slug: 'afyaclinic-ke',
    name: 'AfyaClinic KE',
    port: 5100,
    dir: path.join(HOME, 'afyaclinic-ke'),
    archive: 'afyaclinic-ke-v1.0.tar.gz',
    price: 'KES 28,000 (Self-Hosted) / KES 5,000/mo',
    buyer: 'Outpatient Clinics, Nursing Homes, Dental Centres & Pharmacies',
    setupSteps: [
      'Configure consultation fees, lab panels, pharmacy stock tariffs, and SHA (Social Health Authority) benefit caps.',
      'Log OPD patient encounters splitting SHA tariff coverage from M-Pesa patient co-payments.',
      'Export clean SHA batch claim CSVs at month-end for seamless reimbursement reconciliation.'
    ],
    endpoints: ['GET /api/state (OPD Queue & Revenue)', 'POST /api/visit (Record Encounter & Co-Pay)', 'GET /api/export/sha-claims (SHA Claims Batch CSV)']
  },
  {
    slug: 'agrosoko-erp',
    name: 'AgroSoko ERP',
    port: 5200,
    dir: path.join(HOME, 'agrosoko-erp'),
    archive: 'agrosoko-erp-v1.0.tar.gz',
    price: 'KES 30,000 (Self-Hosted) / KES 5,500/mo',
    buyer: 'Dairy Co-operatives, Coffee Factories, Tea Buying Centres & Grain Aggregators',
    setupSteps: [
      'Register farmer member numbers, M-Pesa payout phone numbers, and seasonal per-kg/liter payout rates.',
      'Record daily milk/cherry/tea weight intakes and deduct agrovet feed or fertilizer advances automatically.',
      'Export net monthly M-Pesa B2C bulk farmer payout CSVs with zero manual spreadsheet errors.'
    ],
    endpoints: ['GET /api/state (Farmer Intake Ledger)', 'POST /api/intake (Log Delivery & Credit)', 'GET /api/export/b2c-payout (M-Pesa B2C Payout CSV)']
  },
  {
    slug: 'mjenzisite-ke',
    name: 'MjenziSite KE',
    port: 5300,
    dir: path.join(HOME, 'mjenzisite-ke'),
    archive: 'mjenzisite-ke-v1.0.0.tar.gz',
    price: "KES 30,000 (Self-Hosted) / KES 5,500/mo",
    buyer: "Construction Contractors, Real Estate Developers, Hardware Yards & Quantity Surveyors",
    setupSteps: ["Create active construction site BOQ phases.","Log daily deliveries and fundi attendance.","Export weekly M-Pesa B2C fundi payroll CSVs."],
    endpoints: ["GET /api/state","POST /api/deliveries","GET /api/export/csv"]
  },
  {
    slug: 'mzigotrack-ke',
    name: 'MzigoTrack KE',
    port: 5400,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'mzigotrack-ke'),
    archive: 'mzigotrack-ke-v1.0.0.tar.gz',
    price: "KES 28,000 (Self-Hosted) / KES 5,000/mo",
    buyer: "Upcountry Courier Companies, Sacco Parcel Desks & Riders",
    setupSteps: ["Configure origin/destination towns and tariffs.","Generate waybills and scan parcels.","Reconcile rider M-Pesa COD collections via CSV."],
    endpoints: ["GET /api/state","POST /api/waybills","GET /api/export/csv"]
  },
  {
    slug: 'visimapay-ke',
    name: 'VisimaPay KE',
    port: 5500,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'visimapay-ke'),
    archive: 'visimapay-ke-v1.0.0.tar.gz',
    price: "KES 26,000 (Self-Hosted) / KES 4,800/mo",
    buyer: "Private Borehole Operators, Community Water Projects & Estate Vendors",
    setupSteps: ["Register customer meter numbers and tariffs.","Submit monthly meter readings.","Export aging arrears schedules in CSV format."],
    endpoints: ["GET /api/state","POST /api/readings","GET /api/export/csv"]
  },
  {
    slug: 'dawavault-ke',
    name: 'DawaVault KE',
    port: 5600,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'dawavault-ke'),
    archive: 'dawavault-ke-v1.0.0.tar.gz',
    price: "KES 30,000 (Self-Hosted) / KES 5,500/mo",
    buyer: "Retail Chemists, Hospital Pharmacies & Wholesale Distributors",
    setupSteps: ["Import drug formulary with PPB batch numbers.","Dispense items with automatic FEFO expiry alerts.","Export PPB controlled-drug and KRA eTIMS CSVs."],
    endpoints: ["GET /api/state","POST /api/dispense","GET /api/export/csv"]
  },
  {
    slug: 'chamaledger-ke',
    name: 'ChamaLedger KE',
    port: 5700,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'chamaledger-ke'),
    archive: 'chamaledger-ke-v1.0.0.tar.gz',
    price: "KES 25,000 (Self-Hosted) / KES 4,500/mo",
    buyer: "Investment Chamas, Table Banking Groups, Welfare Associations & Merry-Go-Rounds",
    setupSteps: ["Configure monthly contribution target and merry-go-round rotation.","Record M-Pesa C2B Paybill contributions and table-banking loans.","Export audited member equity CSV sheets for AGM sign-off."],
    endpoints: ["GET /api/state","POST /api/records","GET /api/export/csv"]
  },
  {
    slug: 'wakilicase-ke',
    name: 'WakiliCase KE',
    port: 5800,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'wakilicase-ke'),
    archive: 'wakilicase-ke-v1.0.0.tar.gz',
    price: "KES 40,000 (Self-Hosted) / KES 7,000/mo",
    buyer: "Law Firms, Advocates Chambers, Conveyancing Practices & Corporate Legal Departments",
    setupSteps: ["Register chamber advocates, LSK practice numbers, and client trust accounts.","Log High Court, ELRC, and ELC matters with next cause-list dates.","Export KRA eTIMS legal billing CSV schedules."],
    endpoints: ["GET /api/state","POST /api/records","GET /api/export/csv"]
  },
  {
    slug: 'mafutafleet-ke',
    name: 'MafutaFleet KE',
    port: 5900,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'mafutafleet-ke'),
    archive: 'mafutafleet-ke-v1.0.0.tar.gz',
    price: "KES 45,000 (Self-Hosted) / KES 8,000/mo",
    buyer: "Independent Petrol Stations, Oil Marketing Depots, Commercial Fleet Yards & LPG Distributors",
    setupSteps: ["Configure underground tank capacities (PMS, AGO, IK, LPG) and pump nozzles.","Enter opening/closing pump totalizers and dip readings per shift.","Reconcile M-Pesa Till drops against fleet credit LPOs via CSV."],
    endpoints: ["GET /api/state","POST /api/records","GET /api/export/csv"]
  },
  {
    slug: 'bimabroker-ke',
    name: 'BimaBroker KE',
    port: 6000,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'bimabroker-ke'),
    archive: 'bimabroker-ke-v1.0.0.tar.gz',
    price: "KES 38,000 (Self-Hosted) / KES 6,500/mo",
    buyer: "IRA-Licensed Insurance Agencies, Bancassurance Desks, Motor Cover Brokers & Medical Underwriters",
    setupSteps: ["Register partner underwriters (APA, Jubilee, Britam, Old Mutual, CIC).","Capture policy schedules, AKI certificates, and renewal dates.","Export monthly insurer bordereaux and IRA commission CSV reports."],
    endpoints: ["GET /api/state","POST /api/records","GET /api/export/csv"]
  }
];

let masterDoc = `# NEXUS FORGE — Kenya B2B Commercial Software Suite\n## Complete Buyer Onboarding & Deployment Playbook (All 17 Products)\n\n`;
masterDoc += `**System Requirements (Self-Hosted VPS or Local Server):**\n- Ubuntu 22.04 / 24.04 LTS (or Debian 12 / Windows WSL2)\n- Node.js v20+ (Zero external \`npm install\` dependencies required)\n- 512 MB RAM minimum • Atomic JSON file persistence included\n\n---\n\n`;

for (const g of GUIDES) {
  const readme = `# ${g.name} — Client README & Buyer Onboarding Guide

## 1. Product Overview
- **Target Industry:** ${g.buyer}
- **Commercial Licensing:** ${g.price}
- **Default Service Port:** \`${g.port}\`
- **Architecture:** Zero-dependency Node.js engine with atomic local JSON storage and CSV accounting exports.

## 2. Quick-Start Installation (Ubuntu / Debian VPS)
1. Upload \`${g.archive}\` and \`install.sh\` to your server.
2. Run the automated systemd installer:
   \`\`\`bash
   sudo bash install.sh ${g.archive} ${g.port}
   \`\`\`
3. Open your browser at \`http://<YOUR-SERVER-IP>:${g.port}\` (or reverse-proxy via Nginx/Caddy with SSL).

## 3. Day-1 Operational Onboarding Checklist
${g.setupSteps.map((s, i) => `${i + 1}. ${s}`).join('\n')}

## 4. Core REST API & Export Endpoints
${g.endpoints.map(e => `- \`${e}\``).join('\n')}

## 5. Backup & License Support
- Back up the \`data/\` directory daily via cron or rsync.
- Keep your \`NXF-${g.slug.toUpperCase()}-...\` activation key stored safely for priority upgrades.
`;

  if (fs.existsSync(g.dir)) {
    fs.writeFileSync(path.join(g.dir, 'README.md'), readme);
    const folderName = path.basename(g.dir);
    execSync(`tar -czf ~/kenya-b2b-suite-catalog/releases/${g.archive} -C ~ ${folderName}`);
    console.log(`Packaged ${g.name} with README.md -> releases/${g.archive}`);
  }
  masterDoc += readme + '\n---\n\n';
}

fs.writeFileSync(path.join(HOME, 'kenya-b2b-suite-catalog', 'releases', 'NEXUS-FORGE-BUYER-MANUALS.md'), masterDoc);
console.log('Generated Master Buyer Manual -> releases/NEXUS-FORGE-BUYER-MANUALS.md');
