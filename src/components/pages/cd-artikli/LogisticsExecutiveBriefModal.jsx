"use client";

import React, { useMemo } from "react";
import {
  X,
  Printer,
  FileText,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  Warehouse,
  Layers,
  Truck,
  ShieldAlert,
  Clock,
  Boxes,
  Sparkles,
} from "lucide-react";
import { formatEU } from "@/config/tables/cdArtikliTableConfig";

/**
 * Modalni izvršni sažetak za Kolegij Logistike (Executive Logistics Brief)
 * Proširen sa transportnom optimizacijom, WMS slottingom i analizom eliminacije rifuza
 */
export function LogisticsExecutiveBriefModal({
  isOpen,
  onClose,
  data = [],
  summary = null,
  dateFrom = "",
  dateTo = "",
}) {
  // Izračun agregatnih pokazatelja za kolegij
  const metrics = useMemo(() => {
    if (!data || !data.length) return null;

    let totalPrNbI = 0;
    let totalPrKol = 0;
    let totalPrPak = 0;
    let totalPal = 0;
    let totalPak = 0;
    let totalRif = 0;

    let cleanCount = 0;
    let anomalyCount = 0;

    // Režimi skladištenja
    let crossDockCount = 0;
    let rackPickCount = 0;
    let shelfPickCount = 0;
    let slowCount = 0;

    // Teretni profil (Volumetrija)
    let bulkyCount = 0;
    let heavyCount = 0;
    let balancedCount = 0;

    // WMS Slotting & Kapacitet
    let totalPickingSpots = 0;
    let totalBufferSpots = 0;
    let level0Count = 0;
    let level1_2Count = 0;
    let level3_5Count = 0;

    // Rifuz & MOQ analitika
    let rifuzAlarmCount = 0;
    let criticalRifuzCount = 0;
    let totalWastedHours = 0;
    let totalWastedCostKm = 0;

    // ABC-XYZ brojači
    const abcCounts = { A: 0, B: 0, C: 0 };
    const xyzCounts = { X: 0, Y: 0, Z: 0 };
    const matrixCounts = {};

    // Dobavljači sa najviše anomalija
    const supplierAnomalies = new Map();

    data.forEach((r) => {
      totalPrNbI += Number(r.PrNbI || 0);
      totalPrKol += Number(r.PrKol || 0);
      totalPrPak += Number(r.PrPak !== undefined ? r.PrPak : (r.KolTP > 0 ? r.PrKol / r.KolTP : 0));
      totalPal += Number(r.BrojPaleta || 0);
      totalPak += Number(r.BrojPaketa || 0);
      totalRif += Number(r.BrojRifuzno || 0);

      const hasAnomaly = r.logisticsConsistency
        ? (r.logisticsConsistency.isMissingData || r.logisticsConsistency.isWeightMismatch || r.logisticsConsistency.isRatioAnomaly)
        : r.hasLogisticsAnomaly;
      if (hasAnomaly) {
        anomalyCount++;
        const supKey = `${r.DobavljacSifra || "N/A"} - ${r.DobavljacNaziv || "Nepoznat dobavljač"}`;
        supplierAnomalies.set(supKey, (supplierAnomalies.get(supKey) || 0) + 1);
      } else {
        cleanCount++;
      }

      // Režimi
      const code = r.storageRecommendation?.code;
      if (code === "CROSS_DOCK") crossDockCount++;
      else if (code === "SHELF_PICK") shelfPickCount++;
      else if (code === "SLOW") slowCount++;
      else rackPickCount++;

      // Teretni profil
      const cargoCode = r.cargoProfile?.code;
      if (cargoCode === "BULKY") bulkyCount++;
      else if (cargoCode === "HEAVY" || cargoCode === "HEAVY_PACKAGE" || cargoCode === "OVERWEIGHT_PALLET" || cargoCode === "OVERWEIGHT_BOTH") heavyCount++;
      else balancedCount++;

      // WMS Slotting
      const slot = r.palletCapacity;
      if (slot) {
        totalPickingSpots += slot.pickingSpots || 0;
        totalBufferSpots += slot.bufferSpots || 0;
        if (slot.rackLevelCode === "L0") level0Count++;
        else if (slot.rackLevelCode === "L3_5") level3_5Count++;
        else level1_2Count++;
      }

      // Rifuz & MOQ
      const rif = r.rifuzAnalytics;
      if (rif) {
        if (rif.hasRifuzAlarm) rifuzAlarmCount++;
        if (rif.isCriticalRifuz) criticalRifuzCount++;
        totalWastedHours += rif.hoursSavedAnnual || 0;
        totalWastedCostKm += rif.costSavedKm || 0;
      }

      // ABC-XYZ
      if (r.abcClass) abcCounts[r.abcClass] = (abcCounts[r.abcClass] || 0) + 1;
      if (r.xyzClass) xyzCounts[r.xyzClass] = (xyzCounts[r.xyzClass] || 0) + 1;
      if (r.abcXyz) matrixCounts[r.abcXyz] = (matrixCounts[r.abcXyz] || 0) + 1;
    });

    const totalArticles = data.length;
    const cleanRate = totalArticles > 0 ? (cleanCount / totalArticles) * 100 : 0;

    const totalUnits = totalPal + totalPak + totalRif;
    const palPct = totalUnits > 0 ? (totalPal / totalUnits) * 100 : 0;
    const pakPct = totalUnits > 0 ? (totalPak / totalUnits) * 100 : 0;
    const rifPct = totalUnits > 0 ? (totalRif / totalUnits) * 100 : 0;

    const totalTruckloads = totalPal > 0 ? totalPal / 33 : 0;
    const totalPalletSpots = totalPickingSpots + totalBufferSpots;

    // Top 5 dobavljača po anomalijama
    const topAnomalySuppliers = Array.from(supplierAnomalies.entries())
      .map(([supplier, count]) => ({ supplier, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      totalArticles,
      totalPrNbI,
      totalPrKol,
      totalPrPak,
      totalPal,
      totalPak,
      totalRif,
      cleanCount,
      anomalyCount,
      cleanRate,
      palPct,
      pakPct,
      rifPct,
      crossDockCount,
      rackPickCount,
      shelfPickCount,
      slowCount,
      bulkyCount,
      heavyCount,
      balancedCount,
      totalTruckloads,
      totalPickingSpots,
      totalBufferSpots,
      totalPalletSpots,
      level0Count,
      level1_2Count,
      level3_5Count,
      rifuzAlarmCount,
      criticalRifuzCount,
      totalWastedHours,
      totalWastedCostKm,
      abcCounts,
      xyzCounts,
      matrixCounts,
      topAnomalySuppliers,
    };
  }, [data]);

  if (!isOpen || !metrics) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-150">
      <div className="bg-white dark:bg-[#0E0E12] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cyan-600/10 text-cyan-600 dark:text-cyan-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-tight">
                Izvršni Logistički Izvještaj za Kolegij Uprave
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Period: {dateFrom || "Zadnjih 365 dana"} do {dateTo || "Danas"} • Centralna Distribucija (CD) Logistika Apex
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer transition-colors"
            >
              <Printer className="w-3.5 h-3.5" /> Štampaj
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-700 dark:text-slate-300">
          {/* 1. Glavni operativni brojevi */}
          <div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-cyan-600" />
              1. Ključni Operativni Pokazatelji (Protok sa CD-a)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-500 block font-medium">Aktivnih Artikala na CD</span>
                <span className="text-lg font-bold text-slate-900 dark:text-slate-100 font-mono">
                  {formatEU(metrics.totalArticles, 0)}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">sa realizovanim izlazom</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-500 block font-medium">Finansijski Izlaz (KM)</span>
                <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                  {formatEU(Math.round(metrics.totalPrNbI), 0)} KM
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">nabavna vrijednost</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-500 block font-medium">Fizički Protok (Paleta)</span>
                <span className="text-lg font-bold text-blue-600 dark:text-blue-400 font-mono">
                  {formatEU(Math.round(metrics.totalPal), 0)} PAL
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  ≈ {metrics.totalTruckloads.toFixed(0)} šlepera (33 pal)
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-500 block font-medium">Fizički Protok (Paketa)</span>
                <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400 font-mono">
                  {formatEU(Math.round(metrics.totalPak), 0)} PAK
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">komisionirano u paketima</span>
              </div>
            </div>
          </div>

          {/* 2. Komercijalni Alarm & Eliminacija Rifuznog Komisioniranja (NOVO) */}
          <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/20">
            <h3 className="font-bold text-amber-950 dark:text-amber-200 text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
              2. Komercijalni Fokus: Eliminacija Komadnog / Rifuznog Komisioniranja
            </h3>
            <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
              Poslovnice često naručuju pojedinačne komade ispod standardnog transportnog paketa, što višestruko usporava rad u skladištu, oštećuje robu i uzrokuje manjkove.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center mb-3">
              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-200/80 dark:border-amber-900/40">
                <span className="text-[10px] text-slate-500 block">ARTIKLI SA RIFUZ ALARMOM</span>
                <span className="text-base font-bold text-amber-700 dark:text-amber-400 font-mono">
                  {formatEU(metrics.rifuzAlarmCount, 0)}
                </span>
                <span className="text-[9.5px] text-slate-400">od kojih {metrics.criticalRifuzCount} kritičnih</span>
              </div>

              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-200/80 dark:border-amber-900/40">
                <span className="text-[10px] text-slate-500 block">UKUPNO RIFUZNIH KOMADA</span>
                <span className="text-base font-bold text-slate-900 dark:text-slate-100 font-mono">
                  {formatEU(metrics.totalRif, 0)}
                </span>
                <span className="text-[9.5px] text-slate-400">komada van paketa</span>
              </div>

              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-200/80 dark:border-amber-900/40">
                <span className="text-[10px] text-slate-500 block">GUBITAK RADNIH SATI</span>
                <span className="text-base font-bold text-rose-600 dark:text-rose-400 font-mono">
                  {formatEU(Math.round(metrics.totalWastedHours), 0)} h
                </span>
                <span className="text-[9.5px] text-slate-400">radnih sati skladišta/god</span>
              </div>

              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-200/80 dark:border-amber-900/40">
                <span className="text-[10px] text-slate-500 block">POTENCIJALNA UŠTEDA</span>
                <span className="text-base font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                  {formatEU(Math.round(metrics.totalWastedCostKm), 0)} KM
                </span>
                <span className="text-[9.5px] text-slate-400">direktna novčana ušteda</span>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-white/80 dark:bg-slate-900/60 border border-amber-200/60 dark:border-amber-900/40 text-[11px] text-amber-950 dark:text-amber-200 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                <strong>Zaključak za Kolegij:</strong> Uvođenjem obaveznog MOQ-a (Minimal Order Quantity = 1 TP) za <strong>{metrics.rifuzAlarmCount}</strong> detektovanih artikala, logistika trenutno oslobađa <strong>{formatEU(Math.round(metrics.totalWastedHours), 0)} radnih sati</strong> godišnje i smanjuje oštećenja ambalaže za više od 40%.
              </span>
            </div>
          </div>

          {/* 3. WMS Slotting & Skladišni Kapacitet (NOVO) */}
          <div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <Warehouse className="w-4 h-4 text-indigo-600" />
              3. WMS Slotting & Potrebna Paletna Mjesta u CD Skladištu
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/40 dark:bg-rose-950/20">
                <span className="font-bold text-rose-900 dark:text-rose-300 block mb-1">
                  Nivo 0 (Picking Tunel - Prizemlje)
                </span>
                <span className="text-xl font-bold font-mono text-rose-700 dark:text-rose-400">
                  {formatEU(metrics.level0Count, 0)} artikala
                </span>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-1">
                  Artikli sa najbržim fizičkim obrtom i visokim brojem ručnih zahvata.
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-blue-200 dark:border-blue-900/50 bg-blue-50/40 dark:bg-blue-950/20">
                <span className="font-bold text-blue-900 dark:text-blue-300 block mb-1">
                  Nivo 1 - 2 (Redovni Picking Regali)
                </span>
                <span className="text-xl font-bold font-mono text-blue-700 dark:text-blue-400">
                  {formatEU(metrics.level1_2Count, 0)} artikala
                </span>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-1">
                  Standardna komisionarska etaža za umjereni paketni obrt.
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40">
                <span className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                  Nivo 3 - 5 (Visoki Tampon Regali)
                </span>
                <span className="text-xl font-bold font-mono text-slate-700 dark:text-slate-300">
                  {formatEU(metrics.level3_5Count, 0)} artikala
                </span>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-1">
                  Sporoobrtni asortiman i sigurnosna zaliha za dopunu picking fronta.
                </p>
              </div>
            </div>

            <div className="mt-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400">
                Ukupno potrebnih paletnih lokacija za trenutni asortiman:
              </span>
              <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                {formatEU(metrics.totalPalletSpots, 0)} mjesta ({formatEU(metrics.totalPickingSpots, 0)} picking front + {formatEU(metrics.totalBufferSpots, 0)} tampon)
              </span>
            </div>
          </div>

          {/* 4. Transportna Optimizacija & Teretni Profil */}
          <div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-blue-600" />
              4. Optimizacija Transporta & Teretni Profil (Volumetrija)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl border border-sky-200 dark:border-sky-900/50 bg-sky-50/40 dark:bg-sky-950/20">
                <span className="font-bold text-sky-900 dark:text-sky-300 block mb-1">
                  Voluminozni Teret (&quot;Vožnja Zraka&quot;)
                </span>
                <span className="text-xl font-bold font-mono text-sky-700 dark:text-sky-400">
                  {formatEU(metrics.bulkyCount, 0)} artikala
                </span>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-1">
                  Masa &lt; 280 kg/pal. Šleper popunjava kubikažu uz malu tonažu. Predložiti slaganje u visinu ili konsolidaciju.
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-purple-200 dark:border-purple-900/50 bg-purple-50/40 dark:bg-purple-950/20">
                <span className="font-bold text-purple-900 dark:text-purple-300 block mb-1">
                  Teški / Gusti Teret
                </span>
                <span className="text-xl font-bold font-mono text-purple-700 dark:text-purple-400">
                  {formatEU(metrics.heavyCount, 0)} artikala
                </span>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-1">
                  Masa &gt; 700 kg/pal. Kamion dostiže 24t nosivost prije volumena.
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/20">
                <span className="font-bold text-emerald-900 dark:text-emerald-300 block mb-1">
                  Optimalan Teretni Balans
                </span>
                <span className="text-xl font-bold font-mono text-emerald-700 dark:text-emerald-400">
                  {formatEU(metrics.balancedCount, 0)} artikala
                </span>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-1">
                  280 - 700 kg/pal. Uravnotežena iskoristivost nosivosti i volumena šlepera.
                </p>
              </div>
            </div>
          </div>

          {/* 5. Zdravlje matičnih logističkih podataka & Top dužnici */}
          <div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
              5. Kvalitet Matičnih Logističkih Podataka (WMS Health)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Urednost matičnih podataka:</span>
                  <span className="text-base font-bold font-mono text-emerald-600 dark:text-emerald-400">
                    {metrics.cleanRate.toFixed(1)}%
                  </span>
                </div>
                <div className="h-2.5 w-full bg-amber-500/20 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${metrics.cleanRate}%` }}
                    className="h-full bg-emerald-500 rounded-full"
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                  <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {formatEU(metrics.cleanCount, 0)} urednih
                  </span>
                  <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
                    <AlertTriangle className="w-3.5 h-3.5" /> {formatEU(metrics.anomalyCount, 0)} anomalija / nepotpuno
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200 dark:border-slate-800">
                  Anomalije obuhvataju artikle bez dimenzija, neslaganja težina palete u odnosu na paket, te pakete teže od 35 kg.
                </p>
              </div>

              {/* Top 5 dobavljača po greškama */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
                <span className="font-semibold text-slate-900 dark:text-slate-100 block mb-2 text-[11px]">
                  TOP 5 DOBAVLJAČA SA NAJVIŠE ANOMALIJA (ZA DOPUNU MATIČNIH):
                </span>
                {metrics.topAnomalySuppliers.length === 0 ? (
                  <p className="text-slate-400">Nema evidentiranih anomalija kod dobavljača.</p>
                ) : (
                  <div className="space-y-1.5">
                    {metrics.topAnomalySuppliers.map((s, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between text-[11px] p-1.5 rounded bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800"
                      >
                        <span className="truncate pr-2 font-medium text-slate-800 dark:text-slate-200" title={s.supplier}>
                          {idx + 1}. {s.supplier}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-amber-500/15 text-amber-800 dark:text-amber-300 shrink-0">
                          {s.count} artikala
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between shrink-0">
          <span className="text-xs text-slate-500">
            Pripremljeno za Kolegij Uprave i Menadžment Logistike Apex
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold hover:bg-slate-800 dark:hover:bg-white transition-colors cursor-pointer"
          >
            Zatvori Izvještaj
          </button>
        </div>
      </div>
    </div>
  );
}
