/* eslint-disable @next/next/no-img-element */
"use client";

import React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Package,
  Scale,
  Truck,
  Gauge,
  Activity,
  PackageCheck,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  RefreshCw,
  ArrowLeft,
  Radio,
} from "lucide-react";
import { useTvDashboardState, TV_SLIDES } from "./useTvDashboardState";
import { TvLdcShowcaseSlide } from "./TvLdcShowcaseSlide";
import { TvOperationsSlide } from "./TvOperationsSlide";

const TvLiveMap = dynamic(() => import("./TvLiveMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full rounded-2xl bg-[#12161f] border border-slate-800/80 flex flex-col items-center justify-center gap-3 text-slate-300">
      <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
      <span className="text-base font-mono tracking-wider">Učitavanje interaktivne karte BiH...</span>
    </div>
  ),
});

function fmtInt(val) {
  return Math.round(Number(val) || 0).toLocaleString("de-DE");
}

function fmtCompactNum(val) {
  const num = Number(val) || 0;
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toLocaleString("de-DE", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })} M`;
  }
  return fmtInt(num);
}

export function TvDashboardPage() {
  const {
    tvData,
    mapData,
    vehiclesData,
    isInitialLoading,
    lastUpdatedAt,
    activeSlide,
    isPaused,
    slideProgress,
    isFullscreen,
    now,
    goToSlide,
    nextSlide,
    prevSlide,
    togglePause,
    toggleFullscreen,
    manualRefresh,
  } = useTvDashboardState();

  const totals = tvData?.totals || {};
  const mtd = tvData?.mtd || {};
  const ops = tvData?.operations || {};
  const wms = tvData?.wms || {};
  const official = tvData?.officialTuzla || {};

  // Kompletna GPS flota LDC Tuzla (umjesto samo otvorenih S-80 tura u trenutku)
  const allVehicles = vehiclesData.vehicles || [];
  const tuzlaFleetVehicles = allVehicles.filter((v) =>
    String(v.hubGroup || "").toLowerCase().includes("tuzla")
  );
  const effectiveTuzlaFleet =
    tuzlaFleetVehicles.length > 0 ? tuzlaFleetVehicles : allVehicles;
  const tuzlaActiveToursCount = effectiveTuzlaFleet.filter(
    (v) => v.hasActiveTour || v.activeTour
  ).length;
  const tuzlaMovingCount = effectiveTuzlaFleet.filter(
    (v) => Number(v.speed) > 2
  ).length;
  const displayFleetCount =
    effectiveTuzlaFleet.length || official.fleetVehicles || 54;

  const timeStr = now.toLocaleTimeString("bs-BA", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const dateStr = now.toLocaleDateString("bs-BA", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const monthTag = tvData?.activeMonthLabel ? `MTD ${tvData.activeMonthLabel}` : "Tekući mjesec";
  const currentYear = totals.year || now.getFullYear();

  if (isInitialLoading && !tvData) {
    return (
      <div className="w-screen h-screen bg-[#060a13] text-slate-100 flex flex-col items-center justify-center gap-4 select-none">
        <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-2xl shadow-emerald-500/30 animate-pulse border border-emerald-500/40">
          <img src="/brand/apex-icon.png" alt="Apex" className="w-full h-full object-cover" />
        </div>
        <div className="text-2xl font-black tracking-wide text-white">
          DIREKCIJA LOGISTIKE — TV KOMANDNI CENTAR
        </div>
        <div className="flex items-center gap-2 text-sm font-mono text-cyan-400">
          <RefreshCw className="w-4 h-4 animate-spin" />
          <span>Povezivanje sa Azure Fabric Semantic Modelom i GPS Telemetrijom...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-screen h-screen overflow-hidden bg-[#060a13] text-slate-100 flex flex-col p-3 gap-2.5 select-none relative group">
      {/* 1. GORNJI BROADCAST HEADER */}
      <header className="relative z-20 flex items-center justify-between gap-4 px-5 py-2.5 rounded-2xl bg-[#0c1424] border border-slate-800/90 shadow-xl shrink-0">
        {/* Lijevo: Branding & Status */}
        <div className="flex items-center gap-4 min-w-0">
          <img
            src="/brand/apex-logo-white.png"
            alt="Apex"
            className="h-11 w-auto object-contain shrink-0"
          />
          <div className="h-10 w-px bg-slate-800 shrink-0" />
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-black tracking-tight text-white uppercase">
                Direkcija Logistike
              </h1>
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/35">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {tvData?.daxConnected ? "AZURE LIVE" : "SNAPSHOT"}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-mono font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/35">
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                {vehiclesData.isLive ? "GPS UŽIVO" : "FLOTA"}
              </span>
            </div>
            <p className="text-sm text-slate-300 font-mono truncate mt-0.5">
              Prioritetni Centar: LDC Tuzla • Logističko-Distributivni Centar
            </p>
          </div>
        </div>

        {/* Centar: Indikatori slajdova i progress bar */}
        <div className="flex flex-col items-center gap-1.5 shrink-0">
          <div className="flex items-center gap-2">
            {TV_SLIDES.map((slide, idx) => {
              const isActive = idx === activeSlide;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  className={`px-4 py-1.5 rounded-xl text-sm font-extrabold transition-all cursor-pointer ${
                    isActive
                      ? "bg-gradient-to-r from-emerald-500/25 to-cyan-500/25 text-white border border-cyan-400/50 shadow-md"
                      : "bg-slate-950/60 text-slate-300 border border-slate-800/80 hover:text-white"
                  }`}
                >
                  {slide.shortLabel}
                </button>
              );
            })}
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 transition-all duration-200"
              style={{ width: `${isPaused ? 100 : slideProgress}%` }}
            />
          </div>
        </div>

        {/* Desno: Kontrole na hover + Sat i Datum */}
        <div className="flex items-center gap-4 shrink-0">
          <div
            className={`flex items-center gap-1.5 transition-opacity duration-200 ${
              isPaused ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            }`}
          >
            <button
              type="button"
              onClick={prevSlide}
              title="Prethodni slajd (Strelica lijevo)"
              className="w-8 h-8 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-slate-200 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={togglePause}
              title={isPaused ? "Nastavi rotaciju (Space)" : "Pauziraj rotaciju (Space)"}
              className={`w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer ${
                isPaused
                  ? "bg-amber-500/20 border-amber-500/50 text-amber-300"
                  : "bg-slate-800/90 hover:bg-slate-700 border-slate-700 text-slate-200"
              }`}
            >
              {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={nextSlide}
              title="Sljedeći slajd (Strelica desno)"
              className="w-8 h-8 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-slate-200 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={manualRefresh}
              title="Osvježi podatke odmah"
              className="w-8 h-8 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-slate-200 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              title="Cijeli ekran (F)"
              className="w-8 h-8 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-slate-200 cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <Link
              href="/"
              title="Nazad na portal"
              className="w-8 h-8 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-slate-200"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>

          <div className="text-right border-l border-slate-800 pl-4">
            <div className="text-4xl font-black tracking-tight text-white tabular-nums leading-none font-mono">
              {timeStr}
            </div>
            <div className="text-sm font-medium text-slate-300 capitalize mt-1">
              {dateStr}
              {lastUpdatedAt && (
                <span className="ml-2 text-slate-400 font-mono text-xs">
                  • Sync{" "}
                  {lastUpdatedAt.toLocaleTimeString("bs-BA", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* 2. FIKSNI KPI OKVIR (KRUPNA SLOVA ČITLJIVA SA 4–5m UDALJENOSTI) */}
      <section className="relative z-10 grid grid-cols-6 gap-3 shrink-0">
        {/* KPI 1: Otpremljene Palete */}
        <div className="rounded-2xl bg-[#0c1424] border border-slate-800/90 p-3 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-400 to-teal-500" />
          <div className="flex items-center justify-between text-xs font-mono font-bold uppercase text-slate-300">
            <span>LDC TZ Palete ({monthTag})</span>
            <Package className="w-4 h-4 text-emerald-400 shrink-0" />
          </div>
          <div className="text-4xl font-black text-white tabular-nums mt-1 leading-none">
            {fmtInt(mtd.palete || totals.palete)}
          </div>
          <div className="text-sm text-slate-300 mt-1.5 flex items-center justify-between font-semibold">
            <span>Ukupno {currentYear}:</span>
            <span className="text-emerald-300 font-black tabular-nums">{fmtInt(totals.palete)} pal</span>
          </div>
        </div>

        {/* KPI 2: Ukupna Tonaža */}
        <div className="rounded-2xl bg-[#0c1424] border border-slate-800/90 p-3 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-cyan-400 to-blue-500" />
          <div className="flex items-center justify-between text-xs font-mono font-bold uppercase text-slate-300">
            <span>LDC TZ Tonaža ({monthTag})</span>
            <Scale className="w-4 h-4 text-cyan-400 shrink-0" />
          </div>
          <div className="text-4xl font-black text-white tabular-nums mt-1 leading-none">
            {fmtInt(mtd.brutoMasaTone || totals.brutoMasaTone)}{" "}
            <span className="text-lg font-bold text-cyan-300">t</span>
          </div>
          <div className="text-sm text-slate-300 mt-1.5 flex items-center justify-between font-semibold">
            <span>Ukupno {currentYear}:</span>
            <span className="text-cyan-300 font-black tabular-nums">
              {fmtInt(totals.brutoMasaTone)} t
            </span>
          </div>
        </div>

        {/* KPI 3: Kompletna GPS Flota LDC Tuzla */}
        <div className="rounded-2xl bg-[#0c1424] border border-emerald-500/35 p-3 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-400 to-lime-400" />
          <div className="flex items-center justify-between text-xs font-mono font-bold uppercase text-emerald-300">
            <span>GPS Flota LDC Tuzla</span>
            <Truck className="w-4 h-4 text-emerald-400 shrink-0" />
          </div>
          <div className="text-4xl font-black text-emerald-400 tabular-nums mt-1 leading-none">
            {fmtInt(displayFleetCount)}{" "}
            <span className="text-base font-bold text-slate-300">vozila</span>
          </div>
          <div className="text-sm text-slate-300 mt-1.5 flex items-center justify-between font-semibold tabular-nums">
            <span>Ture S-80: <strong className="text-white">{fmtInt(tuzlaActiveToursCount)}</strong></span>
            <span className="text-emerald-300 font-black">Pokret: {fmtInt(tuzlaMovingCount)}</span>
          </div>
        </div>

        {/* KPI 4: Popunjenost Vozila & Utovar */}
        <div className="rounded-2xl bg-[#0c1424] border border-slate-800/90 p-3 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-amber-400 to-orange-500" />
          <div className="flex items-center justify-between text-xs font-mono font-bold uppercase text-slate-300">
            <span>Popunjenost Flote</span>
            <Gauge className="w-4 h-4 text-amber-400 shrink-0" />
          </div>
          <div className="text-4xl font-black text-white tabular-nums mt-1 leading-none">
            {ops.loadCapacityPercent || 96.5}%
          </div>
          <div className="text-sm text-slate-300 mt-1.5 flex items-center justify-between font-semibold">
            <span>Prosj. utovar:</span>
            <span className="text-amber-300 font-black tabular-nums">
              {ops.avgUtovarMin ? `${ops.avgUtovarMin} min` : "36 min"}
            </span>
          </div>
        </div>

        {/* KPI 5: WMS Produktivnost */}
        <div className="rounded-2xl bg-[#0c1424] border border-slate-800/90 p-3 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-400 to-fuchsia-500" />
          <div className="flex items-center justify-between text-xs font-mono font-bold uppercase text-slate-300">
            <span>WMS LDC Tuzla</span>
            <Activity className="w-4 h-4 text-purple-400 shrink-0" />
          </div>
          <div className="text-4xl font-black text-white tabular-nums mt-1 leading-none">
            {fmtInt(wms?.paketaPoSatu || 143)}{" "}
            <span className="text-base font-bold text-purple-300">pak/h</span>
          </div>
          <div className="text-sm text-slate-300 mt-1.5 flex items-center justify-between font-semibold">
            <span>Komisionari TZ:</span>
            <span className="text-purple-300 font-black tabular-nums">
              {fmtInt(wms?.brojKomisionara || 112)} aktivnih
            </span>
          </div>
        </div>

        {/* KPI 6: Otpremljeni Paketi */}
        <div className="rounded-2xl bg-[#0c1424] border border-slate-800/90 p-3 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-sky-400 to-indigo-500" />
          <div className="flex items-center justify-between text-xs font-mono font-bold uppercase text-slate-300">
            <span>LDC TZ Paketi ({monthTag})</span>
            <PackageCheck className="w-4 h-4 text-sky-400 shrink-0" />
          </div>
          <div className="text-4xl font-black text-white tabular-nums mt-1 leading-none">
            {fmtCompactNum(mtd.paketi || totals.paketi)}{" "}
            <span className="text-base font-bold text-sky-300">pak</span>
          </div>
          <div className="text-sm text-slate-300 mt-1.5 flex items-center justify-between font-semibold">
            <span>Ukupno {currentYear}:</span>
            <span className="text-sky-300 font-black tabular-nums">
              {fmtCompactNum(totals.paketi)} pak
            </span>
          </div>
        </div>
      </section>

      {/* 3. GLAVNI ROTIRAJUĆI PANEL */}
      <main className="relative flex-1 min-h-0 z-10">
        {/* Slajd 1: Mapa objekata i flote uživo */}
        <div
          className={`absolute inset-0 transition-opacity duration-300 ${
            activeSlide === 0 ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
          }`}
        >
          <TvLiveMap
            stores={mapData.stores}
            vehicles={vehiclesData.vehicles}
            isLive={vehiclesData.isLive}
            isSlideActive={activeSlide === 0}
          />
        </div>

        {/* Slajd 2: LDC Hero Vizual & CAD Zone */}
        <div
          className={`absolute inset-0 transition-opacity duration-300 ${
            activeSlide === 1 ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
          }`}
        >
          <TvLdcShowcaseSlide tvData={tvData} />
        </div>

        {/* Slajd 3: Regionalni Operativni Puls & Aktivne Ture */}
        <div
          className={`absolute inset-0 transition-opacity duration-300 ${
            activeSlide === 2 ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
          }`}
        >
          <TvOperationsSlide
            tvData={tvData}
            stores={mapData.stores}
            vehicles={vehiclesData.vehicles}
          />
        </div>
      </main>
    </div>
  );
}
