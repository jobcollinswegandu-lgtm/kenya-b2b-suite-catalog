const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const DATA_FILE = path.join(__dirname, '..', 'data', 'mzigotrack.json');

function defaultState() {
  return {
    meta: { product: 'MzigoTrack KE', version: '1.0.0', currency: 'KES' },
    trucks: [
      {
        id: 'TRK-001',
        regNo: 'KDJ 418M',
        model: 'Isuzu FRR 90',
        driverName: 'Peter Kamau',
        driverPhone: '0712345678',
        expectedKmPerLitre: 4.8,
        ntsaInspectionExpiry: '2027-01-12',
        insuranceExpiry: '2027-02-28',
        speedGovernorExpiry: '2027-01-05',
        status: 'ACTIVE'
      },
      {
        id: 'TRK-002',
        regNo: 'KDL 902X',
        model: 'Mercedes Actros 2545',
        driverName: 'Hassan Omar',
        driverPhone: '0722987654',
        expectedKmPerLitre: 3.1,
        ntsaInspectionExpiry: '2026-12-30',
        insuranceExpiry: '2027-04-15',
        speedGovernorExpiry: '2027-03-10',
        status: 'ON_TRIP'
      }
    ],
    trips: [
      {
        id: 'TRP-1001',
        truckId: 'TRK-002',
        route: 'Mombasa Port -> ICD Embakasi',
        clientName: 'Pwani Clearing & Forwarding',
        waybillNo: 'WB-88412',
        freightFeeKes: 95000,
        mpesaRef: 'SLK892J10P',
        paidKes: 95000,
        driverAllowanceKes: 8500,
        roadTollKes: 4500,
        fuelCostKes: 28500,
        status: 'COMPLETED',
        createdAt: '2026-12-24T08:30:00Z'
      }
    ],
    fuelLogs: [
      {
        id: 'FUEL-501',
        truckId: 'TRK-002',
        station: 'Rubis Mtito Andei',
        receiptNo: 'RB-44910',
        litres: 155,
        costKes: 28500,
        odometerStart: 142100,
        odometerEnd: 142460,
        actualKmPerLitre: 2.32,
        anomalyFlag: true,
        anomalyReason: 'Efficiency 2.32 km/L is 25.2% below baseline (3.1 km/L)',
        loggedAt: '2026-12-24T14:15:00Z'
      }
    ]
  };
}

class MzigoStore {
  constructor(filePath = DATA_FILE) {
    this.filePath = filePath;
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    if (!fs.existsSync(this.filePath)) {
      this.save(defaultState());
    }
    this.state = JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
  }

  save(nextState = this.state) {
    this.state = nextState;
    const tmp = `${this.filePath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(this.state, null, 2));
    fs.renameSync(tmp, this.filePath);
  }

  daysUntil(dateStr) {
    const target = new Date(dateStr).getTime();
    const now = Date.now();
    return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
  }

  getComplianceAlerts() {
    const alerts = [];
    for (const t of this.state.trucks) {
      const checks = [
        { type: 'NTSA Inspection', date: t.ntsaInspectionExpiry },
        { type: 'Comprehensive Insurance', date: t.insuranceExpiry },
        { type: 'Speed Governor Cert', date: t.speedGovernorExpiry }
      ];
      for (const c of checks) {
        const days = this.daysUntil(c.date);
        if (days <= 21) {
          alerts.push({
            truckId: t.id,
            regNo: t.regNo,
            type: c.type,
            expiryDate: c.date,
            daysRemaining: days,
            severity: days <= 7 ? 'CRITICAL' : 'WARNING'
          });
        }
      }
    }
    return alerts.sort((a, b) => a.daysRemaining - b.daysRemaining);
  }

  addTruck(payload) {
    const truck = {
      id: `TRK-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      regNo: String(payload.regNo || '').toUpperCase().trim(),
      model: String(payload.model || 'Commercial Lorry').trim(),
      driverName: String(payload.driverName || '').trim(),
      driverPhone: String(payload.driverPhone || '').trim(),
      expectedKmPerLitre: Number(payload.expectedKmPerLitre) || 4.0,
      ntsaInspectionExpiry: payload.ntsaInspectionExpiry,
      insuranceExpiry: payload.insuranceExpiry,
      speedGovernorExpiry: payload.speedGovernorExpiry,
      status: 'ACTIVE'
    };
    if (!truck.regNo) throw new Error('Registration number is required');
    this.state.trucks.unshift(truck);
    this.save();
    return truck;
  }

  logTrip(payload) {
    const freightFeeKes = Number(payload.freightFeeKes) || 0;
    const paidKes = Number(payload.paidKes) || 0;
    const driverAllowanceKes = Number(payload.driverAllowanceKes) || 0;
    const roadTollKes = Number(payload.roadTollKes) || 0;
    const fuelCostKes = Number(payload.fuelCostKes) || 0;

    const trip = {
      id: `TRP-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      truckId: payload.truckId,
      route: String(payload.route || '').trim(),
      clientName: String(payload.clientName || '').trim(),
      waybillNo: String(payload.waybillNo || '').trim(),
      freightFeeKes,
      mpesaRef: String(payload.mpesaRef || '').toUpperCase().trim(),
      paidKes,
      driverAllowanceKes,
      roadTollKes,
      fuelCostKes,
      status: paidKes >= freightFeeKes ? 'SETTLED' : 'PARTIAL',
      createdAt: new Date().toISOString()
    };
    if (!trip.truckId || !trip.route) throw new Error('Truck and route are required');
    this.state.trips.unshift(trip);
    this.save();
    return trip;
  }

  logFuel(payload) {
    const truck = this.state.trucks.find((t) => t.id === payload.truckId);
    if (!truck) throw new Error('Truck not found');

    const litres = Number(payload.litres);
    const odometerStart = Number(payload.odometerStart);
    const odometerEnd = Number(payload.odometerEnd);
    const costKes = Number(payload.costKes) || 0;

    if (litres <= 0 || odometerEnd <= odometerStart) {
      throw new Error('Invalid litres or odometer readings');
    }

    const distance = odometerEnd - odometerStart;
    const actualKmPerLitre = Number((distance / litres).toFixed(2));
    const dropRatio = (truck.expectedKmPerLitre - actualKmPerLitre) / truck.expectedKmPerLitre;
    const anomalyFlag = dropRatio > 0.18;

    const entry = {
      id: `FUEL-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      truckId: truck.id,
      station: String(payload.station || 'Fuel Station').trim(),
      receiptNo: String(payload.receiptNo || '').toUpperCase().trim(),
      litres,
      costKes,
      odometerStart,
      odometerEnd,
      actualKmPerLitre,
      anomalyFlag,
      anomalyReason: anomalyFlag
        ? `Efficiency ${actualKmPerLitre} km/L is ${(dropRatio * 100).toFixed(1)}% below baseline (${truck.expectedKmPerLitre} km/L)`
        : null,
      loggedAt: new Date().toISOString()
    };

    this.state.fuelLogs.unshift(entry);
    this.save();
    return entry;
  }

  getSummary() {
    const totalRevenue = this.state.trips.reduce((s, t) => s + t.paidKes, 0);
    const totalReceivables = this.state.trips.reduce((s, t) => s + Math.max(0, t.freightFeeKes - t.paidKes), 0);
    const totalExpenses = this.state.trips.reduce(
      (s, t) => s + t.driverAllowanceKes + t.roadTollKes + t.fuelCostKes,
      0
    );
    const fuelAnomalies = this.state.fuelLogs.filter((f) => f.anomalyFlag);
    const complianceAlerts = this.getComplianceAlerts();

    return {
      fleetCount: this.state.trucks.length,
      totalRevenueKes: totalRevenue,
      totalReceivablesKes: totalReceivables,
      netOperatingMarginKes: totalRevenue - totalExpenses,
      fuelAnomaliesCount: fuelAnomalies.length,
      complianceAlertsCount: complianceAlerts.length,
      complianceAlerts,
      fuelAnomalies
    };
  }

  exportTripsCsv() {
    const headers = [
      'TripID', 'TruckID', 'Route', 'Client', 'Waybill', 'FreightKES',
      'PaidKES', 'MpesaRef', 'AllowanceKES', 'TollsKES', 'FuelKES', 'NetMarginKES', 'Status'
    ];
    const rows = this.state.trips.map((t) => {
      const margin = t.paidKes - (t.driverAllowanceKes + t.roadTollKes + t.fuelCostKes);
      return [
        t.id, t.truckId, `"${t.route}"`, `"${t.clientName}"`, t.waybillNo,
        t.freightFeeKes, t.paidKes, t.mpesaRef, t.driverAllowanceKes,
        t.roadTollKes, t.fuelCostKes, margin, t.status
      ].join(',');
    });
    return [headers.join(','), ...rows].join('\n');
  }
}

module.exports = { MzigoStore };
