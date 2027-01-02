import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import net from 'node:net';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';

const HOME = os.homedir();
const LICENSE_SECRET = process.env.NEXUS_LICENSE_SECRET || 'nexus-forge-ke-2026-master-hmac-key';

const PRODUCTS = [
  {
    slug: 'pesatax-etims',
    name: 'PesaTax eTIMS',
    port: 4300,
    dir: path.join(HOME, 'etims-mpesa-bridge'),
    archive: 'pesatax-etims-v1.0.tar.gz',
    category: 'RETAIL POS & KRA TAX COMPLIANCE',
    priceKes: 'KES 15,000 (Self-Hosted) / KES 2,500/mo',
    summary: 'Multi-item M-Pesa POS, Daraja STK Push, Input VAT deductions, Monthly iTax VAT3/TOT returns, Cashier PIN Lock & Shift Z-Reports.'
  },
  {
    slug: 'pesapayroll-ke',
    name: 'PesaPayroll KE',
    port: 4400,
    dir: path.join(HOME, 'pesapayroll-ke'),
    archive: 'pesapayroll-ke-v1.0.tar.gz',
    category: 'HR & STATUTORY PAYROLL',
    priceKes: 'KES 18,000 (Self-Hosted) / KES 3,000/mo',
    summary: 'Kenya PAYE, NSSF Tier I/II, SHIF (2.75%), Housing Levy (1.5%), Printable Payslips, KRA P9A Tax Cards & M-Pesa B2C salary CSVs.'
  },
  {
    slug: 'kejaledger',
    name: 'KejaLedger',
    port: 4500,
    dir: path.join(HOME, 'kejaledger'),
    archive: 'kejaledger-v1.0.tar.gz',
    category: 'REAL ESTATE & PROPERTY MANAGEMENT',
    priceKes: 'KES 20,000 (Self-Hosted) / KES 3,500/mo',
    summary: 'Monthly rent + water meter billing, Daraja C2B Paybill auto-matching, WhatsApp arrears reminders & Landlord remittance statements.'
  },
  {
    slug: 'dukastock-ke',
    name: 'DukaStock KE',
    port: 4600,
    dir: path.join(HOME, 'dukastock-ke'),
    archive: 'dukastock-ke-v1.0.tar.gz',
    category: 'PHARMACY, HARDWARE & RETAIL INVENTORY',
    priceKes: 'KES 15,000 (Self-Hosted) / KES 2,500/mo',
    summary: 'Barcode scan stock ledger, 30-day FEFO expiry alerts, low-stock supplier LPOs & stock valuation CSV exports.'
  },
  {
    slug: 'chamavault-ke',
    name: 'ChamaVault KE',
    port: 4700,
    dir: path.join(HOME, 'chamavault-ke'),
    archive: 'chamavault-ke-v1.0.tar.gz',
    category: 'SACCO & INVESTMENT CHAMA FINANCE',
    priceKes: 'KES 22,000 (Self-Hosted) / KES 4,000/mo',
    summary: 'Member share savings & equity %, Daraja C2B Paybill auto-posting, 3x guarantor-backed loans & printable member statements.'
  },
  {
    slug: 'shulefees-ke',
    name: 'ShuleFees KE',
    port: 4900,
    dir: path.join(HOME, 'shulefees-ke'),
    archive: 'shulefees-ke-v1.0.tar.gz',
    category: 'EDUCATION & SCHOOL BURSAR ERP',
    priceKes: 'KES 25,000 (Self-Hosted) / KES 4,500/mo',
    summary: 'Term fee & bursary billing, Daraja C2B Paybill student auto-matching, WhatsApp guardian reminders & official fee receipts.'
  },
  {
    slug: 'saccoroute-ke',
    name: 'SaccoRoute KE',
    port: 5000,
    dir: path.join(HOME, 'saccoroute-ke'),
    archive: 'saccoroute-ke-v1.0.tar.gz',
    category: 'MATATU SACCO & FLEET LOGISTICS',
    priceKes: 'KES 25,000 (Self-Hosted) / KES 4,500/mo',
    summary: 'Daily vehicle remittance tracking, Daraja Till reconciliation, stage marshal collections, fuel deductions & daily settlement CSVs.'
  },
  {
    slug: 'afyaclinic-ke',
    name: 'AfyaClinic KE',
    port: 5100,
    dir: path.join(HOME, 'afyaclinic-ke'),
    archive: 'afyaclinic-ke-v1.0.tar.gz',
    category: 'HEALTHCARE, OPD CLINIC & SHA BILLING',
    priceKes: 'KES 28,000 (Self-Hosted) / KES 5,000/mo',
    summary: 'Outpatient consultation & lab queue, SHA tariff claim estimator, M-Pesa co-pay reconciliation & SHA batch claim CSV exports.'
  },
  {
    slug: 'agrosoko-erp',
    name: 'AgroSoko ERP',
    port: 5200,
    dir: path.join(HOME, 'agrosoko-erp'),
    archive: 'agrosoko-erp-v1.0.tar.gz',
    category: 'AGRITECH, DAIRY & COFFEE CO-OP ERP',
    priceKes: 'KES 30,000 (Self-Hosted) / KES 5,500/mo',
    summary: 'Farmer weight/liter intake ledger, agrovet input credit deductions & bulk M-Pesa B2C farmer settlement CSV exports.'
  },
  {
    slug: 'mjenzisite-ke',
    name: 'MjenziSite KE',
    port: 5300,
    dir: path.join(HOME, 'mjenzisite-ke'),
    archive: 'mjenzisite-ke-v1.0.tar.gz',
    category: 'CONSTRUCTION, REAL ESTATE & CONTRACTOR ERP',
    priceKes: 'KES 30,000 (Self-Hosted) / KES 5,500/mo',
    summary: 'BOQ budget variance tracking, hardware material delivery ledger & weekly fundi M-Pesa B2C wage CSV exports.'
  },
  {
    slug: 'mzigotrack-ke',
    name: 'MzigoTrack KE',
    port: 5400,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'mzigotrack-ke'),
    archive: 'mzigotrack-ke-v1.2.0.tar.gz',
    category: 'LOGISTICS, COURIER & FLEET WAYBILL ERP',
    priceKes: 'KES 28,000 (Self-Hosted) / KES 5,000/mo',
    summary: "Parcel waybill barcode tracking, rider M-Pesa COD reconciliation, hub manifest dispatch, and SMS delivery alerts."
  },
  {
    slug: 'visimapay-ke',
    name: 'VisimaPay KE',
    port: 5500,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'visimapay-ke'),
    archive: 'visimapay-ke-v1.2.0.tar.gz',
    category: 'WATER UTILITY, BOREHOLE & ESTATE METERING ERP',
    priceKes: 'KES 26,000 (Self-Hosted) / KES 4,800/mo',
    summary: "Borehole & water vendor cubic-meter meter billing, M-Pesa Paybill auto-receipting, disconnection notices, and arrears CSV exports."
  },
  {
    slug: 'dawavault-ke',
    name: 'DawaVault KE',
    port: 5600,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'dawavault-ke'),
    archive: 'dawavault-ke-v1.2.0.tar.gz',
    category: 'PHARMACY, CHEMIST & PPB BATCH INVENTORY ERP',
    priceKes: 'KES 30,000 (Self-Hosted) / KES 5,500/mo',
    summary: "Pharmacy & Poisons Board (PPB) batch/expiry FEFO tracking, controlled-drug register, POS M-Pesa checkout, and KRA eTIMS CSV exports."
  },
  {
    slug: 'chamaledger-ke',
    name: 'ChamaLedger KE',
    port: 5700,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'chamaledger-ke'),
    archive: 'chamaledger-ke-v1.2.0.tar.gz',
    category: 'CHAMA, TABLE BANKING & INVESTMENT CLUB ERP',
    priceKes: 'KES 25,000 (Self-Hosted) / KES 4,500/mo',
    summary: "Automated merry-go-round payout rotation, table-banking loan & interest ledger, member fine tracker, and M-Pesa C2B contribution CSV exports."
  },
  {
    slug: 'wakilicase-ke',
    name: 'WakiliCase KE',
    port: 5800,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'wakilicase-ke'),
    archive: 'wakilicase-ke-v1.2.0.tar.gz',
    category: 'LEGAL PRACTICE & ADVOCATES CHAMBERS ERP',
    priceKes: 'KES 40,000 (Self-Hosted) / KES 7,000/mo',
    summary: "Court docket & cause-list tracker, client trust/retainer ledger, Advocates Remuneration Order (ARO) fee estimator, and KRA eTIMS fee-note CSV exports."
  },
  {
    slug: 'mafutafleet-ke',
    name: 'MafutaFleet KE',
    port: 5900,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'mafutafleet-ke'),
    archive: 'mafutafleet-ke-v1.2.0.tar.gz',
    category: 'PETROL STATION & FUEL DEPOT FORECOURT ERP',
    priceKes: 'KES 45,000 (Self-Hosted) / KES 8,000/mo',
    summary: "Underground tank dip-stick vs. pump meter variance reconciliation, shift attendant M-Pesa Till drops, corporate fleet credit cards, and EPRA compliance logs."
  },
  {
    slug: 'bimabroker-ke',
    name: 'BimaBroker KE',
    port: 6000,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'bimabroker-ke'),
    archive: 'bimabroker-ke-v1.2.0.tar.gz',
    category: 'INSURANCE AGENCY & BROKERAGE ERP',
    priceKes: 'KES 38,000 (Self-Hosted) / KES 6,500/mo',
    summary: "Motor PSV/Private & Medical policy renewal pipeline, IRA commission & premium remittance ledger, insurer bordereaux CSV exports, and expiry alerts."
  },
  {
    slug: 'hospitalitypos-ke',
    name: 'HospitalityPOS KE',
    port: 6100,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'hospitalitypos-ke'),
    archive: 'hospitalitypos-ke-v1.2.0.tar.gz',
    category: 'RESTAURANT, LOUNGE & HOSPITALITY POS ERP',
    priceKes: 'KES 35,000 (Self-Hosted) / KES 6,000/mo',
    summary: "Table & waiter order tracking, M-Pesa Till instant payment verification, bar/kitchen stock variance control, and 16% VAT + 2% Tourism Catering Levy Z-reports."
  },
  {
    slug: 'microlend-ke',
    name: 'MicroLend KE',
    port: 6200,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'microlend-ke'),
    archive: 'microlend-ke-v1.2.0.tar.gz',
    category: 'DIGITAL CREDIT (DCP), MFI & LOGBOOK LENDING ERP',
    priceKes: 'KES 48,000 (Self-Hosted) / KES 8,500/mo',
    summary: "CBK-compliant loan origination, CRB clearance & collateral/logbook registry, reducing-balance/flat repayment schedules, and M-Pesa B2C/C2B arrears tracking."
  },
  {
    slug: 'coldchain-agro-ke',
    name: 'ColdChain Agro KE',
    port: 6300,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'coldchain-agro-ke'),
    archive: 'coldchain-agro-ke-v1.2.0.tar.gz',
    category: 'DAIRY COOPERATIVE, HORTICULTURE & COLD-ROOM ERP',
    priceKes: 'KES 42,000 (Self-Hosted) / KES 7,500/mo',
    summary: "Farmer morning/evening milk weight & quality grading, cold-room batch traceability, agrovet input deductions, and bi-weekly M-Pesa B2C farmer payout CSVs."
  },
  {
    slug: 'clearanceport-ke',
    name: 'ClearancePort KE',
    port: 6400,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'clearanceport-ke'),
    archive: 'clearanceport-ke-v1.2.0.tar.gz',
    category: 'CLEARING, FORWARDING & MOMBASA PORT LOGISTICS ERP',
    priceKes: 'KES 50,000 (Self-Hosted) / KES 9,000/mo',
    summary: "KRA iCMS IDF & Customs Entry tracker, KPA port storage demurrage countdowns, shipping-line Delivery Order (DO) fees, and client agency fee invoices."
  },
  {
    slug: 'labmedics-ke',
    name: 'LabMedics KE',
    port: 6500,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'labmedics-ke'),
    archive: 'labmedics-ke-v1.2.0.tar.gz',
    category: 'DIAGNOSTIC LAB & PATHOLOGY ERP',
    priceKes: 'KES 38,000 (Self-Hosted) / KES 6,500/mo',
    summary: "KMPDC lab test orders, reagent stock tracking, SHA/insurance claims, and SMS result codes."
  },
  {
    slug: 'opticare-ke',
    name: 'OptiCare KE',
    port: 6600,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'opticare-ke'),
    archive: 'opticare-ke-v1.2.0.tar.gz',
    category: 'OPTICAL & DENTAL CLINIC ERP',
    priceKes: 'KES 35,000 (Self-Hosted) / KES 6,000/mo',
    summary: "Frame/lens stock, Rx orders, SHA/Jubilee pre-authorizations, and M-Pesa Till receipts."
  },
  {
    slug: 'vetagrovet-ke',
    name: 'VetAgrovet KE',
    port: 6700,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'vetagrovet-ke'),
    archive: 'vetagrovet-ke-v1.2.0.tar.gz',
    category: 'VETERINARY & AGROVET ERP',
    priceKes: 'KES 28,000 (Self-Hosted) / KES 5,000/mo',
    summary: "DVS animal drug batch tracking, vaccination/AI logs, farmer credit, and KRA eTIMS CSVs."
  },
  {
    slug: 'garageauto-ke',
    name: 'GarageAuto KE',
    port: 6800,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'garageauto-ke'),
    archive: 'garageauto-ke-v1.2.0.tar.gz',
    category: 'AUTO GARAGE & SPARES ERP',
    priceKes: 'KES 32,000 (Self-Hosted) / KES 5,500/mo',
    summary: "Vehicle job cards, mechanic labor splits, spare-part markups, and insurance assessment quotes."
  },
  {
    slug: 'carwashdetailing-ke',
    name: 'CarWashDetailing KE',
    port: 6900,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'carwashdetailing-ke'),
    archive: 'carwashdetailing-ke-v1.2.0.tar.gz',
    category: 'CAR WASH & DETAILING ERP',
    priceKes: 'KES 22,000 (Self-Hosted) / KES 4,000/mo',
    summary: "Vehicle plate check-in, attendant commission splits, M-Pesa Till verification, and fleet wash tabs."
  },
  {
    slug: 'salonspapro-ke',
    name: 'SalonSpaPro KE',
    port: 7000,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'salonspapro-ke'),
    archive: 'salonspapro-ke-v1.2.0.tar.gz',
    category: 'SALON, BARBERSHOP & SPA ERP',
    priceKes: 'KES 24,000 (Self-Hosted) / KES 4,200/mo',
    summary: "Stylist commission splits, back-bar product tracking, M-Pesa Till verification, and VIP packages."
  },
  {
    slug: 'gympulse-ke',
    name: 'GymPulse KE',
    port: 7100,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'gympulse-ke'),
    archive: 'gympulse-ke-v1.2.0.tar.gz',
    category: 'GYM & FITNESS STUDIO ERP',
    priceKes: 'KES 26,000 (Self-Hosted) / KES 4,500/mo',
    summary: "Membership expiry tracking, personal trainer session logs, and M-Pesa Paybill auto-renewals."
  },
  {
    slug: 'dobidryclean-ke',
    name: 'DobiDryClean KE',
    port: 7200,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'dobidryclean-ke'),
    archive: 'dobidryclean-ke-v1.2.0.tar.gz',
    category: 'DRY CLEANER & LAUNDROMAT ERP',
    priceKes: 'KES 25,000 (Self-Hosted) / KES 4,500/mo',
    summary: "Garment tag barcode tracking, stain notes, express surcharges, and pickup alerts."
  },
  {
    slug: 'bakerymill-ke',
    name: 'BakeryMill KE',
    port: 7300,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'bakerymill-ke'),
    archive: 'bakerymill-ke-v1.2.0.tar.gz',
    category: 'BAKERY & GRAIN MILL ERP',
    priceKes: 'KES 36,000 (Self-Hosted) / KES 6,200/mo',
    summary: "Flour sack yields, delivery van route dispatch, crate returns, and supermarket LPOs."
  },
  {
    slug: 'butcherycold-ke',
    name: 'ButcheryCold KE',
    port: 7400,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'butcherycold-ke'),
    archive: 'butcherycold-ke-v1.2.0.tar.gz',
    category: 'BUTCHERY & MEAT DEPOT ERP',
    priceKes: 'KES 30,000 (Self-Hosted) / KES 5,200/mo',
    summary: "Carcass cold-weight shrinkage variance, cut-grade pricing, M-Pesa Till drops, and hotel LPOs."
  },
  {
    slug: 'gascylinder-ke',
    name: 'GasCylinder KE',
    port: 7500,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'gascylinder-ke'),
    archive: 'gascylinder-ke-v1.2.0.tar.gz',
    category: 'LPG GAS DISTRIBUTOR ERP',
    priceKes: 'KES 34,000 (Self-Hosted) / KES 5,800/mo',
    summary: "6kg/13kg/50kg empty-vs-filled shell tracking, rider van reconciliation, and EPRA logs."
  },
  {
    slug: 'solarpaygo-ke',
    name: 'SolarPayGo KE',
    port: 7600,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'solarpaygo-ke'),
    archive: 'solarpaygo-ke-v1.2.0.tar.gz',
    category: 'SOLAR PAYG & PUMP ERP',
    priceKes: 'KES 42,000 (Self-Hosted) / KES 7,200/mo',
    summary: "PAYG installment plans, M-Pesa Paybill unlock tokens, commissioning, and warranty serials."
  },
  {
    slug: 'ispwifibill-ke',
    name: 'ISPWifiBill KE',
    port: 7700,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'ispwifibill-ke'),
    archive: 'ispwifibill-ke-v1.2.0.tar.gz',
    category: 'LOCAL FIBER ISP BILLING ERP',
    priceKes: 'KES 40,000 (Self-Hosted) / KES 6,800/mo',
    summary: "PPPoE/Hotspot subscriber renewals, M-Pesa Paybill auto-reconnection, ONT serials, and CAK CSVs."
  },
  {
    slug: 'guardpatrol-ke',
    name: 'GuardPatrol KE',
    port: 7800,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'guardpatrol-ke'),
    archive: 'guardpatrol-ke-v1.2.0.tar.gz',
    category: 'PRIVATE SECURITY & GUARDING ERP',
    priceKes: 'KES 44,000 (Self-Hosted) / KES 7,500/mo',
    summary: "PSRA guard deployment rosters, shift attendance, equipment handovers, and client site billing."
  },
  {
    slug: 'eventtenthire-ke',
    name: 'EventTentHire KE',
    port: 7900,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'eventtenthire-ke'),
    archive: 'eventtenthire-ke-v1.2.0.tar.gz',
    category: 'EVENTS, TENT/PA HIRE & CATERING ERP',
    priceKes: 'KES 28,000 (Self-Hosted) / KES 4,800/mo',
    summary: "Tent/chair/PA dispatch & breakage deposits, event date calendar, and M-Pesa milestone receipts."
  },
  {
    slug: 'printstudio-ke',
    name: 'PrintStudio KE',
    port: 8000,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'printstudio-ke'),
    archive: 'printstudio-ke-v1.2.0.tar.gz',
    category: 'PRINTING PRESS & SIGNAGE ERP',
    priceKes: 'KES 27,000 (Self-Hosted) / KES 4,800/mo',
    summary: "Job-ticket estimator (banners, cards, merch), media wastage tracking, and KRA eTIMS LPO billing."
  },
  {
    slug: 'toursafari-ke',
    name: 'TourSafari KE',
    port: 8100,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'toursafari-ke'),
    archive: 'toursafari-ke-v1.2.0.tar.gz',
    category: 'TOUR OPERATOR & SAFARI FLEET ERP',
    priceKes: 'KES 46,000 (Self-Hosted) / KES 8,000/mo',
    summary: "USD/KES safari quotes, KWS park & conservancy fee splits, driver allowances, and TRA Levy exports."
  },
  {
    slug: 'drivingschool-ke',
    name: 'DrivingSchool KE',
    port: 8200,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'drivingschool-ke'),
    archive: 'drivingschool-ke-v1.2.0.tar.gz',
    category: 'NTSA DRIVING SCHOOL ERP',
    priceKes: 'KES 30,000 (Self-Hosted) / KES 5,200/mo',
    summary: "NTSA TIMS/PDL student tracking, practical lesson logs, vehicle fuel logs, and installment fees."
  },
  {
    slug: 'estatehoa-ke',
    name: 'EstateHOA KE',
    port: 8300,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'estatehoa-ke'),
    archive: 'estatehoa-ke-v1.2.0.tar.gz',
    category: 'GATED COMMUNITY & HOA ERP',
    priceKes: 'KES 32,000 (Self-Hosted) / KES 5,500/mo',
    summary: "Monthly service-charge billing, M-Pesa Paybill reconciliation, visitor gate passes, and AGM ledgers."
  },
  {
    slug: 'wasterecycle-ke',
    name: 'WasteRecycle KE',
    port: 8400,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'wasterecycle-ke'),
    archive: 'wasterecycle-ke-v1.2.0.tar.gz',
    category: 'GARBAGE & RECYCLING ERP',
    priceKes: 'KES 34,000 (Self-Hosted) / KES 5,800/mo',
    summary: "Estate collection route subscriptions, weighbridge scrap/PET intake payouts, and NEMA manifests."
  },
  {
    slug: 'saccodividend-ke',
    name: 'SaccoDividend KE',
    port: 8500,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'saccodividend-ke'),
    archive: 'saccodividend-ke-v1.2.0.tar.gz',
    category: 'SASRA SACCO DIVIDEND & REBATE ERP',
    priceKes: 'KES 55,000 (Self-Hosted) / KES 9,500/mo',
    summary: "Member share-capital dividend & BOSA deposit interest-rebate calculator, 5% KRA withholding tax deduction, and bulk M-Pesa B2C payout CSVs."
  },
  {
    slug: 'tenderbid-ke',
    name: 'TenderBid KE',
    port: 8600,
    dir: path.join(HOME, 'kenya-b2b-suite-catalog', 'engines', 'tenderbid-ke'),
    archive: 'tenderbid-ke-v1.2.0.tar.gz',
    category: 'PPRA / IFMIS TENDER & AGPO BID ERP',
    priceKes: 'KES 45,000 (Self-Hosted) / KES 7,800/mo',
    summary: "PPRA/IFMIS tender pipeline, bank bid-bond expiry alerts, BOQ markup estimator, and KRA TCC/CR12/AGPO compliance tracking."
  }
];

function checkOnline(port) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(250);
    socket.on('connect', () => { socket.destroy(); resolve(true); });
    socket.on('timeout', () => { socket.destroy(); resolve(false); });
    socket.on('error', () => { socket.destroy(); resolve(false); });
    socket.connect(port, '127.0.0.1');
  });
}

function signLicense({ clientName, productSlug, tier, expiresAt }) {
  const payload = `${clientName.trim()}|${productSlug}|${tier}|${expiresAt}`;
  const sig = crypto.createHmac('sha256', LICENSE_SECRET).update(payload).digest('hex').slice(0, 16).toUpperCase();
  const encoded = Buffer.from(payload).toString('base64url');
  return `NXF-${productSlug.toUpperCase()}-${encoded}.${sig}`;
}

function verifyLicense(key) {
  try {
    const parts = key.split('-');
    if (parts.length < 3 || parts[0] !== 'NXF') return { valid: false, reason: 'Invalid prefix' };
    const tail = key.slice(key.lastIndexOf('-') + 1);
    const [encoded, sig] = tail.split('.');
    const payload = Buffer.from(encoded, 'base64url').toString('utf8');
    const expected = crypto.createHmac('sha256', LICENSE_SECRET).update(payload).digest('hex').slice(0, 16).toUpperCase();
    if (sig !== expected) return { valid: false, reason: 'Signature mismatch' };
    const [clientName, productSlug, tier, expiresAt] = payload.split('|');
    const expired = expiresAt !== 'PERPETUAL' && new Date(expiresAt) < new Date();
    return { valid: !expired, clientName, productSlug, tier, expiresAt, reason: expired ? 'License expired' : 'Active' };
  } catch {
    return { valid: false, reason: 'Malformed key' };
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1:4000');

  
  if (req.method === "GET" && url.pathname === "/manual") {
    const md = fs.readFileSync(path.resolve("releases/NEXUS-FORGE-BUYER-MANUALS.md"), "utf8");
    const escaped = md.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    res.writeHead(200, { "Content-Type": "text/html" });
    return res.end(`<!doctype html><html><head><meta charset="utf-8"><title>NEXUS FORGE Buyer Manuals (PDF Ready)</title>
    <style>body{font-family:system-ui,sans-serif;max-width:860px;margin:32px auto;padding:0 20px;line-height:1.6;color:#0f172a}
    .bar{display:flex;justify-content:space-between;align-items:center;background:#0f172a;color:#fff;padding:12px 18px;border-radius:8px;margin-bottom:24px}
    button{background:#22c55e;color:#052e16;border:none;padding:8px 14px;border-radius:6px;font-weight:700;cursor:pointer}
    pre{white-space:pre-wrap;font-family:inherit;font-size:0.95rem}
    @media print{.bar{display:none}}</style></head><body>
    <div class="bar"><strong>NEXUS FORGE — 9-Product Buyer Onboarding Playbook</strong><button onclick="window.print()">Print / Save as PDF</button></div>
    <pre>${escaped}</pre></body></html>`);
  }

  
  if (req.method === "GET" && url.pathname === "/pitch") {
    const raw = fs.readFileSync(path.resolve("releases/NEXUS-FORGE-SALES-KIT.md"), "utf8");
    const sections = raw.split("## ").slice(1).map((blk, i) => {
      const lines = blk.trim().split("\n");
      const title = lines[0];
      const msg = lines.slice(1).join("\n").trim();
      return "<div style=\"background:#101724;border:1px solid #1e293b;border-radius:10px;padding:16px;margin-bottom:14px;\"><div style=\"display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;\"><strong style=\"color:#38bdf8;\">" + title + "</strong><button onclick=\"navigator.clipboard.writeText(document.getElementById('m" + i + "').innerText);this.innerText='Copied ✓'\" style=\"background:#22c55e;color:#052e16;border:none;padding:6px 12px;border-radius:6px;font-weight:700;cursor:pointer;\">Copy Pitch</button></div><p id=\"m" + i + "\" style=\"margin:0;color:#e2e8f0;line-height:1.5;font-size:.92rem;\">" + msg + "</p></div>";
    }).join("");
    res.writeHead(200, { "Content-Type": "text/html" });
    return res.end("<!doctype html><html><head><meta charset=\"utf-8\"><title>NEXUS FORGE — Sales Pitch Kit</title></head><body style=\"background:#080c14;color:#f8fafc;font-family:system-ui,sans-serif;max-width:900px;margin:28px auto;padding:0 20px;\"><h2>NEXUS FORGE — One-Click WhatsApp & LinkedIn Pitch Kit</h2>" + sections + "</body></html>");
  }

  if (req.method === 'GET' && url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    return res.end(fs.readFileSync(path.resolve('public/index.html')));
  }

  if (req.method === 'GET' && url.pathname === '/api/suite/audit') {
    const enginesDir = path.resolve('engines');
    const engineSlugs = fs.existsSync(enginesDir)
      ? fs.readdirSync(enginesDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)
      : [];
    const results = engineSlugs.map((slug) => {
      const dir = path.join(enginesDir, slug);
      const hasPkg = fs.existsSync(path.join(dir, 'package.json'));
      const hasSrc = fs.existsSync(path.join(dir, 'src'));
      const hasTests = fs.existsSync(path.join(dir, 'tests')) || fs.existsSync(path.join(dir, 'test'));
      return { slug, ready: hasPkg && hasSrc && hasTests, hasPkg, hasSrc, hasTests };
    });
    const readyCount = results.filter((r) => r.ready).length;
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({
      totalEngines: results.length,
      readyCount,
      scorePct: results.length ? Math.round((readyCount / results.length) * 100) : 100,
      auditedAt: new Date().toISOString(),
      engines: results
    }));
  }

  if (req.method === 'POST' && url.pathname === '/api/suite/backup-all') {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const dest = path.resolve('backups', `nexus-snapshot-${stamp}`);
    fs.mkdirSync(dest, { recursive: true });
    const files = ['control-hub.json', 'bundles.json', 'master-47-demo-keys.csv', 'data/sales.json'];
    let copied = 0;
    for (const f of files) {
      const full = path.resolve(f);
      if (fs.existsSync(full)) {
        fs.copyFileSync(full, path.join(dest, path.basename(f)));
        copied++;
      }
    }
    res.writeHead(201, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, backupDir: dest, filesCopied: copied, createdAt: new Date().toISOString() }));
  }

  const ACTIVE_FLEET = global.__NEXUS_FLEET || (global.__NEXUS_FLEET = new Map());
  const LICENSES_FILE = path.resolve('data/licenses.json');
  const readLicenses = () => {
    try { return JSON.parse(fs.readFileSync(LICENSES_FILE, 'utf8')); } catch { return []; }
  };
  const writeLicenses = (list) => {
    fs.mkdirSync(path.dirname(LICENSES_FILE), { recursive: true });
    fs.writeFileSync(LICENSES_FILE, JSON.stringify(list, null, 2));
  };

  if (req.method === 'GET' && url.pathname === '/api/licenses') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ licenses: readLicenses() }));
  }

  if (req.method === 'POST' && url.pathname === '/api/license/revoke') {
    let body = '';
    req.on('data', (c) => body += c);
    req.on('end', () => {
      try {
        const { licenseKey } = JSON.parse(body);
        const list = readLicenses().map((item) => item.licenseKey === licenseKey ? { ...item, revoked: true, revokedAt: new Date().toISOString() } : item);
        writeLicenses(list);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true }));
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid request' }));
      }
    });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/fleet/status') {
    const running = [];
    for (const [slug, info] of ACTIVE_FLEET.entries()) {
      running.push({ slug, pid: info.pid, port: info.port, startedAt: info.startedAt });
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ running }));
  }

  if (req.method === 'POST' && url.pathname.startsWith('/api/fleet/stop/')) {
    const slug = url.pathname.split('/').pop();
    const info = ACTIVE_FLEET.get(slug);
    if (info && info.pid) {
      try { process.kill(info.pid); } catch {}
      ACTIVE_FLEET.delete(slug);
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, stopped: slug }));
  }

  if (req.method === 'POST' && url.pathname === '/api/catalog/brochure') {
    let md = `# NEXUS FORGE — Kenyan SME & Enterprise B2B Software Suite (v1.2.0)\n\n`;
    md += `**${PRODUCTS.length} Production-Ready Zero-Dependency Node.js 22+ & SQLite Commercial Engines**\n\n`;
    md += `| # | Product | Category | Port | Summary | Release Package |\n|---|---|---|---|---|---|\n`;
    PRODUCTS.forEach((p, i) => {
      const sum = String(p.summary || '').replace(/\|/g, '-').replace(/\n/g, ' ');
      md += `| ${i + 1} | **${p.name}** (\`${p.slug}\`) | ${p.category} | :${p.port} | ${sum} | \`${p.slug}-v1.2.0.tar.gz\` |\n`;
    });
    fs.writeFileSync(path.resolve('CATALOG-BROCHURE.md'), md);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, count: PRODUCTS.length }));
  }

  if (req.method === 'GET' && url.pathname === '/api/catalog') {
    const products = await Promise.all(PRODUCTS.map(async (p) => {
      const archivePath = path.resolve('releases', p.archive);
      const sizeKb = fs.existsSync(archivePath) ? (fs.statSync(archivePath).size / 1024).toFixed(1) : '8.5';
      return { ...p, online: await checkOnline(p.port), sizeKb };
    }));
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ products }));
  }

  if (req.method === 'POST' && url.pathname.startsWith('/api/launch/')) {
    const slug = url.pathname.split('/').pop();
    const prod = PRODUCTS.find((p) => p.slug === slug);
    if (!prod) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Product not found' }));
    }
    const entry = fs.existsSync(path.join(prod.dir, 'src/server.js')) ? 'src/server.js' : 'server.js';
    let already = await checkOnline(prod.port);
    if (!already && fs.existsSync(path.join(prod.dir, entry))) {
      const child = spawn('node', [entry], {
        cwd: prod.dir,
        env: { ...process.env, PORT: String(prod.port) },
        detached: true,
        stdio: 'ignore'
      });
      ACTIVE_FLEET.set(slug, { pid: child.pid, port: prod.port, startedAt: new Date().toISOString() });
      child.unref();
      for (let i = 0; i < 20; i++) {
        await new Promise((r) => setTimeout(r, 150));
        if (await checkOnline(prod.port)) { already = true; break; }
      }
    }
    res.writeHead(already ? 200 : 500, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({
      ok: already,
      url: 'http://127.0.0.1:' + prod.port,
      error: already ? undefined : 'Engine failed to bind port ' + prod.port + ' in ' + prod.dir
    }));
  }

  if (req.method === 'POST' && url.pathname === '/api/license/issue') {
    let body = '';
    req.on('data', (c) => body += c);
    req.on('end', () => {
      try {
        const { clientName, productSlug, tier, expiresAt } = JSON.parse(body);
        const licenseKey = signLicense({
          clientName: clientName || 'Nairobi Enterprise Client',
          productSlug: productSlug || 'pesatax-etims',
          tier: tier || 'SELF_HOSTED_PRO',
          expiresAt: expiresAt || 'PERPETUAL'
        });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        const list = readLicenses();
        list.unshift({ clientName: clientName || 'Nairobi Enterprise Client', productSlug: productSlug || 'pesacore-ke', tier: tier || 'SELF_HOSTED_PRO', expiresAt: expiresAt || 'PERPETUAL', licenseKey, issuedAt: new Date().toISOString(), revoked: false });
        writeLicenses(list);
        res.end(JSON.stringify({ ok: true, licenseKey }));
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid request' }));
      }
    });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/license/verify') {
    let body = '';
    req.on('data', (c) => body += c);
    req.on('end', () => {
      try {
        const { licenseKey } = JSON.parse(body);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        const resCheck = verifyLicense(licenseKey || '');
        const isRevoked = readLicenses().some((x) => x.licenseKey === licenseKey && x.revoked);
        if (isRevoked) return res.end(JSON.stringify({ valid: false, reason: 'REVOKED' }));
        res.end(JSON.stringify(resCheck));
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ valid: false }));
      }
    });
    return;
  }

  
  if (req.method === "POST" && url.pathname === "/api/webhook/payment") {
    let body = "";
    req.on("data", (c) => body += c);
    req.on("end", () => {
      try {
        const evt = JSON.parse(body);
        const provider = evt.provider || (evt.event ? "paystack" : evt.Body ? "mpesa" : "gumroad");
        const clientName = evt.clientName || evt.data?.customer?.email || evt.BillRefNumber || "Direct Buyer";
        const productSlug = evt.productSlug || evt.data?.metadata?.productSlug || "pesatax-etims";
        const amountKes = Number(evt.amountKes || (evt.data?.amount ? evt.data.amount / 100 : evt.TransAmount || 15000));
        const txRef = evt.txRef || evt.data?.reference || evt.TransID || ("TX-" + Date.now());
        const licenseKey = signLicense({ clientName, productSlug, tier: "SELF_HOSTED_PRO", expiresAt: "PERPETUAL" });
        const salesFile = path.resolve("data/sales.json");
        const sales = fs.existsSync(salesFile) ? JSON.parse(fs.readFileSync(salesFile, "utf8")) : [];
        sales.unshift({ txRef, provider, clientName, productSlug, amountKes, licenseKey, createdAt: new Date().toISOString() });
        fs.writeFileSync(salesFile, JSON.stringify(sales, null, 2));
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true, txRef, licenseKey }));
      } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Invalid webhook payload" }));
      }
    });
    return;
  }
  if (req.method === "GET" && url.pathname === "/api/sales") {
    const salesFile = path.resolve("data/sales.json");
    const sales = fs.existsSync(salesFile) ? JSON.parse(fs.readFileSync(salesFile, "utf8")) : [];
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ sales }));
  }

  if (req.method === 'GET' && url.pathname.startsWith('/releases/')) {
    const file = path.basename(url.pathname);
    const full = path.resolve('releases', file);
    if (!fs.existsSync(full)) {
      res.writeHead(404);
      return res.end('Archive not found');
    }
    res.writeHead(200, {
      'Content-Type': 'application/gzip',
      'Content-Disposition': 'attachment; filename="' + file + '"'
    });
    return fs.createReadStream(full).pipe(res);
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(4000, '127.0.0.1', () => {
  console.log('Kenya B2B Suite Catalog Portal (43 Products + License Engine) live at http://127.0.0.1:4000');
});
