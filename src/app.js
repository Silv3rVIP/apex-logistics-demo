import { packTabular, unpackTabular, measureSerializationSavings } from './tabular-pack.js';
import { getCachedDataset, setCachedDataset, clearAllCache, DB_VERSION } from './indexed-db-cache.js';
import {
  generateSyntheticTransactions,
  MONTHLY_TREND,
  ANOMALY_QUARANTINE_ITEMS,
  FLEET_VEHICLES,
  WMS_ZONES,
  RBAC_ROLES,
  ETL_AUDIT_LOG,
} from './synthetic-data.js';

const DATASET_KEY = 'apex_virtual_transactions_25k';
const PAGE_SIZE = 25;
const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

const state = {
  allRows: [],
  filteredRows: [],
  page: 1,
  search: '',
  region: 'ALL',
  sla: 'ALL',
  regime: 'ALL',
  sortKey: 'date',
  sortDir: 'descending',
  activeTab: 'overview',
  role: 'architect',
  selectedZoneId: 'ZONE-A',
  simRunning: true,
  fleetMap: null,
  fleetMarkers: new Map(),
  fleetState: FLEET_VEHICLES.map((v) => ({ ...v })),
  selectedTruckId: FLEET_VEHICLES[0].id,
  savings: null,
};

function fmtEur(num) {
  return new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(num);
}

function fmtBytes(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

async function loadVirtualDataset({ forceCold = false } = {}) {
  if (forceCold) {
    await clearAllCache();
  }

  const cached = await getCachedDataset(DATASET_KEY);
  let rows;
  let layer;
  let elapsedMs;

  if (cached && cached.payload) {
    const t0 = performance.now();
    rows = unpackTabular(cached.payload);
    elapsedMs = Number((cached.elapsedMs + (performance.now() - t0)).toFixed(1));
    layer = cached.layer;
  } else {
    const t0 = performance.now();
    rows = generateSyntheticTransactions(25000);
    const packed = packTabular(rows);
    await setCachedDataset(DATASET_KEY, packed);
    elapsedMs = Number((performance.now() - t0).toFixed(1));
    layer = 'Cold Generate + L2 Write';
  }

  state.allRows = rows;
  state.savings = measureSerializationSavings(rows);

  document.getElementById('tel-layer').textContent = layer;
  document.getElementById('tel-load-ms').textContent = `${elapsedMs} ms`;
  document.getElementById('tel-rows').textContent = `${rows.length.toLocaleString()} rows`;
  document.getElementById('tel-pack').textContent =
    `${fmtBytes(state.savings.packedBytes)} (-${state.savings.savingsPct}% vs JSON)`;

  const oosCount = rows.reduce((acc, r) => acc + r.oosRisk, 0);
  document.getElementById('kpi-oos').textContent = `${oosCount.toLocaleString()} SKUs`;

  updateBlueprintBenchmark();
  applyMatrixFilters();
}

function updateBlueprintBenchmark() {
  if (!state.savings) return;
  const s = state.savings;
  document.getElementById('bp-savings-badge').textContent = `-${s.savingsPct}% Wire Size`;
  document.getElementById('bp-benchmark-output').textContent =
`Dataset Size       : ${s.rowCount.toLocaleString()} synthetic transactions (17 columns, ${s.dictColumns} dict-encoded)
Standard JSON Array: ${fmtBytes(s.rawBytes)} (repeated object keys + strings per row)
tabular-pack/v2    : ${fmtBytes(s.packedBytes)} (${s.savingsPct}% smaller — genuine Sub-2MB API SLA before gzip)
Cache Architecture : L1 RAM Map + L2 IndexedDB (DB_VERSION = ${DB_VERSION})
Active Telemetry   : ${document.getElementById('tel-layer').textContent} (${document.getElementById('tel-load-ms').textContent})`;
}

/* ==================== TAB 1: EXECUTIVE OVERVIEW ==================== */
function renderOverview() {
  const w = 680;
  const h = 240;
  const padL = 42;
  const padR = 24;
  const padT = 18;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const maxGmv = 26;
  const barW = plotW / MONTHLY_TREND.length;

  let bars = '';
  let linePts = [];

  MONTHLY_TREND.forEach((d, idx) => {
    const x = padL + idx * barW + barW * 0.18;
    const bw = barW * 0.64;
    const bh = (d.gmv / maxGmv) * plotH;
    const y = padT + plotH - bh;
    bars += `
      <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="url(#barGrad)"/>
      <text x="${(x + bw / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" fill="#bae6fd" font-size="10" font-weight="700">${d.gmv}</text>
      <text x="${(x + bw / 2).toFixed(1)}" y="${h - 12}" text-anchor="middle" fill="#94a3b8" font-size="11">${d.month}</text>
    `;

    const slaNorm = (d.sla - 94) / 4.5;
    const ly = padT + plotH - Math.max(0.05, Math.min(1, slaNorm)) * plotH;
    linePts.push(`${(x + bw / 2).toFixed(1)},${ly.toFixed(1)}`);
  });

  const circles = linePts
    .map((pt) => {
      const [cx, cy] = pt.split(',');
      return `<circle cx="${cx}" cy="${cy}" r="3.5" fill="#34d399" stroke="#060d1f" stroke-width="1.5"/>`;
    })
    .join('');

  document.getElementById('overview-chart').innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="12-month synthetic GMV and SLA trend">
      <defs>
        <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#0284c7" stop-opacity="0.45"/>
        </linearGradient>
      </defs>
      <line x1="${padL}" y1="${padT + plotH}" x2="${w - padR}" y2="${padT + plotH}" stroke="rgba(148,163,184,0.25)"/>
      <line x1="${padL}" y1="${padT + plotH * 0.5}" x2="${w - padR}" y2="${padT + plotH * 0.5}" stroke="rgba(148,163,184,0.12)" stroke-dasharray="4 4"/>
      <text x="6" y="${padT + 8}" fill="#64748b" font-size="10">€26M</text>
      <text x="6" y="${padT + plotH * 0.5 + 4}" fill="#64748b" font-size="10">€13M</text>
      ${bars}
      <polyline points="${linePts.join(' ')}" fill="none" stroke="#34d399" stroke-width="2.2"/>
      ${circles}
    </svg>
  `;

  const roleCfg = RBAC_ROLES[state.role];
  const anomalyEl = document.getElementById('anomaly-list');
  anomalyEl.innerHTML = ANOMALY_QUARANTINE_ITEMS.map((item) => {
    const sevClass = item.severity === 'High' ? 'badge-high' : item.severity === 'Medium' ? 'badge-warn' : 'badge-info';
    const amt = roleCfg.canViewFinancials
      ? fmtEur(item.impactEur)
      : '<span class="masked-cell">Masked (RLS)</span>';
    return `
      <div style="background:var(--bg-surface); border:1px solid var(--border-subtle); border-radius:8px; padding:10px 12px; display:flex; justify-content:space-between; gap:10px; align-items:center;">
        <div>
          <div style="font-size:13px; font-weight:700; color:var(--text-primary);">
            <span class="mono" style="color:var(--sky); font-size:11.5px; margin-right:6px;">${item.code}</span>
            ${item.type}
          </div>
          <div style="font-size:11.5px; color:var(--text-muted); margin-top:2px;">
            ${item.source} • Rule: ${item.rule}
          </div>
        </div>
        <div style="text-align:right; flex-shrink:0;">
          <div style="font-size:13px; font-weight:800; color:var(--cyan);">${amt}</div>
          <div style="margin-top:3px;"><span class="badge ${sevClass}">${item.status}</span></div>
        </div>
      </div>
    `;
  }).join('');
}

/* ==================== TAB 2: COST-TO-SERVE MATRIX ==================== */
function applyMatrixFilters() {
  const t0 = performance.now();
  const q = state.search.trim().toLowerCase();
  const roleCfg = RBAC_ROLES[state.role];

  const filtered = [];
  for (let i = 0; i < state.allRows.length; i++) {
    const r = state.allRows[i];
    if (roleCfg.id === 'manager' && r.region !== 'North Corridor' && r.region !== 'Central Hub') continue;
    if (roleCfg.id === 'analyst' && Number(r.store.slice(7)) > 142) continue;
    if (state.region !== 'ALL' && r.region !== state.region) continue;
    if (state.sla !== 'ALL' && r.slaStatus !== state.sla) continue;
    if (state.regime !== 'ALL' && r.regimeId !== state.regime) continue;
    if (q) {
      const hay = `${r.id} ${r.store} ${r.dc} ${r.supplier} ${r.region} ${r.category}`.toLowerCase();
      if (!hay.includes(q)) continue;
    }
    filtered.push(r);
  }

  const factor = state.sortDir === 'ascending' ? 1 : -1;
  const key = state.sortKey;
  const isNumeric = key === 'pallets' || key === 'revenue' || key === 'costPerUnit';
  filtered.sort((a, b) => {
    if (isNumeric) return factor * (a[key] - b[key]);
    return factor * collator.compare(String(a[key]), String(b[key]));
  });

  state.filteredRows = filtered;
  state.page = 1;
  const ms = (performance.now() - t0).toFixed(1);

  document.getElementById('matrix-count-info').textContent = filtered.length.toLocaleString();
  document.getElementById('matrix-query-ms').textContent = `${ms} ms`;

  renderMatrixPage();
}

function renderMatrixPage() {
  const tbody = document.getElementById('matrix-tbody');
  const totalPages = Math.max(1, Math.ceil(state.filteredRows.length / PAGE_SIZE));
  state.page = Math.min(state.page, totalPages);
  const start = (state.page - 1) * PAGE_SIZE;
  const slice = state.filteredRows.slice(start, start + PAGE_SIZE);
  const roleCfg = RBAC_ROLES[state.role];

  const frag = document.createDocumentFragment();
  for (const r of slice) {
    const tr = document.createElement('tr');
    const slaClass =
      r.slaStatus === 'Delivered' || r.slaStatus === 'On Schedule'
        ? 'badge-ok'
        : r.slaStatus === 'Dock Delay'
        ? 'badge-warn'
        : 'badge-info';

    const revHtml = roleCfg.canViewFinancials
      ? fmtEur(r.revenue)
      : '<span class="masked-cell">*** Masked ***</span>';
    const costHtml = roleCfg.canViewFinancials
      ? `€${r.costPerUnit.toFixed(2)}`
      : '<span class="masked-cell">RLS</span>';

    tr.innerHTML = `
      <th scope="row">${r.id}</th>
      <td class="mono">${r.date}</td>
      <td><strong>${r.store}</strong> <span style="color:var(--text-muted);">(${r.dc})</span></td>
      <td>${r.regime}</td>
      <td>${r.supplier}</td>
      <td class="mono" data-value="${r.pallets}">${r.pallets} PAL</td>
      <td class="mono" data-value="${r.revenue}">${revHtml}</td>
      <td class="mono" data-value="${r.costPerUnit}">${costHtml}</td>
      <td><span class="badge ${slaClass}">${r.slaStatus}</span></td>
    `;
    frag.appendChild(tr);
  }

  tbody.replaceChildren(frag);
  document.getElementById('matrix-page-summary').textContent =
    `Page ${state.page} of ${totalPages.toLocaleString()} (${state.filteredRows.length.toLocaleString()} rows)`;
  document.getElementById('btn-prev-page').disabled = state.page <= 1;
  document.getElementById('btn-next-page').disabled = state.page >= totalPages;
}

function handleTableSort(button) {
  const th = button.closest('th');
  const table = document.getElementById('matrix-table');
  const nextDir = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';

  for (const header of table.tHead.rows[0].cells) {
    header.removeAttribute('aria-sort');
  }
  th.setAttribute('aria-sort', nextDir);

  state.sortKey = th.dataset.key;
  state.sortDir = nextDir;
  applyMatrixFilters();

  const statusEl = document.getElementById('sort-live-status');
  statusEl.textContent = `Sorted by ${button.textContent.trim()}, ${nextDir}, ${state.filteredRows.length} rows`;
}

function exportFilteredCsv() {
  const roleCfg = RBAC_ROLES[state.role];
  if (!roleCfg.canExportCsv) {
    alert('Export blocked by active RBAC policy (B2B Carrier Partner role). Switch to Architect or Manager to export CSV.');
    return;
  }
  const headers = ['TRX_ID', 'Date', 'DC', 'Store', 'Region', 'Regime', 'Supplier', 'Pallets', 'Revenue_EUR', 'Cost_Per_Unit', 'SLA_Status'];
  const lines = [headers.join(',')];
  const sample = state.filteredRows.slice(0, 5000);
  for (const r of sample) {
    const rev = roleCfg.canViewFinancials ? r.revenue : 'MASKED';
    const cpu = roleCfg.canViewFinancials ? r.costPerUnit : 'MASKED';
    lines.push([r.id, r.date, r.dc, `"${r.store}"`, `"${r.region}"`, `"${r.regime}"`, `"${r.supplier}"`, r.pallets, rev, cpu, r.slaStatus].join(','));
  }
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `apex_virtual_logistics_${state.filteredRows.length}_rows.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/* ==================== TAB 3: LIVE FLEET GPS MAP ==================== */
function initFleetMap() {
  if (state.fleetMap || typeof L === 'undefined') return;
  const map = L.map('fleet-map', { zoomControl: true }).setView([44.18, 17.85], 7);
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap &copy; CARTO',
    maxZoom: 18,
  }).addTo(map);

  // DC Hub markers
  const hubs = [
    { name: 'DC-North (Central Hub)', coords: [44.5384, 18.6708] },
    { name: 'DC-South (Regional Hub)', coords: [43.8563, 18.4131] },
  ];
  hubs.forEach((hub) => {
    L.circleMarker(hub.coords, {
      radius: 8,
      color: '#ffffff',
      weight: 2,
      fillColor: '#0284c7',
      fillOpacity: 1,
    })
      .bindPopup(`<strong>${hub.name}</strong><br/>Automated Dispatch Origin`)
      .addTo(map);
  });

  state.fleetState.forEach((trk) => {
    const color = trk.regimeId === 'frozen' ? '#22d3ee' : trk.regimeId === 'fresh' ? '#34d399' : '#fbbf24';
    L.polyline([trk.origin, trk.dest], { color, weight: 1.5, opacity: 0.35, dashArray: '5 6' }).addTo(map);

    const pos = interpolateCoords(trk.origin, trk.dest, trk.progress);
    const marker = L.circleMarker(pos, {
      radius: 7,
      color: '#060d1f',
      weight: 2,
      fillColor: color,
      fillOpacity: 0.95,
    }).addTo(map);

    marker.bindPopup(buildTruckPopup(trk));
    marker.on('click', () => {
      state.selectedTruckId = trk.id;
      renderFleetList();
    });
    state.fleetMarkers.set(trk.id, marker);
  });

  state.fleetMap = map;
  renderFleetList();

  setInterval(() => {
    if (!state.simRunning || !state.fleetMap) return;
    state.fleetState.forEach((trk) => {
      trk.progress += 0.012;
      if (trk.progress > 1) trk.progress = 0.05;
      const pos = interpolateCoords(trk.origin, trk.dest, trk.progress);
      const marker = state.fleetMarkers.get(trk.id);
      if (marker) {
        marker.setLatLng(pos);
        marker.setPopupContent(buildTruckPopup(trk));
      }
    });
  }, 1500);
}

function interpolateCoords(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function buildTruckPopup(trk) {
  return `
    <strong>${trk.id}</strong> • ${trk.driver}<br/>
    Route: ${trk.route}<br/>
    Cargo: <strong>${trk.regime}</strong> (${trk.temp}°C)<br/>
    Load: ${trk.pallets}/${trk.cap} PAL • ETA: ${trk.eta} (${trk.sla})
  `;
}

function renderFleetList() {
  const el = document.getElementById('fleet-list');
  el.innerHTML = state.fleetState
    .map((trk) => {
      const sel = trk.id === state.selectedTruckId ? 'selected' : '';
      const badgeCls = trk.sla === 'Dock Delay' ? 'badge-warn' : 'badge-ok';
      return `
        <div class="fleet-item ${sel}" data-truck="${trk.id}">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong class="mono" style="color:var(--cyan);">${trk.id}</strong>
            <span class="badge ${badgeCls}">${trk.sla} • ETA ${trk.eta}</span>
          </div>
          <div style="font-size:12.5px; color:var(--text-primary); margin-top:3px;">${trk.route}</div>
          <div style="font-size:11.5px; color:var(--text-muted); margin-top:2px;">
            ${trk.regime} (${trk.temp}°C) • ${trk.pallets}/${trk.cap} PAL • Driver: ${trk.driver}
          </div>
        </div>
      `;
    })
    .join('');

  el.querySelectorAll('.fleet-item').forEach((node) => {
    node.addEventListener('click', () => {
      const id = node.dataset.truck;
      state.selectedTruckId = id;
      renderFleetList();
      const marker = state.fleetMarkers.get(id);
      if (marker && state.fleetMap) {
        state.fleetMap.panTo(marker.getLatLng());
        marker.openPopup();
      }
    });
  });
}

/* ==================== TAB 4: 2D WMS BLUEPRINT ==================== */
function renderWmsDetail(zoneId) {
  const z = WMS_ZONES.find((item) => item.id === zoneId) || WMS_ZONES[0];
  state.selectedZoneId = z.id;
  document.getElementById('wms-detail-title').textContent = z.name;
  document.getElementById('wms-detail-status').textContent = z.status;

  document.getElementById('wms-detail-grid').innerHTML = `
    <div class="stat-mini">
      <div class="stat-mini-lbl">Occupancy</div>
      <div class="stat-mini-val" style="color:${z.occupancy >= 90 ? 'var(--amber)' : 'var(--cyan)'};">${z.occupancy}%</div>
    </div>
    <div class="stat-mini">
      <div class="stat-mini-lbl">Temp Regime</div>
      <div class="stat-mini-val" style="font-size:14px;">${z.regime}</div>
    </div>
    <div class="stat-mini">
      <div class="stat-mini-lbl">Pallet Positions</div>
      <div class="stat-mini-val">${z.pallets.toLocaleString()} / ${z.capacity.toLocaleString()}</div>
    </div>
    <div class="stat-mini">
      <div class="stat-mini-lbl">Throughput</div>
      <div class="stat-mini-val" style="color:var(--emerald);">${z.throughputHr} PAL/hr</div>
    </div>
    <div class="stat-mini">
      <div class="stat-mini-lbl">Active Pick Waves</div>
      <div class="stat-mini-val">${z.activeWaves} Waves (${z.pickers} Pickers)</div>
    </div>
    <div class="stat-mini">
      <div class="stat-mini-lbl">Assigned Docks</div>
      <div class="stat-mini-val">${z.docks}</div>
    </div>
  `;
}

/* ==================== TAB 5: RBAC & GOVERNANCE ==================== */
function renderGovernance() {
  const roleCfg = RBAC_ROLES[state.role];
  document.getElementById('gov-role-badge').textContent = roleCfg.badge;
  document.getElementById('tel-rls').textContent = roleCfg.rlsScope;

  const mockToken = {
    sub: `demo-${roleCfg.id}@apex-sandbox.internal`,
    role: roleCfg.name,
    rls_predicate: roleCfg.rlsScope,
    financial_columns_visible: roleCfg.canViewFinancials,
    csv_export_allowed: roleCfg.canExportCsv,
    scopes: roleCfg.tokenScope.split(' '),
    auth_flow: roleCfg.id === 'partner' ? 'B2B Token-Exchange (Short-Lived JWT)' : 'SSO + Firestore RBAC Matrix',
    exp: '2026-12-17T18:00:00Z',
  };
  document.getElementById('gov-token-preview').textContent = JSON.stringify(mockToken, null, 2);

  document.getElementById('etl-audit-list').innerHTML = ETL_AUDIT_LOG.map(
    (item) => `
      <div style="background:var(--bg-surface); border:1px solid var(--border-subtle); border-radius:7px; padding:9px 12px; display:flex; justify-content:space-between; align-items:center; gap:10px;">
        <div>
          <span class="mono" style="color:var(--cyan); font-weight:700; margin-right:6px;">#${item.step}</span>
          <strong style="font-size:12.5px;">${item.job}</strong>
          <div style="font-size:11px; color:var(--text-muted);">${item.source} • ${item.rows}</div>
        </div>
        <div style="text-align:right; flex-shrink:0;">
          <span class="badge badge-ok">${item.status}</span>
          <div class="mono" style="font-size:11px; color:var(--text-muted); margin-top:2px;">${item.duration}</div>
        </div>
      </div>
    `
  ).join('');
}

function applyRbacToUi() {
  const roleCfg = RBAC_ROLES[state.role];
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    const tab = btn.dataset.tab;
    const allowed = roleCfg.permissions[tab];
    btn.disabled = !allowed;
    const existingLock = btn.querySelector('.tab-lock');
    if (!allowed && !existingLock) {
      const span = document.createElement('span');
      span.className = 'tab-lock';
      span.textContent = '🔒';
      btn.appendChild(span);
    } else if (allowed && existingLock) {
      existingLock.remove();
    }
  });

  if (!roleCfg.permissions[state.activeTab]) {
    switchTab('matrix');
  }

  document.getElementById('btn-export-csv').style.opacity = roleCfg.canExportCsv ? '1' : '0.45';
  renderOverview();
  renderGovernance();
  applyMatrixFilters();
}

/* ==================== NAVIGATION & EVENT WIRING ==================== */
function switchTab(tabId) {
  const roleCfg = RBAC_ROLES[state.role];
  if (!roleCfg.permissions[tabId]) return;

  state.activeTab = tabId;
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.setAttribute('aria-selected', btn.dataset.tab === tabId ? 'true' : 'false');
  });
  document.querySelectorAll('.panel-view').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `view-${tabId}`);
  });

  if (tabId === 'fleet') {
    initFleetMap();
    setTimeout(() => state.fleetMap && state.fleetMap.invalidateSize(), 100);
  }
}

function wireEvents() {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.getElementById('role-switcher').addEventListener('change', (e) => {
    state.role = e.target.value;
    applyRbacToUi();
  });

  // Matrix search & filters
  let debounceTimer;
  document.getElementById('matrix-search').addEventListener('input', (e) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      state.search = e.target.value;
      applyMatrixFilters();
    }, 100);
  });

  document.getElementById('matrix-region').addEventListener('change', (e) => {
    state.region = e.target.value;
    applyMatrixFilters();
  });

  document.getElementById('matrix-sla').addEventListener('change', (e) => {
    state.sla = e.target.value;
    applyMatrixFilters();
  });

  document.querySelectorAll('.chip-btn').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.chip-btn').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      state.regime = chip.dataset.regime;
      applyMatrixFilters();
    });
  });

  document.getElementById('btn-prev-page').addEventListener('click', () => {
    if (state.page > 1) {
      state.page--;
      renderMatrixPage();
    }
  });
  document.getElementById('btn-next-page').addEventListener('click', () => {
    state.page++;
    renderMatrixPage();
  });

  document.getElementById('btn-export-csv').addEventListener('click', exportFilteredCsv);

  // Sortable table: native invoker command + feature-detected fallback
  const matrixTable = document.getElementById('matrix-table');
  matrixTable.addEventListener('command', (event) => {
    if (event.command === '--sort') handleTableSort(event.source);
  });
  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    for (const button of matrixTable.tHead.querySelectorAll('button[command="--sort"]')) {
      button.addEventListener('click', () => handleTableSort(button));
    }
  }

  // Native <dialog> fallback for browsers without invoker commands or closedby="any"
  const dialog = document.getElementById('blueprint-dialog');
  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    document.getElementById('btn-blueprint').addEventListener('click', () => dialog.showModal());
  }
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e, dlg) => {
      const r = dlg.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = outside(e, dialog);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e, dialog)) dialog.close();
    });
  }

  // Cache benchmark button (cycles Cold vs L2 IndexedDB reload)
  let nextForceCold = true;
  document.getElementById('btn-benchmark').addEventListener('click', async () => {
    await loadVirtualDataset({ forceCold: nextForceCold });
    nextForceCold = !nextForceCold;
    document.getElementById('btn-benchmark').textContent = nextForceCold
      ? '⚡ Benchmark Cold Rebuild'
      : '⚡ Benchmark L2 Cache Hit';
  });

  // Fleet play/pause
  document.getElementById('btn-toggle-sim').addEventListener('click', (e) => {
    state.simRunning = !state.simRunning;
    e.target.textContent = state.simRunning ? '⏸ Pause Live GPS Simulation' : '▶ Resume Live GPS Simulation';
  });

  // WMS zone clicks & keyboard activation
  document.querySelectorAll('.wms-zone-rect').forEach((zoneEl) => {
    const activate = () => renderWmsDetail(zoneEl.dataset.zone);
    zoneEl.addEventListener('click', activate);
    zoneEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });
}

async function init() {
  wireEvents();
  renderOverview();
  renderWmsDetail('ZONE-A');
  renderGovernance();
  await loadVirtualDataset({ forceCold: false });
}

init();
