"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const LDC_LOCATIONS = {
  1050: {
    name: "LDC Tuzla (Centralni LDC)",
    lat: 44.511595,
    lng: 18.58134,
    color: "#10b981", // emerald
  },
  1024: {
    name: "LDC Sarajevo (Zapadni Terminal)",
    lat: 43.880669,
    lng: 18.308485,
    color: "#0284c7", // sky
  },
};

export default function OtpremaRuteMap({
  routes = [],
  selectedRouteId = null,
  onSelectRoute = () => {},
  vehicles = [],
  showVehicles = true,
  onToggleVehicles = null,
  className = "",
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layersGroupRef = useRef(null);
  const vehiclesGroupRef = useRef(null);

  // Inicijalizacija Leaflet mape
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [44.15, 18.1],
        zoom: 8,
        minZoom: 7,
        maxZoom: 16,
        zoomControl: false,
      });

      L.control.zoom({ position: "bottomright" }).addTo(map);

      // Kartografska podloga (Esri World Street Map - visoki kontrast cestovnih koridora)
      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
        attribution: '&copy; Esri, HERE, Garmin',
        maxZoom: 19,
      }).addTo(map);

      const layersGroup = L.layerGroup().addTo(map);
      const vehiclesGroup = L.layerGroup().addTo(map);

      layersGroupRef.current = layersGroup;
      vehiclesGroupRef.current = vehiclesGroup;
      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Iscrtavanje ruta i markera stajališta
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = layersGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    // 1. Iscrtaj LDC Hub markere
    Object.entries(LDC_LOCATIONS).forEach(([id, hub]) => {
      const hubIcon = L.divIcon({
        className: "custom-hub-icon",
        html: `
          <div style="background-color: ${hub.color};" class="w-8 h-8 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white font-bold text-xs ring-4 ring-slate-900/20">
            LDC
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([hub.lat, hub.lng], { icon: hubIcon });
      marker.bindTooltip(`<strong>${hub.name}</strong><br/>Polazno skladište`, {
        direction: "top",
        className: "leaflet-tooltip-custom",
      });
      marker.addTo(layerGroup);
    });

    // 2. Ako je odabrana specifična tura, fokusiraj se na nju; inače prikaži sve rute
    const routesToDisplay = selectedRouteId
      ? routes.filter((r) => r.turaID === selectedRouteId)
      : routes;

    const allRoutePoints = [];

    routesToDisplay.forEach((r) => {
      const isSelected = r.turaID === selectedRouteId;
      const hub = LDC_LOCATIONS[r.polaznoSkladisteID] || LDC_LOCATIONS[1050];
      const routeColor = isSelected ? "#2563eb" : r.statusTure === "KASNJENJE" ? "#e11d48" : "#64748b";

      // Tačke rute: Hub -> Stop 1 -> Stop 2 -> ...
      const latlngs = [[hub.lat, hub.lng]];
      allRoutePoints.push([hub.lat, hub.lng]);

      if (r.stavke && r.stavke.length > 0) {
        r.stavke.forEach((st) => {
          latlngs.push([st.lat, st.lng]);
          allRoutePoints.push([st.lat, st.lng]);

          // Marker stajališta sa brojem sekvence (1, 2, 3)
          const stopBg =
            st.statusIstovara === "ISPORUCENO"
              ? "#10b981"
              : st.statusIstovara === "ISTOVAR_U_TOKU"
              ? "#0284c7"
              : "#f59e0b";

          const stopIcon = L.divIcon({
            className: "custom-stop-icon",
            html: `
              <div style="background-color: ${stopBg};" class="w-6 h-6 rounded-full border border-white shadow-md flex items-center justify-center text-white font-bold text-[11px] ring-2 ring-slate-900/10 cursor-pointer">
                ${st.redoslijedIstovara}
              </div>
            `,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          });

          const stopMarker = L.marker([st.lat, st.lng], { icon: stopIcon });
          stopMarker.bindTooltip(
            `
            <div class="p-1">
              <strong class="text-xs text-slate-800">PJ ${st.mpjID} - ${st.mpjNaziv}</strong>
              <div class="text-[11px] text-slate-600 mt-0.5">Tura: <strong>${r.turaID}</strong> (#${st.redoslijedIstovara})</div>
              <div class="text-[11px] text-slate-600">Paleta: <strong>${st.brojPaleta}</strong> | Bruto: <strong>${st.tezinaKg} kg</strong></div>
              <div class="text-[11px] text-slate-500">ETA: <strong>${st.vrijemeDolaskaPlan}h</strong> | Status: <strong>${st.statusIstovara}</strong></div>
            </div>
            `,
            { direction: "top" }
          );

          stopMarker.on("click", () => {
            onSelectRoute(r.turaID);
          });

          stopMarker.addTo(layerGroup);
        });
      }

      // Nacrtaj liniju rute
      const polyline = L.polyline(latlngs, {
        color: routeColor,
        weight: isSelected ? 4 : 2,
        opacity: isSelected ? 0.9 : 0.5,
        dashArray: r.statusTure === "PLANIRANO" ? "6, 6" : undefined,
      });

      polyline.on("click", () => {
        onSelectRoute(r.turaID);
      });

      polyline.addTo(layerGroup);
    });

    // Ako je odabrana tura, zumiraj mapu na njene tačke
    if (selectedRouteId && allRoutePoints.length > 0) {
      map.fitBounds(allRoutePoints, { padding: [50, 50], maxZoom: 12, animate: true });
    }
  }, [routes, selectedRouteId, onSelectRoute]);

  // Iscrtavanje Live GPS Flote (Optimus)
  useEffect(() => {
    const map = mapInstanceRef.current;
    const vehiclesGroup = vehiclesGroupRef.current;
    if (!map || !vehiclesGroup) return;

    vehiclesGroup.clearLayers();

    if (!showVehicles || !Array.isArray(vehicles) || vehicles.length === 0) {
      return;
    }

    vehicles.forEach((v) => {
      if (!v.lat || !v.lng || isNaN(v.lat) || isNaN(v.lng)) return;

      const isMoving = v.speed > 0;
      const isIdling = !isMoving && v.engine;
      const hasTour = Boolean(v.hasActiveTour || v.activeTour);
      const tour = v.activeTour;
      let dotBg = isMoving ? "#10b981" : isIdling ? "#f59e0b" : "#64748b";
      if (hasTour && !isMoving && !isIdling) dotBg = "#2563eb";

      const vehicleIcon = L.divIcon({
        className: "custom-live-vehicle-marker",
        html: `
          <div style="position: relative; display: flex; align-items: center; justify-content: center; cursor: pointer;">
            ${isMoving ? `<span style="position: absolute; width: 28px; height: 28px; border-radius: 9999px; background-color: ${dotBg}; opacity: 0.5;" class="animate-ping"></span>` : ""}
            ${hasTour && !isMoving ? `<span style="position: absolute; width: 26px; height: 26px; border-radius: 9999px; background-color: #3b82f6; opacity: 0.5;" class="animate-pulse"></span>` : ""}
            <div style="position: relative; width: 24px; height: 24px; border-radius: 9999px; background-color: ${dotBg}; border: ${hasTour ? "2px solid #60a5fa" : "2px solid #ffffff"}; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; font-size: 11px;">
              🚚
            </div>
            ${hasTour ? `<div style="position: absolute; top: -14px; left: 50%; transform: translateX(-50%); background: #1d4ed8; color: #ffffff; font-size: 7.5px; font-weight: bold; font-family: monospace; padding: 1px 4px; border-radius: 9999px; white-space: nowrap; border: 1px solid #93c5fd; box-shadow: 0 1px 3px rgba(0,0,0,0.3);">TL #${tour.brojTl}</div>` : ""}
          </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      const marker = L.marker([v.lat, v.lng], { icon: vehicleIcon });

      const statusBadge = isMoving
        ? `<span style="color: #059669; font-weight: bold;">U pokretu (${v.speed} km/h)</span>`
        : isIdling
        ? `<span style="color: #d97706; font-weight: bold;">U mjestu (motor radi)</span>`
        : `<span style="color: #64748b;">Parkirano</span>`;

      const tourHtml = hasTour && tour ? `
        <div style="margin-top: 5px; margin-bottom: 5px; padding: 6px; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 6px; font-size: 10.5px;">
          <div style="display: flex; justify-content: space-between; font-weight: bold; color: #1e40af; border-bottom: 1px solid #bfdbfe; padding-bottom: 3px; margin-bottom: 4px;">
            <span>🚚 TL #${tour.brojTl} (Isporuka u toku)</span>
          </div>
          <div>Polazište: <strong>${tour.vpjNaziv}</strong></div>
          ${tour.vozac ? `<div>Vozač: <strong>${tour.vozac}</strong></div>` : ""}
          <div>Istovar: <strong style="color: #0369a1;">${tour.destinations?.length || 0} MPJ (${tour.ukupnoPaleta} pal.)</strong></div>
        </div>
      ` : "";

      marker.bindPopup(`
        <div style="font-family: inherit; font-size: 11.5px; line-height: 1.4; color: #1e293b; min-width: 220px; padding: 2px;">
          <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; margin-bottom: 5px;">
            <strong style="font-size: 12.5px; color: #0f172a;">${v.registration || v.id}</strong>
            <span style="font-size: 10px; background: #e0f2fe; color: #0369a1; padding: 1px 6px; border-radius: 4px; font-weight: 600;">${v.make || "Kamion"}</span>
          </div>
          ${tourHtml}
          <div style="margin-bottom: 3px;">Status: ${statusBadge}</div>
          <div style="margin-bottom: 3px;">Grupa: <strong>${v.group || v.program || "-"}</strong></div>
          ${v.driver && !hasTour ? `<div style="margin-bottom: 3px;">Vozač: <strong>${v.driver}</strong></div>` : ""}
          <div style="margin-bottom: 3px;">Brzina: <strong>${v.speed || 0} km/h</strong></div>
          <div style="font-size: 9.5px; color: #94a3b8; margin-top: 4px;">Optimus GPS Uživo</div>
        </div>
      `);

      marker.addTo(vehiclesGroup);
    });
  }, [vehicles, showVehicles]);

  const movingCount = Array.isArray(vehicles) ? vehicles.filter((v) => v.speed > 0).length : 0;

  return (
    <div className={`relative w-full h-full min-h-[420px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm ${className}`}>
      <div ref={mapContainerRef} className="w-full h-full" style={{ minHeight: "420px" }} />

      {/* Floating GPS Vozila Toggle Button */}
      <div className="absolute top-3 left-3 z-[1000] flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (onToggleVehicles) onToggleVehicles();
          }}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold backdrop-blur-md shadow-md transition-all cursor-pointer ${
            showVehicles
              ? "bg-slate-900/90 text-emerald-400 border-emerald-500/60 ring-1 ring-emerald-500/30"
              : "bg-slate-900/80 text-slate-400 border-slate-700/70"
          }`}
          title="Uključi/Isključi prikaz aktivne Optimus flote kamiona uživo"
        >
          <span className="relative flex h-2 w-2">
            {movingCount > 0 && showVehicles && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            )}
            <span className={`relative inline-flex rounded-full h-2 w-2 ${showVehicles ? "bg-emerald-500" : "bg-slate-500"}`}></span>
          </span>
          <span>🚚 Flota Vozila ({showVehicles ? `${movingCount}/${vehicles.length}` : "Skriveno"})</span>
        </button>
      </div>

      {/* Legenda na dnu mape */}
      <div className="absolute bottom-3 left-3 z-[1000] bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-[11px] flex items-center gap-3 shadow-md flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
          <span className="text-slate-700 dark:text-slate-300">LDC Tuzla (1050)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-sky-500"></span>
          <span className="text-slate-700 dark:text-slate-300">LDC Sarajevo (1024)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
          <span className="text-slate-700 dark:text-slate-300">Odabrana Tura</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-slate-700 dark:text-slate-300">Optimus GPS Uživo</span>
        </div>
      </div>
    </div>
  );
}
