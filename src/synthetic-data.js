/**
 * 100% Synthetic ("Virtual") Enterprise Dataset Generator
 * Models a fictional pan-European retail & distribution network (Apex Logistics Sandbox)
 * with ZERO proprietary or real-world company data.
 */

function createRng(seed = 20261217) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const REGIONS = ['North Corridor', 'Central Hub', 'South Adriatic', 'West Alpine', 'East Danube'];
const REGIMES = [
  { id: 'frozen', label: '-18°C Frozen', baseCost: 1.48, tempMin: -19.8, tempMax: -17.4 },
  { id: 'fresh', label: '+4°C Fresh', baseCost: 1.19, tempMin: 2.1, tempMax: 4.5 },
  { id: 'ambient', label: 'Ambient Dry', baseCost: 0.86, tempMin: 16.5, tempMax: 21.0 },
];
const CATEGORIES = [
  'Dairy & Cold Chain',
  'Frozen Foods',
  'Dry Grocery',
  'Beverages',
  'Ultra-Fresh Produce',
  'Household & Care',
];
const SUPPLIERS = [
  'NordicCold Foods GmbH',
  'Danube Valley Agro',
  'AlpenFresh Logistics',
  'EuroPack Consumer Goods',
  'Adriatic Marine Frozen',
  'Continental Beverage Group',
  'Helios Dry Staples',
  'Vanguard Supply Co.',
];
const SLA_STATUSES = ['On Schedule', 'Delivered', 'Delivered', 'In Transit', 'Delivered', 'Dock Delay'];

export function generateSyntheticTransactions(count = 25000) {
  const rand = createRng(424242);
  const rows = new Array(count);

  const now = new Date('2026-12-17T09:00:00Z').getTime();
  const dayMs = 86400000;

  for (let i = 0; i < count; i++) {
    const storeNum = 101 + Math.floor(rand() * 250);
    const dc = storeNum % 2 === 0 ? 'DC-North' : 'DC-South';
    const region = REGIONS[storeNum % REGIONS.length];
    const regime = REGIMES[Math.floor(rand() * REGIMES.length)];
    const category = CATEGORIES[Math.floor(rand() * CATEGORIES.length)];
    const supplier = SUPPLIERS[Math.floor(rand() * SUPPLIERS.length)];

    const pallets = 4 + Math.floor(rand() * 38);
    const units = pallets * (18 + Math.floor(rand() * 44));
    const costPerUnit = Number((regime.baseCost + (rand() - 0.35) * 0.55).toFixed(2));
    const revenue = Number((units * (costPerUnit * (4.2 + rand() * 3.8))).toFixed(2));
    const deliveryCost = Number((units * costPerUnit).toFixed(2));
    const costPct = Number(((deliveryCost / revenue) * 100).toFixed(2));

    const daysAgo = Math.floor(rand() * 90);
    const d = new Date(now - daysAgo * dayMs);
    const dateStr = d.toISOString().slice(0, 10);

    const statusRoll = rand();
    let slaStatus = 'Delivered';
    if (statusRoll > 0.91) slaStatus = 'Dock Delay';
    else if (statusRoll > 0.78) slaStatus = 'In Transit';
    else if (statusRoll > 0.68) slaStatus = 'On Schedule';

    const oosRisk = rand() > 0.96 ? 1 : 0;

    rows[i] = {
      id: `TRX-${String(100000 + i)}`,
      date: dateStr,
      dc,
      store: `Store #${storeNum}`,
      region,
      regime: regime.label,
      regimeId: regime.id,
      category,
      supplier,
      pallets,
      units,
      revenue,
      deliveryCost,
      costPerUnit,
      costPct,
      slaStatus,
      oosRisk,
    };
  }

  return rows;
}

export const MONTHLY_TREND = [
  { month: 'Jan', gmv: 16.4, sla: 95.1, costPct: 4.42 },
  { month: 'Feb', gmv: 15.8, sla: 95.6, costPct: 4.35 },
  { month: 'Mar', gmv: 17.9, sla: 96.0, costPct: 4.21 },
  { month: 'Apr', gmv: 18.6, sla: 96.4, costPct: 4.14 },
  { month: 'May', gmv: 19.4, sla: 96.8, costPct: 4.02 },
  { month: 'Jun', gmv: 20.8, sla: 96.2, costPct: 4.08 },
  { month: 'Jul', gmv: 22.1, sla: 95.9, costPct: 4.11 },
  { month: 'Aug', gmv: 21.7, sla: 96.5, costPct: 3.96 },
  { month: 'Sep', gmv: 19.2, sla: 97.1, costPct: 3.88 },
  { month: 'Oct', gmv: 20.1, sla: 97.4, costPct: 3.81 },
  { month: 'Nov', gmv: 21.3, sla: 97.2, costPct: 3.76 },
  { month: 'Dec', gmv: 23.8, sla: 97.6, costPct: 3.69 },
];

export const ANOMALY_QUARANTINE_ITEMS = [
  {
    code: 'QRN-9041',
    severity: 'High',
    type: 'Non-Standard Supplier Key',
    source: 'Legacy ERP Intake',
    impactEur: 482400,
    rule: 'Regex ID Normalization + Left-Anti Join Trap',
    status: 'Auto-Reconciled',
  },
  {
    code: 'QRN-9042',
    severity: 'High',
    type: 'Orphaned Cross-Dock Transfer',
    source: 'WMS ➔ Retail Calc',
    impactEur: 319850,
    rule: 'Atomic #Staging Checksum Verification',
    status: 'Auto-Reconciled',
  },
  {
    code: 'QRN-9043',
    severity: 'Medium',
    type: 'Barcode / UoM Pack Mismatch',
    source: 'Master Data Catalog',
    impactEur: 94210,
    rule: 'Unit-per-Pallet Deviation > 2.5σ',
    status: 'Quarantined',
  },
  {
    code: 'QRN-9044',
    severity: 'Medium',
    type: 'OOS Empty-Shelf Pattern (3+ Days)',
    source: 'POS Daily Pulse View',
    impactEur: 61500,
    rule: 'Zero POS Sales with Positive WMS Stock',
    status: 'Reorder Queued',
  },
  {
    code: 'QRN-9045',
    severity: 'Low',
    type: 'Dead Stock Aging > 90 Days',
    source: 'LDC Inventory Aging',
    impactEur: 48920,
    rule: 'Velocity Decay & Markdown Trigger',
    status: 'Flagged for Promo',
  },
];

// Synthetic Fleet Routes (Regional Central/SE Europe demo coordinates)
export const FLEET_VEHICLES = [
  { id: 'TRK-101', driver: 'M. Kovac', regime: '-18°C Frozen', regimeId: 'frozen', temp: -18.6, pallets: 31, cap: 33, sla: 'On Schedule', eta: '11:40', origin: [44.5384, 18.6708], dest: [43.8563, 18.4131], route: 'DC-North ➔ South Metro #204', progress: 0.35 },
  { id: 'TRK-104', driver: 'A. Novak', regime: '+4°C Fresh', regimeId: 'fresh', temp: 3.4, pallets: 28, cap: 33, sla: 'On Schedule', eta: '12:15', origin: [44.5384, 18.6708], dest: [44.7722, 17.1910], route: 'DC-North ➔ West Hub #118', progress: 0.52 },
  { id: 'TRK-108', driver: 'D. Petrovic', regime: 'Ambient Dry', regimeId: 'ambient', temp: 18.2, pallets: 33, cap: 33, sla: 'On Schedule', eta: '11:10', origin: [44.5384, 18.6708], dest: [44.8728, 18.8083], route: 'DC-North ➔ River Port #109', progress: 0.72 },
  { id: 'TRK-112', driver: 'E. Hadzic', regime: '-18°C Frozen', regimeId: 'frozen', temp: -17.9, pallets: 26, cap: 33, sla: 'Dock Delay', eta: '13:05', origin: [43.8563, 18.4131], dest: [43.3438, 17.8078], route: 'DC-South ➔ Adriatic #312', progress: 0.44 },
  { id: 'TRK-115', driver: 'I. Horvat', regime: '+4°C Fresh', regimeId: 'fresh', temp: 2.9, pallets: 30, cap: 33, sla: 'On Schedule', eta: '12:50', origin: [44.5384, 18.6708], dest: [44.2034, 17.9077], route: 'DC-North ➔ Central Valley #155', progress: 0.25 },
  { id: 'TRK-119', driver: 'N. Beganovic', regime: 'Ambient Dry', regimeId: 'ambient', temp: 19.4, pallets: 32, cap: 33, sla: 'On Schedule', eta: '14:20', origin: [44.5384, 18.6708], dest: [44.8178, 15.8708], route: 'DC-North ➔ Alpine West #289', progress: 0.61 },
  { id: 'TRK-124', driver: 'S. Markovic', regime: '+4°C Fresh', regimeId: 'fresh', temp: 3.8, pallets: 24, cap: 33, sla: 'On Schedule', eta: '11:55', origin: [44.5384, 18.6708], dest: [44.7569, 19.2144], route: 'DC-North ➔ East Plains #142', progress: 0.48 },
  { id: 'TRK-129', driver: 'T. Delic', regime: '-18°C Frozen', regimeId: 'frozen', temp: -19.1, pallets: 29, cap: 33, sla: 'On Schedule', eta: '13:30', origin: [43.8563, 18.4131], dest: [44.2264, 17.6658], route: 'DC-South ➔ Highland #221', progress: 0.20 },
  { id: 'TRK-133', driver: 'K. Babic', regime: 'Ambient Dry', regimeId: 'ambient', temp: 17.6, pallets: 33, cap: 33, sla: 'On Schedule', eta: '12:40', origin: [44.5384, 18.6708], dest: [44.7318, 18.0870], route: 'DC-North ➔ North Junction #177', progress: 0.80 },
  { id: 'TRK-140', driver: 'L. Simic', regime: '+4°C Fresh', regimeId: 'fresh', temp: 4.1, pallets: 27, cap: 33, sla: 'Dock Delay', eta: '14:10', origin: [43.8563, 18.4131], dest: [42.7119, 18.3436], route: 'DC-South ➔ Southern Gate #344', progress: 0.55 },
];

export const WMS_ZONES = [
  {
    id: 'ZONE-A',
    name: 'Zone A — Ambient High-Bay',
    regime: 'Ambient (18.5°C)',
    occupancy: 86,
    pallets: 14280,
    capacity: 16600,
    activeWaves: 14,
    pickers: 26,
    throughputHr: 420,
    docks: 'Docks 01–04',
    status: 'Optimal',
  },
  {
    id: 'ZONE-B',
    name: 'Zone B — Chilled & Ultra-Fresh',
    regime: '+4°C Fresh (+3.2°C)',
    occupancy: 93,
    pallets: 5115,
    capacity: 5500,
    activeWaves: 11,
    pickers: 18,
    throughputHr: 365,
    docks: 'Docks 05–07',
    status: 'High Load',
  },
  {
    id: 'ZONE-C',
    name: 'Zone C — Deep Freeze Vault',
    regime: '-18°C Frozen (-18.9°C)',
    occupancy: 78,
    pallets: 3432,
    capacity: 4400,
    activeWaves: 7,
    pickers: 11,
    throughputHr: 195,
    docks: 'Docks 08–09',
    status: 'Optimal',
  },
  {
    id: 'ZONE-D',
    name: 'Zone D — Cross-Dock & LIFO Staging',
    regime: 'Multi-Temp Staging',
    occupancy: 64,
    pallets: 1280,
    capacity: 2000,
    activeWaves: 9,
    pickers: 15,
    throughputHr: 510,
    docks: 'Docks 10–12',
    status: 'Active Flow',
  },
];

export const RBAC_ROLES = {
  architect: {
    id: 'architect',
    name: 'Solutions Architect (Admin)',
    badge: 'Full Access • Unmasked Financials',
    permissions: { overview: true, matrix: true, simulator: true, fleet: true, wms: true, governance: true },
    canViewFinancials: true,
    canExportCsv: true,
    rlsScope: 'ALL_REGIONS (250+ Stores, 2 DCs)',
    tokenScope: 'admin:full etl:trigger rbac:write audit:read',
  },
  manager: {
    id: 'manager',
    name: 'Logistics Operations Manager',
    badge: 'Regional Scope • Unmasked Cost',
    permissions: { overview: true, matrix: true, simulator: true, fleet: true, wms: true, governance: true },
    canViewFinancials: true,
    canExportCsv: true,
    rlsScope: 'NORTH_CORRIDOR + CENTRAL_HUB',
    tokenScope: 'ops:read ops:dispatch cost:read',
  },
  analyst: {
    id: 'analyst',
    name: 'Store Performance Analyst',
    badge: 'RLS Filtered • Margin Masked',
    permissions: { overview: true, matrix: true, simulator: true, fleet: false, wms: true, governance: true },
    canViewFinancials: false,
    canExportCsv: true,
    rlsScope: 'ASSIGNED_STORES_ONLY (42 Sites)',
    tokenScope: 'analytics:read export:csv',
  },
  partner: {
    id: 'partner',
    name: 'B2B Carrier Partner (Token-Exchange)',
    badge: 'Restricted • Fleet & Dock Only',
    permissions: { overview: false, matrix: true, simulator: false, fleet: true, wms: false, governance: true },
    canViewFinancials: false,
    canExportCsv: false,
    rlsScope: 'PARTNER_DISPATCH_ONLY (Assigned Routes)',
    tokenScope: 'otp:dispatch:read gps:assigned',
  },
};

export const ETL_AUDIT_LOG = [
  { step: '01', job: 'Sync_Master_Catalog_Merge', source: 'ERP Proxy (OPENQUERY)', rows: '184,920', duration: '4.2s', status: 'Success' },
  { step: '06', job: 'Sync_WMS_Inbound_Delta', source: 'WMS Core', rows: '42,310', duration: '2.8s', status: 'Success' },
  { step: '08', job: 'Refresh_Trans_Batched_50k', source: 'SQL Staging (#Swap)', rows: '1,250,000', duration: '18.6s', status: 'Success' },
  { step: '14', job: 'Run_Anomaly_Quarantine', source: 'Reconciliation Guard', rows: '14 flagged', duration: '1.1s', status: 'Success' },
  { step: '23', job: 'Maintain_Columnstore_Idx', source: 'DWH Maintenance', rows: 'Partition OK', duration: '6.4s', status: 'Success' },
  { step: '24', job: 'Trigger_Fabric_Refresh_API', source: 'Fabric + Cache Reval', rows: 'TMDL Synced', duration: '9.3s', status: 'Success' },
];
