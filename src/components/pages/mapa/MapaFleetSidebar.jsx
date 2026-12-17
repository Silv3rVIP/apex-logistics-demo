"use client";

import React from "react";
import {
  RefreshCw,
  Search,
  X,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Truck,
  MapPin,
  Crosshair,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { REGION_COLORS } from "@/components/BiHMapConstants";
import {
  formatCompactDateTime,
  formatTimeOnly,
  getSingleRezim,
  getStopDeliveryStatus,
  computeVpjHierarchy,
} from "./mapaHelpers";

export function MapaFleetSidebar({
  vehicles = [],
  vehicleKpis = {},
  isVehiclesLive = false,
  isVehiclesLoading = false,
  loadVehicles,
  vehicleSearchQuery = "",
  setVehicleSearchQuery,
  vehicleStatusFilter = "status80",
  setVehicleStatusFilter,
  groupedVehicles = {},
  expandedVehicleGroups = {},
  toggleVehicleGroup,
  selectedVehicleId,
  setSelectedVehicleId,
  onSelectVehicle,
  trackedVehicle,
  onTrackVehicle,
  expandedVehicleTours = {},
  setExpandedVehicleTours,
  onOpenSessionModal,
  setIsSessionModalOpen,
}) {
  const groupedList = Array.isArray(groupedVehicles)
    ? groupedVehicles.filter(([, list]) => list && list.length > 0)
    : Object.entries(groupedVehicles).filter(([, list]) => list && list.length > 0);

  const handleCardSelect = (id) => {
    if (typeof onSelectVehicle === "function") {
      onSelectVehicle(id);
    } else if (typeof setSelectedVehicleId === "function") {
      setSelectedVehicleId(id);
    }
  };

  const handleOpenSettings = () => {
    if (typeof onOpenSessionModal === "function") {
      onOpenSessionModal();
    } else if (typeof setIsSessionModalOpen === "function") {
      setIsSessionModalOpen(true);
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-slate-50/50 dark:bg-[#0E0F13]">
      {/* Top Fleet Summary & Filters */}
      <div className="p-2 border-b border-slate-200/80 dark:border-slate-800/80 space-y-2 shrink-0 bg-white/70 dark:bg-[#121318]/70">
        {/* Mini KPI row */}
        <div className="grid grid-cols-5 gap-1 text-center">
          <div className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
            <div className="text-[9px] text-slate-400 font-medium uppercase">Ukupno</div>
            <div className="text-xs font-bold font-mono text-slate-800 dark:text-slate-200">{vehicles.length}</div>
          </div>
          <div className="p-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200/60 dark:border-blue-800/40">
            <div className="text-[9px] text-blue-600 dark:text-blue-400 font-medium uppercase truncate">Ture (80)</div>
            <div className="text-xs font-bold font-mono text-blue-600 dark:text-blue-400">{vehicleKpis.activeTours || 0}</div>
          </div>
          <div className="p-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/40">
            <div className="text-[9px] text-emerald-600 dark:text-emerald-400 font-medium uppercase truncate">U pokretu</div>
            <div className="text-xs font-bold font-mono text-emerald-600 dark:text-emerald-400">{vehicleKpis.moving || 0}</div>
          </div>
          <div className="p-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-800/40">
            <div className="text-[9px] text-amber-600 dark:text-amber-400 font-medium uppercase truncate">U mjestu</div>
            <div className="text-xs font-bold font-mono text-amber-600 dark:text-amber-400">{vehicleKpis.idling || 0}</div>
          </div>
          <div className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
            <div className="text-[9px] text-slate-400 font-medium uppercase truncate">Parkirano</div>
            <div className="text-xs font-bold font-mono text-slate-600 dark:text-slate-400">{vehicleKpis.stopped || 0}</div>
          </div>
        </div>

        {/* Search & Refresh */}
        <div className="flex items-center gap-1.5">
          <div className="relative flex-1">
            <Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <Input
              type="text"
              placeholder="Pretraži po tablicama, marki, vozaču..."
              value={vehicleSearchQuery}
              onChange={(e) => setVehicleSearchQuery(e.target.value)}
              className="h-6.5 pl-6.5 pr-6 text-[10.5px] bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
            />
            {vehicleSearchQuery && (
              <button
                type="button"
                onClick={() => setVehicleSearchQuery("")}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => loadVehicles && loadVehicles(false)}
            disabled={isVehiclesLoading}
            className="h-6.5 px-2 text-[10px] shrink-0"
            title="Osvježi GPS pozicije"
          >
            <RefreshCw className={`w-3 h-3 ${isVehiclesLoading ? "animate-spin text-amber-500" : ""}`} />
          </Button>
        </div>

        {/* Filter Status pills */}
        <div className="flex items-center gap-1 text-[10px] overflow-x-auto no-scrollbar py-0.5">
          {[
            { id: "all", label: `Sva (${vehicles.length})` },
            { id: "status80", label: `Aktivne Ture (${vehicleKpis.activeTours || 0})` },
            { id: "moving", label: `U pokretu (${vehicleKpis.moving || 0})` },
            { id: "idling", label: `U mjestu (${vehicleKpis.idling || 0})` },
            { id: "stopped", label: `Parkirana (${vehicleKpis.stopped || 0})` },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setVehicleStatusFilter(f.id)}
              className={`px-2 py-0.5 rounded-md font-medium transition-colors whitespace-nowrap cursor-pointer ${
                vehicleStatusFilter === f.id
                  ? "bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900 font-bold"
                  : "bg-slate-200/70 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:bg-slate-300/80"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Vehicle Cards List */}
      <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/50">
        {groupedList.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            Nema pronađenih vozila za odabrane kriterije.
          </div>
        ) : (
          groupedList.map(([hubName, groupVehicles]) => {
            const isExpanded = expandedVehicleGroups[hubName] ?? true;
            const hubColor = REGION_COLORS[hubName] || "#38BDF8";
            const activeToursInGroup = groupVehicles.filter((v) => v.hasActiveTour || v.activeTour).length;
            const movingInGroup = groupVehicles.filter((v) => v.speed > 0).length;

            return (
              <div key={hubName} className="border-b border-slate-200/60 dark:border-slate-800/60">
                {/* Accordion Group Header */}
                <div
                  onClick={() => toggleVehicleGroup(hubName)}
                  className="sticky top-0 z-10 flex items-center justify-between px-2.5 py-1.5 bg-slate-100/95 dark:bg-[#161720]/95 backdrop-blur-sm hover:bg-slate-200/80 dark:hover:bg-[#1c1d28] cursor-pointer transition-colors border-y border-slate-200/80 dark:border-slate-800/80"
                >
                  <div className="flex items-center gap-2">
                    {isExpanded ? (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-500 transition-transform" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500 transition-transform" />
                    )}
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                      style={{ backgroundColor: hubColor }}
                    />
                    <span className="font-bold text-xs text-slate-900 dark:text-white">
                      {hubName}
                    </span>
                    <Badge
                      variant="secondary"
                      className="text-[10px] font-mono font-bold h-4 px-1.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                    >
                      {groupVehicles.length} vozila
                    </Badge>
                    {activeToursInGroup > 0 && (
                      <Badge className="text-[9.5px] font-mono font-bold h-4 px-1.5 bg-blue-600 text-white border-0">
                        {activeToursInGroup} TL 80
                      </Badge>
                    )}
                  </div>

                  <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-2">
                    {movingInGroup > 0 && (
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                        {movingInGroup} u pokretu
                      </span>
                    )}
                    <span className="text-[9px] text-cyan-600 dark:text-cyan-400 font-semibold">
                      {isExpanded ? "skupi" : "proširi"}
                    </span>
                  </div>
                </div>

                {/* Group Vehicles List */}
                {isExpanded && (
                  <div className="p-2 space-y-1.5 bg-slate-50/30 dark:bg-slate-950/20">
                    {groupVehicles.map((v) => {
                      const isSelected =
                        selectedVehicleId &&
                        (String(selectedVehicleId) === String(v.id) ||
                          String(selectedVehicleId).toUpperCase() === String(v.registration).toUpperCase());
                      const isTracked =
                        trackedVehicle &&
                        (String(trackedVehicle.vehicleId) === String(v.id) ||
                          String(trackedVehicle.vehicleId).toUpperCase() === String(v.registration).toUpperCase());
                      const isMoving = v.speed > 0;
                      const isIdling = !isMoving && v.engine;
                      const vpjHierarchy = computeVpjHierarchy(v.activeTour);
                      const cardKey = v.id || v.registration;
                      const isCardExpanded = expandedVehicleTours[cardKey] ?? false;

                      const destinationStatusMap = new Map();
                      const routeStops = [];

                      if (v.activeTour) {
                        const dests = Array.isArray(v.activeTour.destinations) ? v.activeTour.destinations : [];
                        dests.forEach((d, idx) => {
                          const status = getStopDeliveryStatus(v, d, idx, dests);
                          const shortCode = d.mpjShort || (d.mpj > 10000000 ? d.mpj % 10000 : d.mpj);
                          destinationStatusMap.set(String(d.mpj), status);
                          destinationStatusMap.set(String(shortCode), status);
                          routeStops.push({
                            mpj: d.mpj,
                            mpjShort: shortCode,
                            naziv: d.naziv,
                            palete: d.palete || 0,
                            isFinished: status.isFinished,
                            isCurrent: status.isCurrent,
                          });
                        });

                        if (routeStops.length === 0 && vpjHierarchy.length > 0) {
                          vpjHierarchy.forEach((vg) => {
                            vg.mpjs.forEach((m) => {
                              routeStops.push({
                                mpj: m.mpj,
                                mpjShort: m.mpjShort,
                                naziv: m.naziv,
                                palete: m.palete || 0,
                                isFinished: false,
                                isCurrent: false,
                              });
                            });
                          });
                        }
                      }

                      return (
                        <div
                          key={v.id || v.imei || v.registration}
                          onClick={() => handleCardSelect(v.registration || v.id)}
                          className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                            isSelected
                              ? "bg-amber-50/70 dark:bg-amber-950/40 border-amber-500 ring-2 ring-amber-500/30 shadow-md"
                              : v.hasActiveTour || v.activeTour
                              ? "bg-blue-50/25 dark:bg-blue-950/25 border-blue-300/80 dark:border-blue-900/60 hover:border-blue-400 shadow-sm"
                              : "bg-white dark:bg-[#14151B] border-slate-200/80 dark:border-slate-800/80 hover:border-amber-400/60 hover:bg-amber-50/20 shadow-sm"
                          }`}
                        >
                          {/* Top 2 Rows: Symmetrical 3-Column Grid */}
                          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-x-2 gap-y-1 pb-1.5 border-b border-slate-100 dark:border-slate-800/60">
                            {/* ROW 1, COL 1: Reg + Moving indicator + Prikolica */}
                            <div className="flex items-center gap-1.5 min-w-0 overflow-hidden">
                              <span className="relative flex h-2 w-2 shrink-0">
                                {isMoving && (
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                )}
                                <span
                                  className={`relative inline-flex rounded-full h-2 w-2 ${
                                    isMoving
                                      ? "bg-emerald-500"
                                      : isIdling
                                      ? "bg-amber-500"
                                      : v.hasActiveTour || v.activeTour
                                      ? "bg-blue-500"
                                      : "bg-slate-400"
                                  }`}
                                />
                              </span>
                              <span className="font-bold text-xs font-mono text-slate-900 dark:text-white tracking-tight shrink-0">
                                {v.registration || v.id}
                              </span>
                              {v.activeTour?.regPrikolice && (
                                <span
                                  className="text-[9px] font-mono text-slate-600 dark:text-slate-300 font-semibold bg-slate-100 dark:bg-slate-800/90 px-1 py-0.2 rounded border border-slate-200 dark:border-slate-700/70 truncate shrink-0"
                                  title={`Registracija prikolice: ${v.activeTour.regPrikolice}`}
                                >
                                  + {v.activeTour.regPrikolice}
                                </span>
                              )}
                            </div>

                            {/* ROW 1, COL 2: Broj TL */}
                            <div className="flex justify-center shrink-0">
                              {v.hasActiveTour || v.activeTour ? (
                                <Badge className="text-[10px] bg-blue-600 hover:bg-blue-700 text-white font-mono font-bold px-2 py-0.5 h-5 shadow-sm shrink-0">
                                  TL #{(v.activeTour || {}).brojTl}
                                </Badge>
                              ) : v.lastBrojTl ? (
                                <span className="text-[9px] font-mono text-slate-400 font-medium shrink-0">
                                  TL #{v.lastBrojTl}
                                </span>
                              ) : (
                                <span className="text-[9px] font-mono text-slate-400 shrink-0">
                                  Bez ture
                                </span>
                              )}
                            </div>

                            {/* ROW 1, COL 3: Režim isporuke */}
                            <div className="flex justify-end items-center shrink-0">
                              {(() => {
                                const singleRezim = getSingleRezim(v.activeTour);
                                const zones = v.activeTour?.wmsZone || v.activeTour?.wmsZones || [];
                                const tooltipText =
                                  zones.length > 0
                                    ? `Režim: ${singleRezim} • WMS Zone: ${zones.join(", ")}`
                                    : `Režim: ${singleRezim}`;

                                return (
                                  <span
                                    className={`text-[9.5px] font-bold px-2 py-0.5 rounded border shadow-sm cursor-help transition-colors ${
                                      singleRezim === "Minus"
                                        ? "bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-950 dark:text-sky-300 dark:border-sky-800"
                                        : singleRezim === "Plus"
                                        ? "bg-teal-100 text-teal-800 border-teal-300 dark:bg-teal-950 dark:text-teal-300 dark:border-teal-800"
                                        : "bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
                                    }`}
                                    title={tooltipText}
                                  >
                                    {singleRezim}
                                  </span>
                                );
                              })()}
                            </div>

                            {/* ROW 2, COL 1: Ime vozača */}
                            <div
                              className="flex items-center gap-1.5 min-w-0 overflow-hidden"
                              title={`Vozač: ${v.driver || v.activeTour?.vozac || "Vozač nedefinisan"}`}
                            >
                              <span className="w-2 flex justify-center text-xs shrink-0 select-none">👨‍✈️</span>
                              <span className="font-semibold text-[11px] text-slate-800 dark:text-slate-200 truncate">
                                {v.driver || v.activeTour?.vozac || "Vozač nedefinisan"}
                              </span>
                            </div>

                            {/* ROW 2, COL 2: Mjesto kreiranja TL */}
                            <div className="flex justify-center shrink-0">
                              {v.activeTour?.mjestoIzdavanja || v.hubGroup || v.polaznoSkladiste ? (
                                <span
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9.5px] font-semibold bg-indigo-50/90 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/60 shrink-0"
                                  title={`Mjesto kreiranja TL: ${v.activeTour?.mjestoIzdavanja || v.hubGroup || v.polaznoSkladiste}`}
                                >
                                  <span className="text-[9px]">📍</span>
                                  <span>{v.activeTour?.mjestoIzdavanja || v.hubGroup || v.polaznoSkladiste}</span>
                                </span>
                              ) : (
                                <span />
                              )}
                            </div>

                            {/* ROW 2, COL 3: Model kamiona i kapacitet */}
                            <div className="flex justify-end items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 font-medium shrink-0 overflow-hidden">
                              <Truck className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate max-w-[85px] sm:max-w-[115px]" title={v.make || v.model || "Teretno vozilo"}>
                                {v.make || v.model || "Teretno vozilo"}
                              </span>
                              {v.paletteCapacity && (
                                <span className="text-[9px] font-mono text-slate-400 shrink-0">
                                  • {v.paletteCapacity}p
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Row 3: Tour Flow & Stops */}
                          {v.activeTour && (routeStops.length > 0 || vpjHierarchy.length > 0) && (
                            <>
                              {!isCardExpanded ? (
                                <div
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setExpandedVehicleTours((prev) => ({
                                      ...prev,
                                      [cardKey]: true,
                                    }));
                                  }}
                                  className="mt-1.5 p-1.5 rounded-lg bg-blue-50/50 dark:bg-blue-950/25 border border-blue-200/60 dark:border-blue-900/40 hover:border-blue-400 cursor-pointer transition-colors flex items-center justify-between gap-1.5"
                                  title="Klikni za prikaz detalja svih stanica i otpremnica"
                                >
                                  <div className="flex items-center flex-wrap gap-1 min-w-0 text-[10px] font-mono leading-none">
                                    <span className="inline-flex items-center gap-1 font-bold text-blue-900 dark:text-blue-200 bg-blue-100/80 dark:bg-blue-900/60 px-1.5 py-0.5 rounded">
                                      <span>🏢</span>
                                      <span>{v.activeTour.vpj || vpjHierarchy[0]?.vpjCode || 1000}</span>
                                    </span>

                                    {routeStops.map((st, sIdx) => (
                                      <React.Fragment key={sIdx}>
                                        <span className="text-slate-400 font-bold">&gt;</span>
                                        <span
                                          className={`px-1 py-0.5 rounded font-bold transition-all ${
                                            st.isFinished
                                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700"
                                              : st.isCurrent
                                              ? "bg-amber-100 text-amber-900 dark:bg-amber-950/80 dark:text-amber-200 border border-amber-300 dark:border-amber-700 animate-pulse"
                                              : "bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700"
                                          }`}
                                          title={`PJ ${st.mpjShort} ${st.naziv || ""} • ${st.palete} pal. (${
                                            st.isFinished ? "Istovareno" : st.isCurrent ? "Istovar u toku" : "Čeka istovar"
                                          })`}
                                        >
                                          {st.isFinished && <span className="mr-0.5 text-[8.5px]">✓</span>}
                                          {st.mpjShort}
                                        </span>
                                      </React.Fragment>
                                    ))}
                                  </div>

                                  <div className="shrink-0 flex items-center gap-1 text-[9px] text-blue-600 dark:text-blue-400 font-semibold pl-1">
                                    {v.activeTour.ukupnoPaleta > 0 && (
                                      <span className="hidden sm:inline font-mono">{v.activeTour.ukupnoPaleta} pal.</span>
                                    )}
                                    <ChevronDown className="w-3.5 h-3.5 text-blue-500" />
                                  </div>
                                </div>
                              ) : (
                                <div className="mt-1.5 rounded-lg bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/60 overflow-hidden text-[9.5px] animate-fadeIn">
                                  {vpjHierarchy.map((vg, vIdx) => (
                                    <div key={vIdx} className={vIdx > 0 ? "border-t border-blue-200/60 dark:border-blue-800/60" : ""}>
                                      <div
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setExpandedVehicleTours((prev) => ({
                                            ...prev,
                                            [cardKey]: false,
                                          }));
                                        }}
                                        className="flex items-center justify-between px-2 py-1 bg-blue-100/70 dark:bg-blue-900/50 font-bold text-blue-950 dark:text-blue-100 cursor-pointer hover:bg-blue-200/60 dark:hover:bg-blue-800/60 transition-colors"
                                        title="Klikni za sažimanje pregleda"
                                      >
                                        <div className="flex items-center gap-1.5 truncate">
                                          <span className="text-[10px]">🏢</span>
                                          <span className="font-mono text-[10px] text-blue-900 dark:text-blue-200">
                                            {vg.vpjCode} - {vg.vpjName}
                                          </span>
                                        </div>
                                        <div className="flex items-center gap-1.5 shrink-0">
                                          <span className="font-mono text-[9px] text-cyan-800 dark:text-cyan-200 font-bold px-1.5 py-0.2 rounded bg-white/70 dark:bg-slate-900/60 border border-blue-200/50 dark:border-blue-700/50">
                                            {vg.totalPallets.toFixed(vg.totalPallets % 1 === 0 ? 0 : 1)} pal.
                                          </span>
                                          <ChevronUp className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                                        </div>
                                      </div>

                                      <div className="p-1.5 space-y-1">
                                        {vg.mpjs.map((m, mIdx) => {
                                          const destStatus =
                                            destinationStatusMap.get(String(m.mpj)) ||
                                            destinationStatusMap.get(String(m.mpjShort)) ||
                                            { isFinished: false, isCurrent: false };
                                          const isFinished = destStatus.isFinished;
                                          const isCurrent = destStatus.isCurrent;

                                          return (
                                            <div
                                              key={mIdx}
                                              className={`flex items-start justify-between gap-1.5 px-2 py-1.5 rounded border transition-colors ${
                                                isFinished
                                                  ? "bg-emerald-50/70 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800/60"
                                                  : isCurrent
                                                  ? "bg-amber-50/70 border-amber-300 dark:bg-amber-950/40 dark:border-amber-800/60"
                                                  : "bg-white dark:bg-[#12141c] border-blue-100 dark:border-slate-800"
                                              }`}
                                            >
                                              <div className="min-w-0 flex-1">
                                                <div className="font-bold text-slate-800 dark:text-slate-100 truncate text-[10px] flex items-center gap-1.5">
                                                  {isFinished && (
                                                    <span className="text-emerald-700 dark:text-emerald-300 font-bold text-[8.5px] bg-emerald-100 dark:bg-emerald-900/60 px-1 py-0.2 rounded shrink-0">
                                                      ✓ Završeno
                                                    </span>
                                                  )}
                                                  {isCurrent && (
                                                    <span className="text-amber-700 dark:text-amber-300 font-bold text-[8.5px] bg-amber-100 dark:bg-amber-900/60 px-1 py-0.2 rounded shrink-0 animate-pulse">
                                                      Istovar
                                                    </span>
                                                  )}
                                                  <span className="truncate">PJ {m.mpjShort} {m.naziv}</span>
                                                </div>
                                                {m.plList.length > 0 && (
                                                  <div className="text-[9px] font-mono text-indigo-600 dark:text-indigo-400 font-semibold truncate mt-0.5">
                                                    {m.plList.map((pl) => `PL ${pl}`).join(", ")}
                                                  </div>
                                                )}
                                              </div>
                                              <div className="shrink-0 text-right">
                                                <span
                                                  className={`font-mono font-bold text-[9px] px-1 py-0.2 rounded border ${
                                                    isFinished
                                                      ? "text-emerald-700 dark:text-emerald-300 bg-emerald-100/60 dark:bg-emerald-900/40 border-emerald-200 dark:border-emerald-800"
                                                      : "text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border-blue-200/50 dark:border-blue-800/50"
                                                  }`}
                                                >
                                                  {m.palete.toFixed(m.palete % 1 === 0 ? 0 : 1)} pal.
                                                </span>
                                              </div>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </>
                          )}

                          {v.address && (
                            <div className="text-[9px] text-slate-400 dark:text-slate-500 truncate mt-1 flex items-center gap-1">
                              <MapPin className="w-2.5 h-2.5 shrink-0 opacity-70" />
                              <span className="truncate">{v.address}</span>
                            </div>
                          )}

                          {/* Row 4: Bottom row (Prati button, Tour Timelines, Speed badge) */}
                          <div className="mt-2 pt-1.5 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between gap-1.5">
                            <Button
                              size="xs"
                              variant="flat"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (onTrackVehicle) onTrackVehicle(v.registration || v.id);
                              }}
                              className={`h-5.5 px-2 text-[9.5px] font-bold rounded cursor-pointer transition-colors shrink-0 border ${
                                isTracked
                                  ? "bg-amber-500 text-black border-amber-600 shadow-sm"
                                  : "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40 hover:bg-amber-500 hover:text-black"
                              }`}
                              title="Zumiraj i prati vozilo i sve isporuke na mapi"
                            >
                              <Crosshair className="w-3 h-3 mr-1" />
                              {isTracked ? "Pratim" : "Prati"}
                            </Button>

                            {v.activeTour ? (
                              <div className="flex-1 flex items-center justify-center flex-wrap gap-x-2 gap-y-0.5 text-[9px] font-mono px-1.5 py-0.5 rounded bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900/50 min-w-0">
                                {v.activeTour.datumTl && (
                                  <span
                                    title={`Datum kreiranja TL: ${v.activeTour.datumTl}`}
                                    className="inline-flex items-center gap-0.5 shrink-0 text-slate-600 dark:text-slate-300"
                                  >
                                    <span className="text-slate-400 font-sans">TL:</span>
                                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                                      {formatCompactDateTime(v.activeTour.datumTl)}
                                    </span>
                                  </span>
                                )}

                                {(v.activeTour.zavrsetakUtovara || v.activeTour.pocetakUtovara) && (
                                  <span
                                    title={`Utovar: ${v.activeTour.pocetakUtovara || "?"} do ${v.activeTour.zavrsetakUtovara || "?"}`}
                                    className="inline-flex items-center gap-0.5 shrink-0 text-slate-600 dark:text-slate-300"
                                  >
                                    <span className="text-slate-400 font-sans">Utovar:</span>
                                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                                      {v.activeTour.pocetakUtovara &&
                                      v.activeTour.zavrsetakUtovara &&
                                      v.activeTour.pocetakUtovara !== v.activeTour.zavrsetakUtovara
                                        ? `${formatTimeOnly(v.activeTour.pocetakUtovara)}-${formatTimeOnly(v.activeTour.zavrsetakUtovara)}`
                                        : formatCompactDateTime(v.activeTour.zavrsetakUtovara || v.activeTour.pocetakUtovara)}
                                    </span>
                                  </span>
                                )}

                                {v.activeTour.pocetakDostave && (
                                  <span
                                    title={`Planirani početak dostave: ${v.activeTour.pocetakDostave}`}
                                    className="inline-flex items-center gap-0.5 shrink-0 text-slate-600 dark:text-slate-300"
                                  >
                                    <span className="text-slate-400 font-sans">Dostava:</span>
                                    <span className="font-semibold text-blue-700 dark:text-blue-300">
                                      {formatCompactDateTime(v.activeTour.pocetakDostave)}
                                    </span>
                                  </span>
                                )}
                              </div>
                            ) : (
                              <div className="flex-1" />
                            )}

                            <Badge
                              variant="outline"
                              className={`text-[9.5px] font-mono px-2 py-0.5 shrink-0 ${
                                isMoving
                                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300 font-bold"
                                  : isIdling
                                  ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-300"
                                  : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 border-slate-300"
                              }`}
                            >
                              {isMoving ? `${Math.round(v.speed)} km/h` : isIdling ? "U mjestu" : "Parkirano"}
                            </Badge>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer info bar */}
      <div className="p-2 border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-100/70 dark:bg-[#121318]/90 flex items-center justify-between text-[10px] text-slate-500 shrink-0">
        <span className="flex items-center gap-1">
          <span className={`w-1.5 h-1.5 rounded-full ${isVehiclesLive ? "bg-emerald-500" : "bg-amber-500"}`} />
          <span>{isVehiclesLive ? "Optimus GPS Uživo" : "Sinhronizacija u toku"}</span>
        </span>
        <button
          type="button"
          onClick={handleOpenSettings}
          className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline font-medium cursor-pointer"
          title="Optimus postavke sesije"
        >
          Postavke sesije
        </button>
      </div>
    </div>
  );
}

export default MapaFleetSidebar;
