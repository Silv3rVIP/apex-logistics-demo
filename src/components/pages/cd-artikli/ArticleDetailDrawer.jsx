"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  X,
  Package,
  Layers,
  Truck,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Info,
  Warehouse,
  Scale,
  Sparkles,
  Sliders,
  RotateCcw,
  Calculator,
  ArrowRight,
  ShieldAlert,
  Clock,
  Boxes,
  HelpCircle,
} from "lucide-react";
import { formatEU } from "@/config/tables/cdArtikliTableConfig";
import { getWmsZone } from "@/config/wmsZones";
import { simulateWhatIfScenario } from "@/lib/cd-artikli-analytics";
import { toast } from "sonner";

/**
 * Bočni panel (Slide-over Drawer) za detaljan logistički, WMS i komercijalni pregled artikla
 * sa What-If simulatorom, kalkulatorom paletnih mjesta i eliminacijom rifuza
 */
export function ArticleDetailDrawer({ article, isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState("overview"); // "overview" | "slotting" | "moq" | "simulator"

  // What-If simulator lokalna stanja
  const initialTpNaPal = Number(article?.TpNaPal || 0);
  const initialKolTp = Number(article?.KolTP || 0);

  const [simTpNaPal, setSimTpNaPal] = useState(initialTpNaPal);
  const [simKolTp, setSimKolTp] = useState(initialKolTp);
  const [simRifuzReductionPct, setSimRifuzReductionPct] = useState(100);

  // Sinhronizacija stanja pri promjeni odabranog artikla
  useEffect(() => {
    if (article) {
      setSimTpNaPal(Number(article.TpNaPal || 0));
      setSimKolTp(Number(article.KolTP || 0));
      setSimRifuzReductionPct(100);
      // Ako artikal ima izražen rifuzni alarm, ponudi brzi uvid u komercijalu
    }
  }, [article]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        onClose?.();
      }
    }
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  // Proračun simulacije u realnom vremenu
  const simulation = useMemo(() => {
    if (!article) return null;
    return simulateWhatIfScenario(article, {
      simTpNaPal,
      simKolTp,
      simRifuzReductionPct,
    });
  }, [article, simTpNaPal, simKolTp, simRifuzReductionPct]);

  if (!isOpen || !article) return null;

  const zoneMeta = getWmsZone(article.WMSZona);
  const consistency = article.logisticsConsistency;
  const storageRec = article.storageRecommendation;
  const cargo = article.cargoProfile;
  const slotting = article.palletCapacity;
  const rifuz = article.rifuzAnalytics;

  const kolTp = Number(article.KolTP || 0);
  const tezinaTp = Number(article.TezinaTP || 0);
  const tpNaPal = Number(article.TpNaPal || 0);
  const tezinaPal = Number(article.TezinaPal || 0);
  const totalPcsOnPallet = kolTp > 0 && tpNaPal > 0 ? kolTp * tpNaPal : Number(article.ArUPal || 0);

  const palPct = Number(article.IzlazPaletno || 0);
  const pakPct = Number(article.IzlazPaketno || 0);
  const rifPct = Number(article.IzlazRifuzno || 0);

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} kopirano u clipboard!`);
  };

  // Kopiranje gotovog komercijalnog zahtjeva
  const copyCommercialRequest = () => {
    const text = `PREPORUKA ZA KOMERCIJALU & NABAVKU:
Artikal: [${article.ArtikalSifra}] ${article.ArtikalNaziv}
Dobavljač: [${article.DobavljacSifra}] ${article.DobavljacNaziv}
Logistički format: KOL_TP = ${kolTp} kom, TP_PAL = ${tpNaPal} pak

ANALIZA RIFUZA:
• Udio komadnih naloga: ${rifPct.toFixed(1)}% (${formatEU(article.PL_Rifuzno, 0)} linija / naloga)
• Ukupno raspakovano komada: ${formatEU(article.BrojRifuzno, 0)} kom
• Godišnji gubitak vremena skladišta: ${rifuz?.hoursSavedAnnual?.toFixed(1) || 0} radnih sati
• Trošak komadnog pickinga: cca ${formatEU(rifuz?.costSavedKm || 0, 0)} KM godišnje

PRIJEDLOG MJERA:
${rifuz?.recommendation || "Uvesti MOQ = 1 TP u ERP-u."}`;

    copyToClipboard(text, "Komercijalni dopis za MOQ");
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden select-none animate-in fade-in duration-200">
      {/* Zatamnjena pozadina */}
      <div
        className="absolute inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10 pointer-events-none">
        <div className="w-screen max-w-md sm:max-w-xl lg:max-w-2xl pointer-events-auto bg-white dark:bg-[#0E0E12] border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col h-full animate-in slide-in-from-right duration-250 ease-out">
          
          {/* Header */}
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 flex items-start justify-between gap-3 shrink-0">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 select-all">
                  {article.ArtikalSifra}
                </span>
                <span
                  className="px-2 py-0.5 rounded text-[10px] font-bold border"
                  style={{
                    backgroundColor: zoneMeta.color,
                    color: "#0f172a",
                    borderColor: zoneMeta.borderColor || zoneMeta.color,
                  }}
                  title={`WMS Zona: ${zoneMeta.opis || zoneMeta.fullName}`}
                >
                  Zona {article.WMSZona || "-"}
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-200/60 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300">
                  {article.RezimTransporta || "Ambijent"}
                </span>
                {article.abcXyz && (
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border shadow-sm ${
                      article.abcClass === "A"
                        ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30"
                        : article.abcClass === "B"
                        ? "bg-blue-500/15 text-blue-800 dark:text-blue-300 border-blue-500/30"
                        : "bg-slate-500/15 text-slate-800 dark:text-slate-300 border-slate-500/30"
                    }`}
                  >
                    Klasa {article.abcXyz}
                  </span>
                )}
                {cargo && cargo.code !== "NO_DATA" && (
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border shadow-sm ${cargo.badgeClass}`}>
                    {cargo.shortLabel || cargo.label}
                  </span>
                )}
              </div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2 select-all">
                {article.ArtikalNaziv}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                {article.DobavljacSifra} • {article.DobavljacNaziv}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Zatvori (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigacijski Tabovi */}
          <div className="flex items-center px-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121318] gap-1 overflow-x-auto whitespace-nowrap shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "overview"
                  ? "border-cyan-600 text-cyan-700 dark:text-cyan-400 font-bold"
                  : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>Pregled & Pasoš</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("slotting")}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "slotting"
                  ? "border-cyan-600 text-cyan-700 dark:text-cyan-400 font-bold"
                  : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <Warehouse className="w-3.5 h-3.5" />
              <span>WMS Slotting & Palete</span>
              {slotting && (
                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {slotting.rackLevelCode === "L0" ? "Tunel" : slotting.rackLevelCode === "L3_5" ? "Tampon" : "Regal"}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("moq")}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "moq"
                  ? "border-cyan-600 text-cyan-700 dark:text-cyan-400 font-bold"
                  : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Komercijala & MOQ</span>
              {rifuz?.hasRifuzAlarm && (
                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                  Alarm
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("simulator")}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "simulator"
                  ? "border-cyan-600 text-cyan-700 dark:text-cyan-400 font-bold"
                  : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <Sliders className="w-3.5 h-3.5 text-indigo-500" />
              <span className="text-indigo-600 dark:text-indigo-400 font-bold">What-If Simulator</span>
              <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-indigo-500/20 text-indigo-700 dark:text-indigo-300">
                PRO
              </span>
            </button>
          </div>

          {/* Sadržaj (Scrollable body) */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-xs text-slate-700 dark:text-slate-300 select-text">

            {/* TAB 1: PREGLED & PASOŠ */}
            {activeTab === "overview" && (
              <>
                {/* 1. Preporučeni režim skladištenja */}
                {storageRec && (
                  <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/30">
                    <div className="flex items-center gap-2 mb-1.5">
                      <Warehouse className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                      <span className="font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider text-[11px]">
                        Preporučeni Režim Skladištenja
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold border ${storageRec.badgeClass}`}>
                        {storageRec.regime}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                      {storageRec.description}
                    </p>
                  </div>
                )}

                {/* 2. Logistički Pasoš & Volumetrijski Profil */}
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121318] shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Scale className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span className="font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider text-[11px]">
                        Logistički Pasoš & Teretni Profil
                      </span>
                    </div>
                    {consistency?.hasMasterDataAnomaly ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                        <AlertTriangle className="w-3 h-3 text-amber-600" /> Kontrola matičnih podataka
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Matični podaci uredni
                      </span>
                    )}
                  </div>

                  {/* Upozorenja za matične podatke ako postoje */}
                  {consistency?.hasMasterDataAnomaly && (consistency.masterDataIssues?.length > 0 || consistency.issues?.length > 0) && (
                    <div className="mb-3 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/25 space-y-1">
                      {(consistency.masterDataIssues?.length > 0 ? consistency.masterDataIssues : consistency.issues).map((issue, idx) => (
                        <div key={idx} className="flex items-start gap-1.5 text-[11px] text-amber-900 dark:text-amber-200 font-medium">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                          <span>{issue}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Grid 4 dimenzije */}
                  <div className="grid grid-cols-2 gap-2.5 mb-3">
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">KOL_TP (Karton)</span>
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100 font-mono">
                        {kolTp > 0 ? `${formatEU(kolTp, 0)} kom` : "Nedostaje ⚠️"}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Težina TP (Karton)</span>
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100 font-mono">
                        {tezinaTp > 0 ? `${formatEU(tezinaTp, 1)} kg` : "Nedostaje ⚠️"}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">TP na PAL (Paleta)</span>
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100 font-mono">
                        {tpNaPal > 0 ? `${formatEU(tpNaPal, 0)} pak` : "Nedostaje ⚠️"}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Težina PAL (Paleta)</span>
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100 font-mono">
                        {tezinaPal > 0 ? `${formatEU(tezinaPal, 1)} kg` : "Nedostaje ⚠️"}
                      </span>
                    </div>
                  </div>

                  {/* Volumetrijski podaci i teretni profil */}
                  {cargo && cargo.code !== "NO_DATA" && (
                    <div className="p-2.5 rounded-lg bg-slate-50/80 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 space-y-2">
                      {/* Težinsko upozorenje ako postoji */}
                      {cargo.hasWeightWarning && cargo.weightWarnings?.length > 0 && (
                        <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/25 space-y-1 mb-1">
                          <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-amber-800 dark:text-amber-300">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            <span>Težinsko upozorenje (teretni profil):</span>
                          </div>
                          {cargo.weightWarnings.map((w, idx) => (
                            <p key={idx} className="text-[10px] text-amber-900 dark:text-amber-200 ml-5 font-medium">
                              • {w}
                            </p>
                          ))}
                        </div>
                      )}
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                          <Truck className="w-3.5 h-3.5 text-blue-500" />
                          <span>Volumetrijska iskorištenost nosivosti:</span>
                        </span>
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                          {cargo.weightUtilPct.toFixed(0)}% (od 1.000 kg)
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${
                            cargo.code === "BULKY"
                              ? "bg-sky-500"
                              : cargo.code === "HEAVY"
                              ? "bg-purple-600"
                              : "bg-emerald-500"
                          }`}
                          style={{ width: `${Math.min(100, cargo.weightUtilPct)}%` }}
                        />
                      </div>
                      <p className="text-[10.5px] text-slate-600 dark:text-slate-400 leading-tight">
                        {cargo.description}
                      </p>
                      <div className="pt-1.5 border-t border-slate-200/50 dark:border-slate-800 text-[10.5px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
                        <span>Godišnji tovarni volumen:</span>
                        <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                          {formatEU(article.BrojPaleta, 0)} paleta ≈ {cargo.annualTruckloads.toFixed(1)} šlepera (33 pal)
                        </span>
                      </div>
                    </div>
                  )}

                  {totalPcsOnPallet > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
                      <span>Ukupno komada na paleti:</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">
                        {formatEU(totalPcsOnPallet, 0)} kom
                      </span>
                    </div>
                  )}
                </div>

                {/* 3. Format otpreme prema MPJ */}
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121318] shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                      <span className="font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider text-[11px]">
                        Format Otpreme prema MPJ
                      </span>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-slate-500">
                      {formatEU(article.BrojPL, 0)} naloga
                    </span>
                  </div>

                  {/* Progress traka */}
                  <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex mb-2.5">
                    <div
                      style={{ width: `${palPct}%` }}
                      className="bg-blue-600 h-full"
                      title={`Paletno: ${palPct.toFixed(1)}%`}
                    />
                    <div
                      style={{ width: `${pakPct}%` }}
                      className="bg-indigo-500 h-full"
                      title={`Paketno: ${pakPct.toFixed(1)}%`}
                    />
                    <div
                      style={{ width: `${rifPct}%` }}
                      className="bg-amber-500 h-full"
                      title={`Rifuzno: ${rifPct.toFixed(1)}%`}
                    />
                  </div>

                  {/* Brojke i učešće */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 rounded-lg bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50">
                      <span className="text-[10px] text-blue-700 dark:text-blue-400 font-semibold block">PALETNO</span>
                      <span className="text-sm font-bold text-blue-900 dark:text-blue-200 font-mono">{palPct.toFixed(0)}%</span>
                      <span className="text-[10px] text-slate-500 block">{formatEU(article.BrojPaleta, 0)} pal</span>
                    </div>
                    <div className="p-2 rounded-lg bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50">
                      <span className="text-[10px] text-indigo-700 dark:text-indigo-400 font-semibold block">PAKETNO</span>
                      <span className="text-sm font-bold text-indigo-900 dark:text-indigo-200 font-mono">{pakPct.toFixed(0)}%</span>
                      <span className="text-[10px] text-slate-500 block">{formatEU(article.BrojPaketa, 0)} pak</span>
                    </div>
                    <div className="p-2 rounded-lg bg-amber-50/60 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/50">
                      <span className="text-[10px] text-amber-700 dark:text-amber-400 font-semibold block">RIFUZNO</span>
                      <span className="text-sm font-bold text-amber-900 dark:text-amber-200 font-mono">{rifPct.toFixed(0)}%</span>
                      <span className="text-[10px] text-slate-500 block">{formatEU(article.BrojRifuzno, 0)} kom</span>
                    </div>
                  </div>
                </div>

                {/* 4. Finansijski profil (365d) */}
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121318] shadow-sm">
                  <div className="flex items-center gap-2 mb-2.5">
                    <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider text-[11px]">
                      Prodaja & Finansijski Profil (365 Dana)
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 mb-3">
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Prodana Količina</span>
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100 font-mono">
                        {formatEU(article.PrKol, 0)} kom
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Vrijednost Izlaza (KM)</span>
                      <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                        {formatEU(article.PrNbI, 0)} KM
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Izlaz u Paketima (PrPak)</span>
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100 font-mono">
                        {formatEU(article.PrPak, 0)} TP
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Aktivnih Mjeseci</span>
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100 font-mono">
                        {article.BrojMjeseci || 0} / 12 mj
                      </span>
                    </div>
                  </div>

                  {/* Cijene i marže */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-4 gap-1.5 text-center text-[10.5px]">
                    <div>
                      <span className="text-slate-400 block text-[9.5px]">NbC</span>
                      <span className="font-bold font-mono text-slate-800 dark:text-slate-200">
                        {article.NbC > 0 ? formatEU(article.NbC, 2) : "-"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9.5px]">VpC</span>
                      <span className="font-bold font-mono text-slate-800 dark:text-slate-200">
                        {article.VpC > 0 ? formatEU(article.VpC, 2) : "-"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9.5px]">MpC</span>
                      <span className="font-bold font-mono text-slate-800 dark:text-slate-200">
                        {article.MpC > 0 ? formatEU(article.MpC, 2) : "-"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9.5px]">Marža</span>
                      <span className="font-bold font-mono text-emerald-600 dark:text-emerald-400">
                        {article.Marza ? `${formatEU(article.Marza * 100, 1)}%` : "-"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 5. Prošireni Matični Podaci & Deklaracija (dbo.Artikli) */}
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121318] shadow-sm">
                  <div className="flex items-center gap-2 mb-2.5">
                    <Info className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                    <span className="font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider text-[11px]">
                      Matični Podaci Artikla & Deklaracija
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3 text-[11px]">
                    <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Barkod (EAN)</span>
                      <span className="font-bold font-mono text-slate-800 dark:text-slate-200 select-all">
                        {article.BarCode || "-"}
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Jedinica Mjere (JMJ)</span>
                      <span className="font-bold font-mono text-slate-800 dark:text-slate-200">
                        {article.ArJmj || "-"}
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Tip Artikla</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {article.TipArtikla || "-"}
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Zemlja Porijekla</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {article.Porijeklo || "-"}
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Neto Masa</span>
                      <span className="font-bold font-mono text-slate-800 dark:text-slate-200">
                        {article.MasaNeto != null && article.MasaNeto > 0 ? `${formatEU(article.MasaNeto, 3)} kg` : "-"}
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Bruto Masa Komada</span>
                      <span className="font-bold font-mono text-slate-800 dark:text-slate-200">
                        {article.MasaBrutoArtikla != null && article.MasaBrutoArtikla > 0 ? `${formatEU(article.MasaBrutoArtikla, 3)} kg` : "-"}
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Prag Zaokruženja</span>
                      <span className="font-bold font-mono text-slate-800 dark:text-slate-200">
                        {article.PragZaokruzenja != null && article.PragZaokruzenja > 0 ? `${formatEU(article.PragZaokruzenja, 0)}%` : "-"}
                      </span>
                    </div>
                  </div>

                  {(article.Proizvodjac || article.Sastav) && (
                    <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                      {article.Proizvodjac && (
                        <div>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Proizvođač:</span>
                          <span className="text-slate-800 dark:text-slate-200 font-medium">
                            {article.Proizvodjac}
                          </span>
                        </div>
                      )}
                      {article.Sastav && (
                        <div>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Deklarisani Sastav:</span>
                          <span className="text-slate-800 dark:text-slate-200 font-medium">
                            {article.Sastav}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {(article.NazivOdjela || article.NazivGrupe) && (
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[10.5px] text-slate-500 dark:text-slate-400 flex items-center justify-between flex-wrap gap-1">
                      <span>Odjel: <strong className="text-slate-700 dark:text-slate-300">{article.NazivOdjela || "-"}</strong></span>
                      <span>Grupa: <strong className="text-slate-700 dark:text-slate-300">{article.NazivGrupe || "-"}</strong></span>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* TAB 2: WMS SLOTTING & PALETNA MJESTA */}
            {activeTab === "slotting" && slotting && (
              <div className="space-y-4">
                {/* Preporučeni nivo */}
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121318] shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                      <Warehouse className="w-4 h-4 text-cyan-600" />
                      WMS Regalni Slotting
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-md text-xs font-bold border ${slotting.badgeClass}`}>
                      {slotting.rackLevel}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                    {slotting.description}
                  </p>

                  {/* Vizuelna ilustracija nivoa regala */}
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      Struktura regalnih etaža (WMS profil artikla):
                    </span>
                    <div className="space-y-1.5 font-mono text-[10.5px]">
                      <div className={`p-1.5 rounded flex items-center justify-between border ${
                        slotting.rackLevelCode === "L3_5"
                          ? "bg-amber-500/15 border-amber-500/40 text-amber-900 dark:text-amber-200 font-bold"
                          : "bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-500"
                      }`}>
                        <span>Nivo 3 - 5: Visoki tampon regal (Viljuškar)</span>
                        <span>{slotting.rackLevelCode === "L3_5" ? "PREPORUČENO 🎯" : "Rezerva"}</span>
                      </div>
                      <div className={`p-1.5 rounded flex items-center justify-between border ${
                        slotting.rackLevelCode === "L1_2"
                          ? "bg-blue-500/15 border-blue-500/40 text-blue-900 dark:text-blue-200 font-bold"
                          : "bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-500"
                      }`}>
                        <span>Nivo 1 - 2: Srednji picking regal</span>
                        <span>{slotting.rackLevelCode === "L1_2" ? "PREPORUČENO 🎯" : "Standard"}</span>
                      </div>
                      <div className={`p-1.5 rounded flex items-center justify-between border ${
                        slotting.rackLevelCode === "L0"
                          ? "bg-rose-500/15 border-rose-500/40 text-rose-900 dark:text-rose-200 font-bold"
                          : "bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-500"
                      }`}>
                        <span>Nivo 0: Picking tunel / Podno komisioniranje</span>
                        <span>{slotting.rackLevelCode === "L0" ? "PREPORUČENO 🎯" : "Brzi hod"}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Kalkulator lokacija */}
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121318] shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <Calculator className="w-4 h-4 text-indigo-600" />
                    <span className="font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider text-[11px]">
                      Kalkulacija Potrebnih Paletnih Mjesta
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 text-center mb-3">
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] text-slate-500 block">DNEVNI PROTOK</span>
                      <span className="text-base font-bold text-slate-900 dark:text-slate-100 font-mono">
                        {slotting.dailyPallets.toFixed(2)}
                      </span>
                      <span className="text-[9.5px] text-slate-400">pal/dan</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] text-slate-500 block">SEDMIČNI PROTOK</span>
                      <span className="text-base font-bold text-slate-900 dark:text-slate-100 font-mono">
                        {slotting.weeklyPallets.toFixed(1)}
                      </span>
                      <span className="text-[9.5px] text-slate-400">pal/sedmično</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50">
                      <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold block">UKUPNO MJESTA</span>
                      <span className="text-base font-bold text-emerald-800 dark:text-emerald-200 font-mono">
                        {slotting.totalSpots}
                      </span>
                      <span className="text-[9.5px] text-slate-400">lokacija u CD</span>
                    </div>
                  </div>

                  {/* Raspodjela picking vs tampon */}
                  <div className="grid grid-cols-2 gap-2 text-center text-xs">
                    <div className="p-2 rounded-lg bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40">
                      <span className="text-[10px] text-blue-700 dark:text-blue-300 font-semibold block">
                        Picking front (Nivo 0/1)
                      </span>
                      <span className="text-sm font-bold text-blue-900 dark:text-blue-100 font-mono">
                        {slotting.pickingSpots} lok.
                      </span>
                      <span className="text-[9.5px] text-slate-500 block">stalno radno mjesto</span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                      <span className="text-[10px] text-slate-600 dark:text-slate-400 font-semibold block">
                        Tampon regali (Nivo 2-5)
                      </span>
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-200 font-mono">
                        {slotting.bufferSpots} lok.
                      </span>
                      <span className="text-[9.5px] text-slate-500 block">
                        sigurnosna zaliha ({slotting.safetyDays} dana)
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: KOMERCIJALA & ELIMINACIJA RIFUZA */}
            {activeTab === "moq" && rifuz && (
              <div className="space-y-4">
                {/* Alarm kartica */}
                <div className={`p-4 rounded-xl border ${
                  rifuz.isCriticalRifuz
                    ? "bg-rose-500/10 border-rose-500/30"
                    : rifuz.hasRifuzAlarm
                    ? "bg-amber-500/10 border-amber-500/30"
                    : "bg-emerald-500/10 border-emerald-500/30"
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className={`w-5 h-5 ${
                        rifuz.isCriticalRifuz ? "text-rose-600" : rifuz.hasRifuzAlarm ? "text-amber-600" : "text-emerald-600"
                      }`} />
                      <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                        {rifuz.actionLabel}
                      </span>
                    </div>
                    <span className="text-xs font-mono font-bold">
                      {rifPct.toFixed(1)}% naloga ispod paketa
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed mb-3">
                    {rifuz.recommendation}
                  </p>

                  <button
                    type="button"
                    onClick={copyCommercialRequest}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" /> Kopiraj zahtjev za Komercijalu / ERP
                  </button>
                </div>

                {/* Kvantifikacija troška rada komisionara */}
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121318] shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <Clock className="w-4 h-4 text-purple-600" />
                    <span className="font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider text-[11px]">
                      Kvantifikacija Troška Komadnog Komisioniranja
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] text-slate-500 block">IZGUBLJENI RADNI SATI</span>
                      <span className="text-lg font-bold text-rose-600 dark:text-rose-400 font-mono">
                        {rifuz.hoursSavedAnnual.toFixed(1)} h
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        godišnje na otvaranju kutija
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] text-slate-500 block">PROCJENA TROŠKA RADA</span>
                      <span className="text-lg font-bold text-slate-900 dark:text-slate-100 font-mono">
                        {formatEU(rifuz.costSavedKm, 0)} KM
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        direktan trošak radne snage
                      </span>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-600 dark:text-slate-400 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span>Broj pojedinačnih komada van paketa:</span>
                      <span className="font-bold font-mono text-slate-900 dark:text-slate-100">{formatEU(article.BrojRifuzno, 0)} kom</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Broj komisionarskih rifuznih zahvata:</span>
                      <span className="font-bold font-mono text-slate-900 dark:text-slate-100">{formatEU(article.PL_Rifuzno, 0)} naloga</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Standardni paket:</span>
                      <span className="font-bold font-mono text-indigo-600 dark:text-indigo-400">{kolTp} kom u kutiji</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: WHAT-IF LOGISTIČKI SIMULATOR */}
            {activeTab === "simulator" && simulation && (
              <div className="space-y-4 animate-in fade-in duration-200">
                {/* Kontrole simulatora */}
                <div className="p-4 rounded-xl border border-indigo-200 dark:border-indigo-900/50 bg-indigo-50/30 dark:bg-indigo-950/10 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <span className="font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider text-[11px]">
                        Parametri Simulacije Slaganja & Pakovanja
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSimTpNaPal(initialTpNaPal);
                        setSimKolTp(initialKolTp);
                        setSimRifuzReductionPct(100);
                        toast.info("Parametri vraćeni na stvarno stanje.");
                      }}
                      className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 font-semibold cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset
                    </button>
                  </div>

                  {/* 1. Klizač: TP na Paleti */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                        Broj transportnih paketa na paleti (TP na PAL):
                      </label>
                      <span className="font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400">
                        {simTpNaPal} pak <span className="text-[10px] text-slate-400 font-normal">({initialTpNaPal})</span>
                      </span>
                    </div>
                    <input
                      type="range"
                      min={Math.max(1, Math.floor(initialTpNaPal * 0.5))}
                      max={Math.max(20, Math.ceil(initialTpNaPal * 1.8))}
                      step={1}
                      value={simTpNaPal}
                      onChange={(e) => setSimTpNaPal(Number(e.target.value))}
                      className="w-full accent-indigo-600 cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg"
                    />
                    {/* Brza dugmad: +1 sloj, +10%, +20% */}
                    <div className="flex items-center gap-1.5 pt-1">
                      <span className="text-[10px] text-slate-400">Brze simulacije:</span>
                      <button
                        type="button"
                        onClick={() => setSimTpNaPal((prev) => Math.round(prev * 1.1))}
                        className="px-2 py-0.5 rounded text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        +10%
                      </button>
                      <button
                        type="button"
                        onClick={() => setSimTpNaPal((prev) => Math.round(prev * 1.2))}
                        className="px-2 py-0.5 rounded text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        +20%
                      </button>
                      <button
                        type="button"
                        onClick={() => setSimTpNaPal((prev) => prev + (initialTpNaPal > 20 ? 8 : 4))}
                        className="px-2 py-0.5 rounded text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        +1 Sloj
                      </button>
                    </div>
                  </div>

                  {/* 2. Klizač: Eliminacija rifuza */}
                  <div className="space-y-1.5 pt-2 border-t border-indigo-100 dark:border-indigo-900/40">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                        Eliminacija komadnog rifuza (Uvođenje MOQ):
                      </label>
                      <span className="font-mono text-sm font-bold text-emerald-600 dark:text-emerald-400">
                        {simRifuzReductionPct}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={10}
                      value={simRifuzReductionPct}
                      onChange={(e) => setSimRifuzReductionPct(Number(e.target.value))}
                      className="w-full accent-emerald-600 cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg"
                    />
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>0% (Bez promjene)</span>
                      <span>50% (Djelimičan MOQ)</span>
                      <span className="text-emerald-600 font-bold">100% (Potpuni MOQ)</span>
                    </div>
                  </div>
                </div>

                {/* Rezultati simulacije */}
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121318] shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      Rezultati Simulacije & Godišnje Uštede
                    </span>
                    {simulation.simulated.isOverweightRisk && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/15 text-rose-800 dark:text-rose-300 border border-rose-500/30">
                        ⚠️ Rizik preteške palete (&gt;1.200 kg)
                      </span>
                    )}
                  </div>

                  {/* Glavne uštede */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-center">
                    <div className="p-2.5 rounded-lg bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/60 dark:border-blue-900/50">
                      <span className="text-[10px] text-blue-700 dark:text-blue-300 font-semibold block">UŠTEDA PALETA</span>
                      <span className="text-base font-bold text-blue-900 dark:text-blue-100 font-mono">
                        {simulation.savings.deltaPaleta > 0 ? `-${formatEU(simulation.savings.deltaPaleta, 0)}` : `${formatEU(Math.abs(simulation.savings.deltaPaleta), 0)}`}
                      </span>
                      <span className="text-[9.5px] text-slate-500 block">paleta godišnje</span>
                    </div>

                    <div className="p-2.5 rounded-lg bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-900/50">
                      <span className="text-[10px] text-indigo-700 dark:text-indigo-300 font-semibold block">KAMIONSKE TURE</span>
                      <span className="text-base font-bold text-indigo-900 dark:text-indigo-100 font-mono">
                        {simulation.savings.deltaTruckloads > 0 ? `-${simulation.savings.deltaTruckloads.toFixed(1)}` : `${Math.abs(simulation.savings.deltaTruckloads).toFixed(1)}`}
                      </span>
                      <span className="text-[9.5px] text-slate-500 block">šlepera godišnje</span>
                    </div>

                    <div className="p-2.5 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/50 col-span-2 sm:col-span-1">
                      <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-semibold block">UŠTEDA SKLADIŠTA</span>
                      <span className="text-base font-bold text-emerald-900 dark:text-emerald-100 font-mono">
                        {simulation.savings.hoursSavedRifuz.toFixed(1)} h
                      </span>
                      <span className="text-[9.5px] text-slate-500 block">
                        ≈ {formatEU(simulation.savings.costSavedRifuzKm, 0)} KM
                      </span>
                    </div>
                  </div>

                  {/* Tabela poređenja Stanje vs Simulacija */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] space-y-1.5">
                    <div className="grid grid-cols-3 text-slate-400 font-semibold text-[10px] pb-1">
                      <span>Parametar</span>
                      <span className="text-center">Trenutno</span>
                      <span className="text-right">Simulirano</span>
                    </div>
                    <div className="grid grid-cols-3 border-b border-slate-100 dark:border-slate-800 py-1">
                      <span className="text-slate-600 dark:text-slate-400">TP na paleti:</span>
                      <span className="text-center font-mono font-bold">{simulation.original.tpNaPal} pak</span>
                      <span className="text-right font-mono font-bold text-indigo-600">{simulation.simulated.tpNaPal} pak</span>
                    </div>
                    <div className="grid grid-cols-3 border-b border-slate-100 dark:border-slate-800 py-1">
                      <span className="text-slate-600 dark:text-slate-400">Godišnje paleta:</span>
                      <span className="text-center font-mono font-bold">{formatEU(simulation.original.paleta, 0)}</span>
                      <span className="text-right font-mono font-bold text-indigo-600">{formatEU(simulation.simulated.paleta, 0)}</span>
                    </div>
                    <div className="grid grid-cols-3 py-1">
                      <span className="text-slate-600 dark:text-slate-400">Masa palete:</span>
                      <span className="text-center font-mono font-bold">{formatEU(simulation.original.tezinaPal, 1)} kg</span>
                      <span className={`text-right font-mono font-bold ${simulation.simulated.isOverweightRisk ? "text-rose-600" : "text-emerald-600"}`}>
                        {formatEU(simulation.simulated.tezinaPal, 1)} kg
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer akcije */}
          <div className="p-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                copyToClipboard(
                  `${article.ArtikalSifra} - ${article.ArtikalNaziv} (KOL_TP: ${kolTp}, TežinaTP: ${tezinaTp}kg, TP_PAL: ${tpNaPal}, TežinaPAL: ${tezinaPal}kg, Nivo: ${slotting?.rackLevel || "L1-2"})`,
                  "Logistički pasoš"
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer transition-colors"
            >
              <Copy className="w-3.5 h-3.5" /> Kopiraj podatke
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold hover:bg-slate-800 dark:hover:bg-white transition-colors cursor-pointer"
            >
              Zatvori
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
