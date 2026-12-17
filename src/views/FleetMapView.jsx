import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Play, Pause, Truck, Thermometer, Navigation, Clock } from 'lucide-react';
import { FLEET_VEHICLES } from '../synthetic-data.js';

function interpolateCoords(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

export function FleetMapView() {
  const mapElRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef(new Map());
  const fleetDataRef = useRef(FLEET_VEHICLES.map((v) => ({ ...v })));

  const [simRunning, setSimRunning] = useState(true);
  const [regimeFilter, setRegimeFilter] = useState('ALL');
  const [selectedId, setSelectedId] = useState(FLEET_VEHICLES[0].id);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;

    const map = L.map(mapElRef.current, { zoomControl: true }).setView([44.18, 17.85], 7);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
      className: 'osm-dark-tiles',
    }).addTo(map);

    // Central DC Origins
    const hubs = [
      { name: 'DC-North (Central Hub)', coords: [44.5384, 18.6708] },
      { name: 'DC-South (Regional Hub)', coords: [43.8563, 18.4131] },
    ];
    hubs.forEach((hub) => {
      L.circleMarker(hub.coords, {
        radius: 8,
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
      L.polyline([trk.origin, trk.dest], { color, weight: 2, opacity: 0.4, dashArray: '5 6' }).addTo(map);

      const pos = interpolateCoords(trk.origin, trk.dest, trk.progress);
      const marker = L.circleMarker(pos, {
        radius: 7.5,
        color: '#090b10',
        weight: 2,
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
        }
      });
      setTick((t) => t + 1);
    }, 1500);
    return () => clearInterval(id);
  }, [simRunning]);

  const visibleFleet = fleetDataRef.current.filter((t) => regimeFilter === 'ALL' || t.regimeId === regimeFilter);

  const focusTruck = (trk) => {
    setSelectedId(trk.id);
    const marker = markersRef.current.get(trk.id);
    if (marker && mapRef.current) {
      mapRef.current.panTo(marker.getLatLng(), { animate: true });
      marker.openPopup();
    }
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Map Controls */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3 flex flex-wrap items-center justify-between gap-2.5 shadow-sm">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setSimRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors"
          >
            {simRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {simRunning ? 'Pause Live GPS' : 'Resume Live GPS'}
          </button>

          <div className="inline-flex p-0.5 rounded-xl bg-slate-100 dark:bg-[#171b26] border border-[var(--border-subtle)]">
            {[
              { id: 'ALL', label: 'All (10)' },
              { id: 'frozen', label: '-18°C Frozen' },
              { id: 'fresh', label: '+4°C Fresh' },
              { id: 'ambient', label: 'Ambient' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setRegimeFilter(f.id)}
                className={`px-2.5 py-1 rounded-lg text-[11.5px] font-semibold transition-all ${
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

        <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> -18°C Frozen</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> +4°C Fresh</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Ambient</span>
        </div>
      </div>

      {/* Map + Live Fleet Sidebar */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-2.5 shadow-sm">
          <div ref={mapElRef} className="w-full h-[460px] rounded-xl overflow-hidden border border-[var(--border-subtle)]" />
        </div>

        <div className="xl:col-span-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Navigation className="w-4 h-4 text-sky-500" /> Active Dispatches ({visibleFleet.length})
            </h3>
            <span className="text-[10px] font-mono text-emerald-500 font-bold">● LIVE STREAM</span>
          </div>

          <div className="space-y-2 overflow-y-auto max-h-[410px] pr-1" data-tick={tick}>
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
