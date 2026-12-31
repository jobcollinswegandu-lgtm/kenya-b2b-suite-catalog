# NEXUS FORGE — Kenyan SME & Enterprise B2B Software Suite (v1.1.0)

**Zero-Dependency Node.js 22+ & SQLite Commercial Engines** — Built for Kenyan SMEs, Saccos, Schools, Property Managers, Clinics, and Logistics Operators.

## Highlights
- **4 Production-Ready Engines** with M-Pesa Daraja / Paystack reconciliation, KRA eTIMS / statutory CSV exports, and offline-first SQLite storage.
- **45 Verified v1.1.0 Release Archives** (`.tar.gz`) bundled with `CLIENT-ONBOARDING.md` and cryptographic `SHA256SUMS.txt` integrity hashes.
- **1-Click Nairobi SME Demo Seeders & Atomic Hot Backups** (`VACUUM INTO`) across flagship modules.

## Product Catalogue

| # | Product | Category | Summary | Release Package |
|---|---|---|---|---|
| 1 | **nextTestPort** (`nextTestPort`) | SME Suite |  | `nextTestPort-v1.1.0.tar.gz` |
| 2 | **nextProdPort** (`nextProdPort`) | SME Suite |  | `nextProdPort-v1.1.0.tar.gz` |
| 3 | **projects** (`projects`) | SME Suite |  | `projects-v1.1.0.tar.gz` |
| 4 | **sales** (`sales`) | SME Suite |  | `sales-v1.1.0.tar.gz` |

## Buyer Verification & Quick Deployment
```bash
# 1. Verify archive integrity
sha256sum -c SHA256SUMS.txt --ignore-missing

# 2. Extract, test, and launch
tar -xzf pesacore-ke-v1.1.0.tar.gz && cd pesacore-ke
npm test && npm start
```
