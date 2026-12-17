"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { LOGISTICS_HUBS, REGION_COLORS, TILE_LAYERS } from "@/components/BiHMapConstants";
import { MapPin, Truck, Warehouse, Radio } from "lucide-react";

const PRIMARY_HUBS = LOGISTICS_HUBS.filter(
  (h) => h.id === "LDC_TUZLA" || h.id === "LDC_SARAJEVO"
);

// Zadržavamo zoom 8 <-> 9 kako bi svi tileovi BiH i okoline ostali keširani u memoriji bez crnih praznina
const CAMERA_STAGES = [
  { id: "ALL", label: "Bosna i Hercegovina — LDC Tuzla & LDC Sarajevo", center: [44.16, 17.8], zoom: 8, color: "#22d3ee" },
  { id: "LDC_TUZLA", label: "Fokus: LDC Tuzla & Sjeveroistočna BiH", center: [44.48, 18.55], zoom: 9, color: "#30FF10" },
  { id: "LDC_SARAJEVO", label: "Fokus: LDC Sarajevo & Centralna BiH", center: [43.88, 18.28], zoom: 9, color: "#00D2FF" },
];

export default function TvLiveMap({ stores = [], vehicles = [], isLive = false, isSlideActive = true }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const storesLayerRef = useRef(null);
  const hubsLayerRef = useRef(null);
  const vehiclesLayerRef = useRef(null);

  const [cameraStageIdx, setCameraStageIdx] = useState(0);

  const activeToursCount = useMemo(
    () => vehicles.filter((v) => v.hasActiveTour || v.activeTour).length,
    [vehicles]
  );

  const movingCount = useMemo(
    () => vehicles.filter((v) => Number(v.speed) > 2).length,
    [vehicles]
  );

  // Inicijalizacija Leaflet karte sa brzim, keširanim tamnim CartoDB tileovima (bez rate-limit crnih rupa)
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [44.16, 17.8],
      zoom: 8,
      minZoom: 7,
      maxZoom: 14,
      preferCanvas: true,
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
      fadeAnimation: false,
      zoomAnimation: false,
    });

    // OSM Noćna (Kontrast) — čist OpenStreetMap bez API ključa i vodenih žigova, sa keepBuffer: 12 keširanjem
    const osmDark = TILE_LAYERS.osmDark;
    L.tileLayer(osmDark.url, {
      ...(osmDark.options || {}),
      keepBuffer: 12,
      updateWhenIdle: false,
      updateWhenZooming: false,
    }).addTo(map);

    storesLayerRef.current = L.layerGroup().addTo(map);
    hubsLayerRef.current = L.layerGroup().addTo(map);
    vehiclesLayerRef.current = L.layerGroup().addTo(map);

    mapRef.current = map;

    const t1 = setTimeout(() => map.invalidateSize(), 150);
    const t2 = setTimeout(() => map.invalidateSize(), 600);

    const onResize = () => map.invalidateSize();
    window.addEventListener("resize", onResize);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener("resize", onResize);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Re-invalidate veličinu kad se slajd aktivira
  useEffect(() => {
    if (isSlideActive && mapRef.current) {
      const t = setTimeout(() => {
        mapRef.current?.invalidateSize();
      }, 150);
      return () => clearTimeout(t);
    }
  }, [isSlideActive]);

  // Automatska filmska rotacija kamere po regijama dok je slajd aktivan
  useEffect(() => {
    if (!isSlideActive) {
      setCameraStageIdx(0);
      return;
    }
    const timer = setInterval(() => {
      setCameraStageIdx((prev) => (prev + 1) % CAMERA_STAGES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [isSlideActive]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const stage = CAMERA_STAGES[cameraStageIdx] || CAMERA_STAGES[0];
    map.setView(stage.center, stage.zoom, { animate: false });
  }, [cameraStageIdx]);

  // Iscrtavanje MPJ objekata za LDC Tuzla i LDC Sarajevo
  useEffect(() => {
    const layer = storesLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    for (const s of stores) {
      if (typeof s.lat !== "number" || typeof s.lng !== "number" || !s.isActive) continue;
      const isCenter = s.type === "VP" || s.type === "DC" || s.type === "LDC";
      if (isCenter) continue;
      const reg = String(s.region || "");
      const isTuzla = reg.startsWith("LDC Tuzla");
      const isSarajevo = reg === "LDC Sarajevo";
      const color = isTuzla
        ? REGION_COLORS["LDC Tuzla"]
        : isSarajevo
        ? REGION_COLORS["LDC Sarajevo"]
        : "#475569";

      L.circleMarker([s.lat, s.lng], {
        radius: isTuzla || isSarajevo ? 5 : 3.2,
        color: "#090d16",
        weight: isTuzla || isSarajevo ? 1 : 0.5,
        fillColor: color,
        fillOpacity: isTuzla || isSarajevo ? 0.9 : 0.4,
        interactive: false,
      }).addTo(layer);
    }
  }, [stores]);

  // Iscrtavanje 2 glavna LDC centra sa velikim broadcast oznakama
  useEffect(() => {
    const layer = hubsLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    for (const hub of PRIMARY_HUBS) {
      const iconHtml = `
        <div style="display:flex;align-items:center;gap:8px;transform:translate(-16px,-16px);">
          <div style="position:relative;width:32px;height:32px;border-radius:9999px;background:${hub.color}30;border:2.5px solid ${hub.color};display:flex;align-items:center;justify-content:center;box-shadow:0 0 20px ${hub.color}99;">
            <div style="width:12px;height:12px;border-radius:9999px;background:${hub.color};"></div>
          </div>
          <div style="background:rgba(6,10,19,0.92);border:1.5px solid ${hub.color};color:#ffffff;padding:3px 10px;border-radius:8px;font-size:13px;font-weight:800;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,0.65);">
            ${hub.name.split(" (")[0]}
          </div>
        </div>
      `;
      const icon = L.divIcon({
        html: iconHtml,
        className: "tv-hub-marker",
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });
      L.marker([hub.lat, hub.lng], { icon, interactive: false, zIndexOffset: 500 }).addTo(layer);
    }
  }, []);

  // Iscrtavanje kompletne žive GPS flote (sa isticanjem vozila u pokretu i Status 80 tura)
  useEffect(() => {
    const layer = vehiclesLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    for (const v of vehicles) {
      if (typeof v.lat !== "number" || typeof v.lng !== "number") continue;
      const isMoving = Number(v.speed) > 2;
      const hasTour = Boolean(v.hasActiveTour || v.activeTour);
      const color = isMoving ? "#10b981" : hasTour ? "#f59e0b" : "#38bdf8";
      const size = hasTour || isMoving ? 15 : 11;
      const half = Math.round(size / 2);
      const reg = hasTour ? v.regVozila || v.registration || "" : "";

      const iconHtml = `
        <div style="position:relative;width:${size}px;height:${size}px;transform:translate(-${half}px,-${half}px);">
          ${
            isMoving
              ? `<span style="position:absolute;inset:-5px;border-radius:9999px;background:${color};opacity:0.35;"></span>`
              : ""
          }
          <div style="width:${size}px;height:${size}px;border-radius:9999px;background:${color};border:2px solid #060a13;box-shadow:0 0 10px ${color};display:flex;align-items:center;justify-content:center;">
            ${hasTour || isMoving ? '<div style="width:4px;height:4px;border-radius:9999px;background:#ffffff;"></div>' : ""}
          </div>
          ${
            reg
              ? `<div style="position:absolute;top:${size + 2}px;left:50%;transform:translateX(-50%);background:rgba(6,10,19,0.88);color:#f1f5f9;padding:1px 5px;border-radius:4px;font-size:10px;font-weight:700;font-family:monospace;white-space:nowrap;border:1px solid rgba(148,163,184,0.3);">${reg}</div>`
              : ""
          }
        </div>
      `;

      const icon = L.divIcon({
        html: iconHtml,
        className: "tv-vehicle-marker",
        iconSize: [size, size],
        iconAnchor: [half, half],
      });
      L.marker([v.lat, v.lng], {
        icon,
        interactive: false,
        zIndexOffset: isMoving ? 400 : hasTour ? 300 : 200,
      }).addTo(layer);
    }
  }, [vehicles]);

  const activeStage = CAMERA_STAGES[cameraStageIdx] || CAMERA_STAGES[0];
  const activeStoresCount = useMemo(
    () => stores.filter((s) => s.isActive && s.lat !== null && s.lng !== null).length,
    [stores]
  );

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden border border-slate-800/80 bg-[#12161f] shadow-2xl">
      <div ref={containerRef} className="w-full h-full" style={{ backgroundColor: "#12161f" }} />

      {/* Gornji lijevi broadcast overlay - Aktivni fokus */}
      <div className="absolute top-4 left-4 z-[900] flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-950/92 border border-slate-700/70 shadow-2xl">
        <span
          className="w-3.5 h-3.5 rounded-full shrink-0"
          style={{ backgroundColor: activeStage.color, boxShadow: `0 0 12px ${activeStage.color}` }}
        />
        <div>
          <div className="text-xs font-mono font-bold uppercase tracking-widest text-slate-300">
            Geografski Pregled Mreže
          </div>
          <div className="text-lg font-black text-white tracking-tight">{activeStage.label}</div>
        </div>
      </div>

      {/* Gornji desni status flote i objekata */}
      <div className="absolute top-4 right-4 z-[900] flex items-center gap-3">
        <div className="px-4 py-2.5 rounded-xl bg-slate-950/92 border border-slate-700/70 flex items-center gap-3 shadow-xl">
          <MapPin className="w-5 h-5 text-cyan-400" />
          <div>
            <div className="text-xs font-mono font-bold uppercase text-slate-300">Aktivni Objekti</div>
            <div className="text-lg font-black text-white tabular-nums">{activeStoresCount} MPJ</div>
          </div>
        </div>

        <div className="px-4 py-2.5 rounded-xl bg-slate-950/92 border border-emerald-500/45 flex items-center gap-3 shadow-xl">
          <Truck className="w-5 h-5 text-emerald-400" />
          <div>
            <div className="text-xs font-mono font-bold uppercase text-emerald-300 flex items-center gap-1.5">
              <span>GPS Flota Uživo</span>
              {isLive && <Radio className="w-3.5 h-3.5 text-emerald-400" />}
            </div>
            <div className="text-lg font-black text-white tabular-nums">
              {vehicles.length} Vozila{" "}
              <span className="text-sm font-bold text-emerald-400">
                ({movingCount} u pokretu • {activeToursCount} S-80)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Donja legenda po regijama */}
      <div className="absolute bottom-4 left-4 right-4 z-[900] flex flex-wrap items-center justify-between gap-4 px-5 py-3 rounded-xl bg-slate-950/92 border border-slate-800/90">
        <div className="flex flex-wrap items-center gap-6">
          {PRIMARY_HUBS.map((hub) => {
            const count = stores.filter(
              (s) =>
                s.isActive &&
                (s.region === hub.region ||
                  (hub.region === "LDC Tuzla" && String(s.region || "").startsWith("LDC Tuzla")))
            ).length;
            return (
              <div key={hub.id} className="flex items-center gap-2.5">
                <span
                  className="w-3.5 h-3.5 rounded-full"
                  style={{ backgroundColor: hub.color, boxShadow: `0 0 8px ${hub.color}` }}
                />
                <span className="text-sm font-extrabold text-white">{hub.region}</span>
                <span className="text-sm font-mono font-bold text-slate-300 tabular-nums">({count})</span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-5 text-sm font-semibold text-slate-200">
          <span className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
            U pokretu
          </span>
          <span className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-amber-500 shadow-[0_0_8px_#f59e0b]" />
            Tura S-80 / Istovar
          </span>
          <span className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-sky-400 shadow-[0_0_8px_#38bdf8]" />
            Baza / Parking
          </span>
          <span className="flex items-center gap-2 text-cyan-300 font-bold">
            <Warehouse className="w-4 h-4" />2 Centralna LDC-a
          </span>
        </div>
      </div>
    </div>
  );
}
