import React, { useState } from 'react';
import { Warehouse, Layers, Thermometer, Users, Package, Truck, Box } from 'lucide-react';
import { WMS_ZONES } from '../synthetic-data.js';

const LIVE_RAMPS = [
  { dock: 'D01', zone: 'ZONE-A', truck: 'TRK-108', regime: 'Ambient', loadPct: 92, status: 'Loading' },
  { dock: 'D03', zone: 'ZONE-A', truck: 'TRK-133', regime: 'Ambient', loadPct: 68, status: 'Loading' },
  { dock: 'D05', zone: 'ZONE-B', truck: 'TRK-104', regime: '+4°C Fresh', loadPct: 84, status: 'Sealing' },
  { dock: 'D07', zone: 'ZONE-B', truck: 'TRK-140', regime: '+4°C Fresh', loadPct: 45, status: 'Dock Delay' },
  { dock: 'D08', zone: 'ZONE-C', truck: 'TRK-101', regime: '-18°C Frozen', loadPct: 100, status: 'Ready' },
  { dock: 'D11', zone: 'ZONE-D', truck: 'TRK-119', regime: 'Cross-Dock', loadPct: 76, status: 'LIFO Staging' },
];

export function WmsView() {
  const [selectedZoneId, setSelectedZoneId] = useState('ZONE-A');
  const [viewMode, setViewMode] = useState('2d'); // '2d' | 'iso'
  const zone = WMS_ZONES.find((z) => z.id === selectedZoneId) || WMS_ZONES[0];

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* CAD Blueprint Panel */}
        <div className="xl:col-span-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Warehouse className="w-4 h-4 text-sky-500" />
                Central DC-North — Interactive CAD &amp; Occupancy Heatmap
              </h3>
              <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                Click any zone below to inspect real-time wave-picking queues, pallet capacity &amp; dock sensors
              </p>
            </div>

            <div className="inline-flex p-0.5 rounded-xl bg-slate-100 dark:bg-[#171b26] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setViewMode('2d')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11.5px] font-semibold ${
                  viewMode === '2d'
                    ? 'bg-white dark:bg-[#0c0f16] text-sky-600 dark:text-sky-400 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Layers className="w-3.5 h-3.5" /> 2D Blueprint
              </button>
              <button
                type="button"
                onClick={() => setViewMode('iso')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11.5px] font-semibold ${
                  viewMode === 'iso'
                    ? 'bg-white dark:bg-[#0c0f16] text-sky-600 dark:text-sky-400 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Box className="w-3.5 h-3.5" /> Isometric 3D
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-[#090d16] border border-slate-800 p-4 overflow-hidden flex items-center justify-center min-h-[360px]">
            <div
              className="w-full transition-transform duration-500 ease-out"
              style={
                viewMode === 'iso'
                  ? { transform: 'perspective(1100px) rotateX(34deg) rotateZ(-14deg) scale(0.90)' }
                  : { transform: 'none' }
              }
            >
              <svg viewBox="0 0 700 380" width="100%" role="img" aria-label="Interactive warehouse zone heatmap">
                <rect x="6" y="6" width="688" height="368" rx="12" fill="#0c1322" stroke="#1e293b" strokeWidth="2" />

                {/* Zone A */}
                <g
                  onClick={() => setSelectedZoneId('ZONE-A')}
                  className="cursor-pointer transition-opacity hover:opacity-95"
                >
                  <rect
                    x="22" y="24" width="314" height="190" rx="10"
                    fill="rgba(2,132,199,0.22)"
                    stroke={selectedZoneId === 'ZONE-A' ? '#38bdf8' : '#0284c7'}
                    strokeWidth={selectedZoneId === 'ZONE-A' ? '3' : '1.5'}
                  />
                  <text x="38" y="52" fill="#f8fafc" fontSize="14" fontWeight="800">ZONE A • AMBIENT HIGH-BAY</text>
                  <text x="38" y="72" fill="#94a3b8" fontSize="11.5">14,280 / 16,600 PAL • 18.5°C</text>
                  <rect x="38" y="92" width="280" height="12" rx="6" fill="#1e293b" />
                  <rect x="38" y="92" width="241" height="12" rx="6" fill="#38bdf8" />
                  <text x="38" y="130" fill="#bae6fd" fontSize="12" fontWeight="700">86% Occupied • 14 Active Waves</text>
                  <text x="38" y="196" fill="#64748b" fontSize="11">Racks A01–A48 • 26 Forklifts</text>
                </g>

                {/* Zone B */}
                <g
                  onClick={() => setSelectedZoneId('ZONE-B')}
                  className="cursor-pointer transition-opacity hover:opacity-95"
                >
                  <rect
                    x="352" y="24" width="160" height="190" rx="10"
                    fill="rgba(245,158,11,0.20)"
                    stroke={selectedZoneId === 'ZONE-B' ? '#fbbf24' : '#d97706'}
                    strokeWidth={selectedZoneId === 'ZONE-B' ? '3' : '1.5'}
                  />
                  <text x="366" y="52" fill="#fef3c7" fontSize="13.5" fontWeight="800">ZONE B • +4°C</text>
                  <text x="366" y="72" fill="#fcd34d" fontSize="11">Ultra-Fresh &amp; Dairy</text>
                  <rect x="366" y="92" width="132" height="12" rx="6" fill="#1e293b" />
                  <rect x="366" y="92" width="123" height="12" rx="6" fill="#fbbf24" />
                  <text x="366" y="130" fill="#fde68a" fontSize="12" fontWeight="700">93% • High Load</text>
                  <text x="366" y="196" fill="#94a3b8" fontSize="10.5">Sensor: +3.2°C OK</text>
                </g>

                {/* Zone C */}
                <g
                  onClick={() => setSelectedZoneId('ZONE-C')}
                  className="cursor-pointer transition-opacity hover:opacity-95"
                >
                  <rect
                    x="528" y="24" width="148" height="190" rx="10"
                    fill="rgba(34,211,238,0.18)"
                    stroke={selectedZoneId === 'ZONE-C' ? '#22d3ee' : '#0891b2'}
                    strokeWidth={selectedZoneId === 'ZONE-C' ? '3' : '1.5'}
                  />
                  <text x="542" y="52" fill="#ecfeff" fontSize="13.5" fontWeight="800">ZONE C • -18°C</text>
                  <text x="542" y="72" fill="#67e8f9" fontSize="11">Deep Freeze Vault</text>
                  <rect x="542" y="92" width="120" height="12" rx="6" fill="#1e293b" />
                  <rect x="542" y="92" width="94" height="12" rx="6" fill="#22d3ee" />
                  <text x="542" y="130" fill="#a5f3fc" fontSize="12" fontWeight="700">78% • Optimal</text>
                  <text x="542" y="196" fill="#94a3b8" fontSize="10.5">Sensor: -18.9°C OK</text>
                </g>

                {/* Zone D */}
                <g
                  onClick={() => setSelectedZoneId('ZONE-D')}
                  className="cursor-pointer transition-opacity hover:opacity-95"
                >
                  <rect
                    x="22" y="230" width="654" height="92" rx="10"
                    fill="rgba(16,185,129,0.16)"
                    stroke={selectedZoneId === 'ZONE-D' ? '#34d399' : '#059669'}
                    strokeWidth={selectedZoneId === 'ZONE-D' ? '3' : '1.5'}
                  />
                  <text x="38" y="258" fill="#ecfdf5" fontSize="14" fontWeight="800">
                    ZONE D • CROSS-DOCKING &amp; LIFO DISPATCH STAGING LANES
                  </text>
                  <text x="38" y="280" fill="#a7f3d0" fontSize="11.5">
                    64% Occupied (1,280 / 2,000 PAL) • 9 Active Dispatch Waves • 510 PAL/hr
                  </text>
                  <text x="38" y="302" fill="#94a3b8" fontSize="11">
                    Automated Edge ALPR Gate Telemetry &amp; Multi-Drop Sequencing
                  </text>
                </g>

                {/* Docks 01-12 */}
                {Array.from({ length: 12 }).map((_, idx) => {
                  const x = 34 + idx * 54;
                  const dockColor = idx < 4 ? '#38bdf8' : idx < 7 ? '#fbbf24' : idx < 9 ? '#22d3ee' : '#34d399';
                  return (
                    <g key={idx}>
                      <rect x={x} y="336" width="44" height="24" rx="5" fill="#171b26" stroke={dockColor} strokeWidth="1.2" />
                      <text x={x + 22} y="352" textAnchor="middle" fill={dockColor} fontSize="10" fontWeight="700">
                        D{String(idx + 1).padStart(2, '0')}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        </div>

        {/* Right Column: Selected Zone Telemetry + Ramps Monitor */}
        <div className="xl:col-span-4 space-y-4">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{zone.name}</h3>
              <span
                className={`text-[10.5px] font-bold px-2 py-0.5 rounded-md border ${
                  zone.occupancy >= 90
                    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25'
                    : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                }`}
              >
                {zone.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#171b26] border border-[var(--border-subtle)]">
                <div className="text-[10.5px] text-slate-400 uppercase font-semibold">Occupancy</div>
                <div className="kpi-num text-lg font-extrabold text-sky-600 dark:text-sky-400 mt-0.5">{zone.occupancy}%</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#171b26] border border-[var(--border-subtle)]">
                <div className="text-[10.5px] text-slate-400 uppercase font-semibold flex items-center gap-1">
                  <Thermometer className="w-3 h-3" /> Sensor
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white mt-1">{zone.regime}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#171b26] border border-[var(--border-subtle)]">
                <div className="text-[10.5px] text-slate-400 uppercase font-semibold flex items-center gap-1">
                  <Package className="w-3 h-3" /> Pallets
                </div>
                <div className="kpi-num font-bold text-slate-900 dark:text-white mt-0.5">
                  {zone.pallets.toLocaleString()} / {zone.capacity.toLocaleString()}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#171b26] border border-[var(--border-subtle)]">
                <div className="text-[10.5px] text-slate-400 uppercase font-semibold flex items-center gap-1">
                  <Users className="w-3 h-3" /> Workforce
                </div>
                <div className="kpi-num font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {zone.pickers} Pickers • {zone.throughputHr}/hr
                </div>
              </div>
            </div>
          </div>

          {/* Live Ramps Monitor */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-sm space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-emerald-500" /> Live Ramps Monitor
            </h3>
            <div className="space-y-2">
              {LIVE_RAMPS.map((r) => (
                <div
                  key={r.dock}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#171b26] border border-[var(--border-subtle)] space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-extrabold text-sky-600 dark:text-sky-400">{r.dock}</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">{r.truck}</span>
                      <span className="text-[10.5px] text-slate-400">({r.regime})</span>
                    </div>
                    <span className="font-mono text-[11px] font-bold text-slate-700 dark:text-slate-200">{r.loadPct}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        r.status === 'Dock Delay' ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${r.loadPct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
