import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Play, Pause, Truck, Thermometer, Navigation, Clock, Layers, Store, Crosshair } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { FLEET_VEHICLES } from '../synthetic-data.js';

const TILE_MODES = {
  dark: {
    label: 'Dispatch Dark',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attr: '&copy; OpenStreetMap',
    className: 'osm-dark-tiles',
  },
  satellite: {
    label: 'Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attr: '&copy; Esri World Imagery',
    className: '',
  },
  light: {
    label: 'Clean Map',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attr: '&copy; OpenStreetMap',
    className: '',
  },
};

// 28 deterministic synthetic retail store markers across region
const SYNTHETIC_STORES = Array.from({ length: 28 }).map((_, i) => ({
  id: `Store #${105 + i * 8}`,
  lat: 43.1 + ((i * 37) % 19) * 0.095,
  lng: 16.2 + ((i * 53) % 29) * 0.105,
  regime: i % 3 === 0 ? 'Hypermarket' : 'Supermarket',
}));

function interpolateCoords(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function makeTempHistory(baseTemp) {
  return ['06:00', '07:00', '08:00', '09:00', '10:00', '11:00'].map((hr, i) => ({
    hr,
    temp: Number((baseTemp + Math.sin(i * 1.1) * 0.45).toFixed(1)),
  }));
}

export function FleetMapView({ isDark }) {
  const mapElRef = useRef(null);
  const mapRef = useRef(null);
  const tileLayerRef = useRef(null);
  const storesLayerRef = useRef(null);
  const markersRef = useRef(new Map());
  const fleetDataRef = useRef(FLEET_VEHICLES.map((v) => ({ ...v })));

  const [simRunning, setSimRunning] = useState(true);
  const [tileMode, setTileMode] = useState('dark');
  const [showStores, setShowStores] = useState(true);
  const [followMode, setFollowMode] = useState(false);
  const [regimeFilter, setRegimeFilter] = useState('ALL');
  const [selectedId, setSelectedId] = useState(FLEET_VEHICLES[0].id);
  const [tick, setTick] = useState(0);

  const selectedTruck =
    fleetDataRef.current.find((t) => t.id === selectedId) || fleetDataRef.current[0];

  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;

    const map = L.map(mapElRef.current, { zoomControl: true }).setView([44.18, 17.85], 7);
    const cfg = TILE_MODES.dark;
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attr,
      maxZoom: 18,
      className: cfg.className,
    }).addTo(map);

    // Stores layer
    const storeGroup = L.layerGroup().addTo(map);
    SYNTHETIC_STORES.forEach((s) => {
      L.circleMarker([s.lat, s.lng], {
        radius: 3.5,
        color: '#38bdf8',
        weight: 1,
        fillColor: '#0ea5e9',
        fillOpacity: 0.55,
      })
        .bindPopup(`<strong>${s.id}</strong><br/>${s.regime} • Synthetic Site`)
        .addTo(storeGroup);
    });
    storesLayerRef.current = storeGroup;

    // DC Hubs
    [
      { name: 'DC-North (Central Hub)', coords: [44.5384, 18.6708] },
      { name: 'DC-South (Regional Hub)', coords: [43.8563, 18.4131] },
    ].forEach((hub) => {
      L.circleMarker(hub.coords, {
        radius: 9,
        color: '#ffffff',
        weight: 2.5,
        fillColor: '#0284c7',
        fillOpacity: 1,
      })
        .bindPopup(`<strong>${hub.name}</strong><br/>Automated Multi-Temp Dispatch Hub`)
        .addTo(map);
    });

    fleetDataRef.current.forEach((trk) => {
      const color = trk.regimeId === 'frozen' ? '#22d3ee' : trk.regimeId === 'fresh' ? '#10b981' : '#f59e0b';
      L.polyline([trk.origin, trk.dest], { color, weight: 2, opacity: 0.45, dashArray: '5 6' }).addTo(map);

      const pos = interpolateCoords(trk.origin, trk.dest, trk.progress);
      const marker = L.circleMarker(pos, {
        radius: 8,
        color: '#090b10',
        weight: 2.5,
        fillColor: color,
        fillOpacity: 1,
      }).addTo(map);

      marker.bindPopup(
        `<strong>${trk.id}</strong> • ${trk.driver}<br/>${trk.route}<br/><strong>${trk.regime}</strong> (${trk.temp}°C) • ${trk.pallets}/${trk.cap} PAL<br/>ETA: ${trk.eta} (${trk.sla})`
      );
      marker.on('click', () => setSelectedId(trk.id));
      markersRef.current.set(trk.id, marker);
    });

    mapRef.current = map;
    setTimeout(() => map.invalidateSize(), 120);

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current.clear();
    };
  }, []);

  // Switch tile layers live
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileLayerRef.current) map.removeLayer(tileLayerRef.current);
    const cfg = TILE_MODES[tileMode];
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attr,
      maxZoom: 18,
      className: cfg.className,
    }).addTo(map);
  }, [tileMode]);

  // Toggle synthetic store pins
  useEffect(() => {
    const map = mapRef.current;
    const grp = storesLayerRef.current;
    if (!map || !grp) return;
    if (showStores && !map.hasLayer(grp)) grp.addTo(map);
    if (!showStores && map.hasLayer(grp)) map.removeLayer(grp);
  }, [showStores]);

  // Live GPS animation + Auto-follow
  useEffect(() => {
    const id = setInterval(() => {
      if (!simRunning || !mapRef.current) return;
      fleetDataRef.current.forEach((trk) => {
        trk.progress += 0.012;
        if (trk.progress > 1) trk.progress = 0.05;
        const pos = interpolateCoords(trk.origin, trk.dest, trk.progress);
        const marker = markersRef.current.get(trk.id);
        if (marker) {
          marker.setLatLng(pos);
          if (followMode && trk.id === selectedId) {
            mapRef.current.panTo(pos, { animate: true });
          }
        }
      });
      setTick((t) => t + 1);
    }, 1500);
    return () => clearInterval(id);
  }, [simRunning, followMode, selectedId]);

  const visibleFleet = fleetDataRef.current.filter((t) => regimeFilter === 'ALL' || t.regimeId === regimeFilter);

  const focusTruck = (trk) => {
    setSelectedId(trk.id);
    const marker = markersRef.current.get(trk.id);
    if (marker && mapRef.current) {
      mapRef.current.panTo(marker.getLatLng(), { animate: true });
      marker.openPopup();
    }
  };

  const tempSeries = makeTempHistory(selectedTruck.temp);

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Command Controls */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3 flex flex-wrap items-center justify-between gap-2.5 shadow-sm">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setSimRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors"
          >
            {simRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {simRunning ? 'Pause GPS' : 'Resume GPS'}
          </button>

          <button
            type="button"
            onClick={() => setFollowMode((f) => !f)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
              followMode
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-400'
                : 'border-[var(--border-subtle)] bg-slate-50 dark:bg-[#171b26] text-slate-600 dark:text-slate-300'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5" />
            {followMode ? `Tracking ${selectedId}` : 'Auto-Follow'}
          </button>

          <button
            type="button"
            onClick={() => setShowStores((s) => !s)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
              showStores
                ? 'bg-sky-500/12 border-sky-500/35 text-sky-600 dark:text-sky-400'
                : 'border-[var(--border-subtle)] bg-slate-50 dark:bg-[#171b26] text-slate-500'
            }`}
          >
            <Store className="w-3.5 h-3.5" /> Sites ({SYNTHETIC_STORES.length})
          </button>

          <div className="inline-flex p-0.5 rounded-xl bg-slate-100 dark:bg-[#171b26] border border-[var(--border-subtle)]">
            {[
              { id: 'ALL', label: 'All' },
              { id: 'frozen', label: '-18°C' },
              { id: 'fresh', label: '+4°C' },
              { id: 'ambient', label: 'Dry' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setRegimeFilter(f.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                  regimeFilter === f.id
                    ? 'bg-white dark:bg-[#0c0f16] text-sky-600 dark:text-sky-400 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Map Layer Switcher */}
        <div className="inline-flex items-center gap-1 p-0.5 rounded-xl bg-slate-100 dark:bg-[#171b26] border border-[var(--border-subtle)]">
          <Layers className="w-3.5 h-3.5 text-slate-400 ml-2 mr-1" />
          {Object.entries(TILE_MODES).map(([k, m]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTileMode(k)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                tileMode === k
                  ? 'bg-white dark:bg-[#0c0f16] text-sky-600 dark:text-sky-400 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Map + Live Fleet Sidebar */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-8 space-y-4">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-2.5 shadow-sm">
            <div ref={mapElRef} className="w-full h-[430px] rounded-xl overflow-hidden border border-[var(--border-subtle)]" />
          </div>

          {/* Cold-Chain Sensor Chart for Selected Truck */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Thermometer className="w-4 h-4 text-cyan-500" />
                Cold-Chain Telemetry (6h) — <span className="font-mono text-sky-500">{selectedTruck.id}</span> ({selectedTruck.route})
              </div>
              <span className="font-mono text-xs font-bold text-emerald-500">
                Current: {selectedTruck.temp}°C • Compliant
              </span>
            </div>
            <div className="h-28 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={tempSeries} margin={{ top: 4, right: 10, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="hr" stroke={isDark ? '#64748b' : '#94a3b8'} fontSize={11} />
                  <YAxis stroke={isDark ? '#64748b' : '#94a3b8'} fontSize={11} domain={['dataMin - 1', 'dataMax + 1']} tickFormatter={(v) => `${v}°`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#11141d' : '#ffffff',
                      borderColor: isDark ? '#2d3548' : '#e2e8f0',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                    formatter={(v) => [`${v}°C`, 'Trailer Sensor']}
                  />
                  <Area type="monotone" dataKey="temp" stroke="#22d3ee" strokeWidth={2.2} fill="url(#tempGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="xl:col-span-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Navigation className="w-4 h-4 text-sky-500" /> Active Dispatches ({visibleFleet.length})
            </h3>
            <span className="text-[10px] font-mono text-emerald-500 font-bold">● LIVE GPS</span>
          </div>

          <div className="space-y-2 overflow-y-auto max-h-[540px] pr-1" data-tick={tick}>
            {visibleFleet.map((trk) => {
              const selected = trk.id === selectedId;
              const pct = Math.round(trk.progress * 100);
              return (
                <button
                  key={trk.id}
                  type="button"
                  onClick={() => focusTruck(trk)}
                  className={`w-full text-left p-3 rounded-xl border transition-all ${
                    selected
                      ? 'bg-sky-500/10 border-sky-500/45 shadow-sm'
                      : 'bg-slate-50 dark:bg-[#171b26] border-[var(--border-subtle)] hover:border-sky-500/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-extrabold text-sky-600 dark:text-sky-400 flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5" /> {trk.id}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                        trk.sla === 'Dock Delay'
                          ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25'
                          : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                      }`}
                    >
                      {trk.sla}
                    </span>
                  </div>

                  <div className="text-xs font-semibold text-slate-900 dark:text-white mt-1 truncate">
                    {trk.route}
                  </div>

                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Thermometer className="w-3 h-3 text-cyan-500" /> {trk.temp}°C
                    </span>
                    <span className="font-mono">{trk.pallets}/{trk.cap} PAL</span>
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Clock className="w-3 h-3" /> {trk.eta}
                    </span>
                  </div>

                  <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-400 transition-all duration-700"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
