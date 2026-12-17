"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Cpu,
  ShoppingBag,
  Truck,
  Layers,
  Clock,
  AlertTriangle,
  CheckCircle2,
  FilterX,
  Share2,
  Maximize2,
  Minimize2,
  RotateCcw,
  Plus,
  Minus,
  Sparkles,
  FileText,
  Boxes,
  HelpCircle,
  TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableActions, PageContainer } from "@/components/shared";
import { useShareableState } from "@/lib/use-shareable-state";
import { useRefresh } from "@/lib/refresh-context";
import { useFullscreenMode } from "@/lib/use-fullscreen-mode";
import {
  useDebouncedSearch,
  useShareAction,
  useHiddenColumnsSet,
} from "@/lib/use-analytical-helpers";
import { formatNumberEU, formatKM } from "@/lib/utils";
import { unpackFromColumnar } from "@/lib/tabular-pack";
import { SUPPLIERS_CONFIG } from "@/config/narucivanje-config";

const ORDERING_COLUMNS = [
  { key: "artikal", label: "Šifra" },
  { key: "nazivArtikla", label: "Naziv Artikla" },
  { key: "pakovanje", label: "Pakovanje" },
  { key: "zaliha", label: "Zaliha LDC" },
  { key: "runRate", label: "Dnevno (Run-rate)" },
  { key: "dos", label: "DOS" },
  { key: "deficitDate", label: "Datum Deficita" },
  { key: "algoritam", label: "Prijedlog (Kom)" },
  { key: "kolicina", label: "Naručeno (Kom)" },
  { key: "paketi", label: "Paketa" },
  { key: "palete", label: "Paleta" },
  { key: "cijena", label: "Cijena" },
  { key: "iznos", label: "Iznos (KM)" },
  { key: "status", label: "Hitnost" },
];

export function PametnoNarucivanjePage() {
  const { getParam, syncToUrl, copyShareLink } = useShareableState();
  const { refreshIndex } = useRefresh();

  // URL Stanja
  const [dobavljacID, setDobavljacID] = useState(() => getParam("dobavljac", "10042"));
  const [horizont, setHorizont] = useState(() => Number(getParam("horizont", "14")));
  const [promoLift, setPromoLift] = useState(() => Number(getParam("promoLift", "0")));
  const [leadTimeDodatak, setLeadTimeDodatak] = useState(() => Number(getParam("leadTimeDodatak", "0")));
  const [roundMode, setRoundMode] = useState(() => getParam("roundMode", "paket")); // "kom" | "paket" | "pallet"
  const [sortCol, setSortCol] = useState(() => getParam("sortCol", "ukupnaVrijednostKM"));
  const [sortDir, setSortDir] = useState(() => getParam("sortDir", "desc"));

  const { searchQuery, setSearchQuery, debouncedSearch, resetSearch } = useDebouncedSearch({
    initialValue: () => getParam("q", ""),
    syncToUrl,
  });
  const { isFullscreen, toggleFullscreen, setIsFullscreen } = useFullscreenMode();
  const { isCopied, handleShare } = useShareAction(copyShareLink);
  const { hiddenColumns, setHiddenColumns, toggleColumn } = useHiddenColumnsSet();

  // UI Stanja
  const [dobavljac, setDobavljac] = useState(null);
  const [items, setItems] = useState([]);
  const [editedQuantities, setEditedQuantities] = useState({}); // { [artikal]: number }
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [orderCreatedSuccess, setOrderCreatedSuccess] = useState(null); // broj narudžbenice

  // Dohvat podataka sa API-ja
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ format: "tabular" });
      params.set("dobavljac", dobavljacID);
      params.set("horizont", String(horizont));
      params.set("promoLift", String(promoLift));
      params.set("leadTimeDodatak", String(leadTimeDodatak));
      params.set("roundMode", roundMode);
      if (debouncedSearch) params.set("q", debouncedSearch);
      if (sortCol) params.set("sortCol", sortCol);
      if (sortDir) params.set("sortDir", sortDir);

      const res = await fetch(`/api/matrix/narucivanje?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setDobavljac(data.dobavljac);
        setItems(unpackFromColumnar(data.items || data.data || []));
        // Reset ručno editovanih količina pri promjeni dobavljača ili režima
        setEditedQuantities({});
      }
    } catch (err) {
      console.error("Greška pri dohvatu naručivanja:", err);
    } finally {
      setIsLoading(false);
    }
  }, [dobavljacID, horizont, promoLift, leadTimeDodatak, roundMode, debouncedSearch, sortCol, sortDir]);

  useEffect(() => {
    fetchData();
  }, [fetchData, refreshIndex]);

  // Izračun stvarnih efektivnih stavki uzimajući u obzir inline izmjene korisnika
  const effectiveItems = useMemo(() => {
    return items.map((it) => {
      const customQty = editedQuantities[it.artikal];
      const qty = customQty !== undefined ? customQty : it.korigovanaKolicinaKom;

      const komUPak = it.komadaUPaketu || 1;
      const komUPal = it.komadaUPaleti || 60;

      const brojPaketa = Math.ceil(qty / komUPak);
      const brojPaleta = Number((qty / komUPal).toFixed(2));
      const brutoMasaKg = Math.round(qty * (it.brutoTezinaKomadaKg || 1));
      const ukupnaVrijednostKM = Number((qty * it.nabavnaCijenaKM).toFixed(2));

      return {
        ...it,
        korigovanaKolicinaKom: qty,
        brojPaketa,
        brojPaleta,
        brutoMasaKg,
        ukupnaVrijednostKM,
      };
    });
  }, [items, editedQuantities]);

  // Izračun reaktivnog sažetka (Summary KPI)
  const effectiveSummary = useMemo(() => {
    let ukupnaVrijednostKM = 0;
    let ukupnoEuroPaleta = 0;
    let ukupnaTezinaKg = 0;
    let brojArtikalaNarudzbe = 0;

    effectiveItems.forEach((it) => {
      if (it.korigovanaKolicinaKom > 0) {
        ukupnaVrijednostKM += it.ukupnaVrijednostKM;
        ukupnoEuroPaleta += it.brojPaleta;
        ukupnaTezinaKg += it.brutoMasaKg;
        brojArtikalaNarudzbe++;
      }
    });

    const ftlPopunjenostPct = Number(((ukupnoEuroPaleta / 33) * 100).toFixed(1));
    const moqLimit = dobavljac?.minimalniIznosNarudzbeKM || 10000;
    const frankoLimit = dobavljac?.pragFrankoDostaveKM || 18000;
    const moqZadovoljen = ukupnaVrijednostKM >= moqLimit;
    const frankoZadovoljen = ukupnaVrijednostKM >= frankoLimit;
    const razlikaDoPunogSleperaPaleta = Number(Math.max(0, 33 - ukupnoEuroPaleta).toFixed(1));

    return {
      ukupnaVrijednostKM: Math.round(ukupnaVrijednostKM),
      brojArtikalaNarudzbe,
      ukupnoEuroPaleta: Number(ukupnoEuroPaleta.toFixed(1)),
      ukupnaTezinaTona: Number((ukupnaTezinaKg / 1000).toFixed(2)),
      ftlPopunjenostPct,
      moqZadovoljen,
      frankoZadovoljen,
      razlikaDoPunogSleperaPaleta,
      moqLimit,
      frankoLimit,
    };
  }, [effectiveItems, dobavljac]);

  // Rukovanje ručnom izmjenom količine u tabeli
  const handleQuantityChange = (artikalId, newQty) => {
    const val = Math.max(0, Number(newQty) || 0);
    setEditedQuantities((prev) => ({
      ...prev,
      [artikalId]: val,
    }));
  };

  const handleStepQuantity = (artikalId, stepAmount) => {
    const current = editedQuantities[artikalId] !== undefined
      ? editedQuantities[artikalId]
      : effectiveItems.find((it) => it.artikal === artikalId)?.korigovanaKolicinaKom || 0;

    handleQuantityChange(artikalId, current + stepAmount);
  };

  // Optimizacija na pun šleper (33 palete)
  const handleOptimizeToFullTruck = () => {
    if (effectiveSummary.razlikaDoPunogSleperaPaleta <= 0) return;

    const neededPallets = effectiveSummary.razlikaDoPunogSleperaPaleta;
    // Dopuni top 3 najprodavanija artikla
    const topArticles = [...effectiveItems]
      .sort((a, b) => b.prosjecnaDnevnaProdaja - a.prosjecnaDnevnaProdaja)
      .slice(0, 3);

    if (!topArticles.length) return;

    const palletsPerArt = Number((neededPallets / topArticles.length).toFixed(1));
    const newEdits = { ...editedQuantities };

    topArticles.forEach((art) => {
      const current = newEdits[art.artikal] !== undefined ? newEdits[art.artikal] : art.korigovanaKolicinaKom;
      const extraKom = Math.ceil(palletsPerArt * art.komadaUPaleti);
      newEdits[art.artikal] = current + extraKom;
    });

    setEditedQuantities(newEdits);
  };

  // Odobrenje narudžbenice
  const handleApproveOrder = async () => {
    try {
      const res = await fetch("/api/matrix/narucivanje", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dobavljacID,
          items: effectiveItems,
          summary: effectiveSummary,
          horizont,
          roundMode,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setOrderCreatedSuccess(data.orderNumber);
        setTimeout(() => setOrderCreatedSuccess(null), 8000);
      }
    } catch (err) {
      console.error("Greška pri kreiranju narudžbenice:", err);
    }
  };

  // Reset simulacije i filtera
  const handleResetFilters = () => {
    setHorizont(14);
    setPromoLift(0);
    setLeadTimeDodatak(0);
    setRoundMode("paket");
    resetSearch();
    setEditedQuantities({});
    syncToUrl({
      horizont: null,
      promoLift: null,
      leadTimeDodatak: null,
      roundMode: null,
      q: null,
    });
  };

  const hasActiveFilters = Boolean(
    horizont !== 14 ||
    promoLift !== 0 ||
    leadTimeDodatak !== 0 ||
    roundMode !== "paket" ||
    searchQuery ||
    Object.keys(editedQuantities).length > 0
  );

  // Export (dinamički uvoz tek pri kliku + standardno ime datoteke)
  const handleExportExcel = async () => {
    setIsExporting(true);
    try {
      const { exportPurchaseOrderToExcel } = await import("@/lib/narucivanje-export");
      exportPurchaseOrderToExcel({
        dobavljac,
        items: effectiveItems,
        summary: effectiveSummary,
        horizont,
        roundMode,
        fileName: `Pametno Naručivanje (${dobavljac?.nazivDobavljaca?.slice(0, 18) || dobavljacID}, ${horizont}d)`,
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPdf = async () => {
    const { exportPurchaseOrderPdf } = await import("@/lib/narucivanje-export");
    exportPurchaseOrderPdf({
      dobavljac,
      items: effectiveItems,
      summary: effectiveSummary,
      horizont,
      orderNumber: orderCreatedSuccess || "NAR-2026-10-DRAFT",
      fileName: `Pametno Naručivanje (${dobavljac?.nazivDobavljaca?.slice(0, 18) || dobavljacID})`,
    });
  };

  return (
    <PageContainer
      isFullscreen={isFullscreen}
      onExitFullscreen={() => setIsFullscreen(false)}
      scrollable={true}
      className="space-y-4 pb-6"
    >
      {/* Informacije o dobavljaču */}
      {dobavljac && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs shadow-sm">
          <div className="font-bold text-slate-800 dark:text-slate-200">{dobavljac.nazivDobavljaca}</div>
          <div className="text-[11px] text-slate-500 flex items-center gap-2">
            <span>Lead Time: <strong>{dobavljac.ugovoreniLeadTimeDani} dana</strong></span>
            <span>&bull;</span>
            <span>MOQ: <strong>{formatKM(dobavljac.minimalniIznosNarudzbeKM, 0)}</strong></span>
            <span>&bull;</span>
            <span>Franko: <strong>{formatKM(dobavljac.pragFrankoDostaveKM, 0)}</strong></span>
          </div>
        </div>
      )}

      {/* Potvrda o uspješnom kreiranju narudžbenice */}
      {orderCreatedSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 flex items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <div>
              <strong className="text-xs md:text-sm">Narudžbenica {orderCreatedSuccess} je uspješno generisana!</strong>
              <div className="text-xs opacity-90">Nalog je proslijeđen u robni ERP staging za uvoz u robno-materijalni sistem.</div>
            </div>
          </div>
          <Button size="sm" onClick={handleExportPdf} className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs flex items-center gap-1.5 shadow-sm">
            <FileText className="w-3.5 h-3.5" /> Preuzmi PDF
          </Button>
        </div>
      )}

      {/* 2. Mreža od 5 KPI kartica */}
      {effectiveSummary && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Kartica 1: Vrijednost Narudžbe (Plava) */}
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Vrijednost Narudžbe</span>
              <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-lg md:text-xl font-bold text-slate-900 dark:text-slate-100">
                {formatKM(effectiveSummary.ukupnaVrijednostKM, 0)}
              </div>
              <span className={`text-[11px] font-semibold flex items-center gap-1 mt-0.5 ${effectiveSummary.moqZadovoljen ? "text-emerald-600" : "text-rose-600"}`}>
                {effectiveSummary.moqZadovoljen ? "✓ MOQ prag zadovoljen" : `⚠ Ispod MOQ (${formatKM(effectiveSummary.moqLimit, 0)})`}
              </span>
            </div>
          </div>

          {/* Kartica 2: Broj Artikala (Cijan) */}
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Naručeno SKU</span>
              <div className="p-1.5 rounded-lg bg-cyan-50 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-400">
                <Boxes className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-lg md:text-xl font-bold text-slate-900 dark:text-slate-100">
                {effectiveSummary.brojArtikalaNarudzbe} <span className="text-xs font-normal text-slate-400">od {items.length}</span>
              </div>
              <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
                Aktivnih stavki u nalogu
              </span>
            </div>
          </div>

          {/* Kartica 3: Ukupna Težina (Ljubičasta) */}
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Bruto Masa</span>
              <div className="p-1.5 rounded-lg bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-lg md:text-xl font-bold text-slate-900 dark:text-slate-100">
                {effectiveSummary.ukupnaTezinaTona} <span className="text-xs font-normal text-slate-400">tona</span>
              </div>
              <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
                Max nosivost: 24.0 t
              </span>
            </div>
          </div>

          {/* Kartica 4: Broj Euro-Paleta (Amber) */}
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Euro-Palete</span>
              <div className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400">
                <Truck className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-lg md:text-xl font-bold text-slate-900 dark:text-slate-100">
                {effectiveSummary.ukupnoEuroPaleta} <span className="text-xs font-normal text-slate-400">pal.</span>
              </div>
              <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
                Kapacitet šlepera: 33 pal.
              </span>
            </div>
          </div>

          {/* Kartica 5: FTL Popunjenost Šlepera (Smaragdna) */}
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">FTL Šleper Index</span>
              <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-lg md:text-xl font-bold text-emerald-600 dark:text-emerald-400">
                {effectiveSummary.ftlPopunjenostPct}%
              </div>
              <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
                {effectiveSummary.ftlPopunjenostPct >= 96 && effectiveSummary.ftlPopunjenostPct <= 104
                  ? "✓ Idealan pun šleper (FTL)"
                  : effectiveSummary.ftlPopunjenostPct > 104
                  ? "⚠ Preko 33 palete (2 ture)"
                  : `Fali još ${effectiveSummary.razlikaDoPunogSleperaPaleta} paleta`}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 3. Komandna traka sa interaktivnim simulatorom (TableActions) */}
      <TableActions
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Pretraži artikle dobavljača..."
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        columnPicker={true}
        columns={ORDERING_COLUMNS}
        hiddenColumnKeys={hiddenColumns}
        onToggleColumn={toggleColumn}
        onResetColumns={() => setHiddenColumns(new Set())}
        excel={true}
        onExportExcel={handleExportExcel}
        isExportingExcel={isExporting}
        pdf={true}
        onExportPdf={handleExportPdf}
        share={true}
        onShare={handleShare}
        copied={isCopied}
        refresh={true}
        onRefresh={fetchData}
        isRefreshing={isLoading}
        fullscreen={true}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
      >
        <div className="flex items-center gap-2 flex-wrap text-xs">
          {/* Birač dobavljača */}
          <select
            value={dobavljacID}
            onChange={(e) => {
              setDobavljacID(e.target.value);
              syncToUrl({ dobavljac: e.target.value });
            }}
            className="text-xs h-7 px-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-blue-500 font-semibold cursor-pointer"
          >
            {SUPPLIERS_CONFIG.map((s) => (
              <option key={s.dobavljacID} value={s.dobavljacID}>
                {s.nazivDobavljaca} ({s.kategorija})
              </option>
            ))}
          </select>

          {/* Birač režima zaokruživanja */}
          <div className="flex p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
            {[
              { id: "kom", label: "Komad" },
              { id: "paket", label: "Paket (Karton)" },
              { id: "pallet", label: "Puna Paleta" },
            ].map((rm) => (
              <button
                key={rm.id}
                onClick={() => {
                  setRoundMode(rm.id);
                  syncToUrl({ roundMode: rm.id });
                }}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all cursor-pointer ${
                  roundMode === rm.id
                    ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
              >
                {rm.label}
              </button>
            ))}
          </div>

          {/* Klizač Horizonta */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 h-7 shadow-sm">
            <span className="text-[11px] text-slate-500">Horizont:</span>
            <strong className="text-xs text-blue-600 dark:text-blue-400">{horizont}d</strong>
            <input
              type="range"
              min="7"
              max="28"
              step="7"
              value={horizont}
              onChange={(e) => {
                const h = Number(e.target.value);
                setHorizont(h);
                syncToUrl({ horizont: h });
              }}
              className="w-16 h-1 accent-blue-600 cursor-pointer ml-1"
            />
          </div>

          {/* Klizač Promotivnog Skoka */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 h-7 shadow-sm">
            <span className="text-[11px] text-slate-500">Promo:</span>
            <strong className={`text-xs ${promoLift > 0 ? "text-amber-600 dark:text-amber-400" : "text-slate-700 dark:text-slate-300"}`}>
              +{promoLift}%
            </strong>
            <input
              type="range"
              min="0"
              max="50"
              step="5"
              value={promoLift}
              onChange={(e) => {
                const p = Number(e.target.value);
                setPromoLift(p);
                syncToUrl({ promoLift: p });
              }}
              className="w-16 h-1 accent-amber-500 cursor-pointer ml-1"
            />
          </div>

          {/* Klizač Kašnjenja Dobavljača */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 h-7 shadow-sm">
            <span className="text-[11px] text-slate-500">Kašnjenje:</span>
            <strong className={`text-xs ${leadTimeDodatak > 0 ? "text-rose-600 dark:text-rose-400" : "text-slate-700 dark:text-slate-300"}`}>
              +{leadTimeDodatak}d
            </strong>
            <input
              type="range"
              min="0"
              max="7"
              step="1"
              value={leadTimeDodatak}
              onChange={(e) => {
                const l = Number(e.target.value);
                setLeadTimeDodatak(l);
                syncToUrl({ leadTimeDodatak: l });
              }}
              className="w-14 h-1 accent-rose-500 cursor-pointer ml-1"
            />
          </div>
        </div>
      </TableActions>

      {/* 4. Tabela predloga narudžbenice sa inline uređivanjem */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto max-h-[580px]">
          <table className="w-full text-xs text-left text-slate-700 dark:text-slate-300 border-collapse">
            <thead className="text-[11px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 sticky top-0 z-10 border-b border-slate-200 dark:border-slate-700">
              <tr>
                {!hiddenColumns.has("artikal") && <th className="p-2.5">Šifra</th>}
                {!hiddenColumns.has("nazivArtikla") && <th className="p-2.5">Naziv Artikla</th>}
                {!hiddenColumns.has("pakovanje") && <th className="p-2.5 text-center">Pakovanje</th>}
                {!hiddenColumns.has("zaliha") && <th className="p-2.5 text-right">Zaliha LDC</th>}
                {!hiddenColumns.has("runRate") && <th className="p-2.5 text-right">Dnevno</th>}
                {!hiddenColumns.has("dos") && <th className="p-2.5 text-right">DOS</th>}
                {!hiddenColumns.has("deficitDate") && <th className="p-2.5 text-center">Datum Deficita</th>}
                {!hiddenColumns.has("algoritam") && <th className="p-2.5 text-right">Prijedlog (Kom)</th>}
                {!hiddenColumns.has("kolicina") && (
                  <th className="p-2.5 text-center bg-blue-50/80 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 font-extrabold min-w-[150px]">
                    Naručeno (Kom)
                  </th>
                )}
                {!hiddenColumns.has("paketi") && <th className="p-2.5 text-right">Paketa</th>}
                {!hiddenColumns.has("palete") && <th className="p-2.5 text-right">Paleta</th>}
                {!hiddenColumns.has("cijena") && <th className="p-2.5 text-right">Cijena</th>}
                {!hiddenColumns.has("iznos") && <th className="p-2.5 text-right">Iznos (KM)</th>}
                {!hiddenColumns.has("status") && <th className="p-2.5 text-center">Hitnost</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={14} className="text-center p-8 text-slate-500">
                    Kalkulacija optimalne narudžbe na bazi run-rate prodaje i parametara dobavljača...
                  </td>
                </tr>
              ) : effectiveItems.length === 0 ? (
                <tr>
                  <td colSpan={14} className="text-center p-8 text-slate-500">
                    Nema artikala za odabranog dobavljača.
                  </td>
                </tr>
              ) : (
                effectiveItems.map((item) => {
                  const isCritical = item.statusHitnosti === "HITNO";
                  const isNeeded = item.statusHitnosti === "POTREBNO";
                  const isOrdered = item.korigovanaKolicinaKom > 0;

                  return (
                    <tr
                      key={item.artikal}
                      className={`hover:bg-blue-50/30 dark:hover:bg-slate-800/50 transition-colors ${
                        isCritical ? "bg-rose-50/20 dark:bg-rose-950/10" : ""
                      }`}
                    >
                      {!hiddenColumns.has("artikal") && (
                        <td className="p-2.5 font-mono font-semibold text-blue-600 dark:text-blue-400">
                          {item.artikal}
                        </td>
                      )}
                      {!hiddenColumns.has("nazivArtikla") && (
                        <td className="p-2.5 font-medium text-slate-800 dark:text-slate-100 max-w-xs truncate">
                          <div>{item.nazivArtikla}</div>
                          <div className="text-[10px] text-slate-400">{item.barCode}</div>
                        </td>
                      )}
                      {!hiddenColumns.has("pakovanje") && (
                        <td className="p-2.5 text-center whitespace-nowrap text-[11px] text-slate-500">
                          {item.komadaUPaketu}p &bull; {item.komadaUPaleti}pal
                        </td>
                      )}
                      {!hiddenColumns.has("zaliha") && (
                        <td className="p-2.5 text-right font-medium">
                          {formatNumberEU(item.trenutnaZalihaLDC)}
                        </td>
                      )}
                      {!hiddenColumns.has("runRate") && (
                        <td className="p-2.5 text-right text-slate-600 dark:text-slate-400">
                          {formatNumberEU(item.prosjecnaDnevnaProdaja, 1)}
                        </td>
                      )}
                      {!hiddenColumns.has("dos") && (
                        <td className="p-2.5 text-right">
                          <span
                            className={`font-bold px-1.5 py-0.5 rounded text-[11px] ${
                              item.dosTrenutni <= 3
                                ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400"
                                : item.dosTrenutni <= 7
                                ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
                                : "text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            {item.dosTrenutni === 999 ? ">90d" : `${formatNumberEU(item.dosTrenutni, 1)}d`}
                          </span>
                        </td>
                      )}
                      {!hiddenColumns.has("deficitDate") && (
                        <td className="p-2.5 text-center whitespace-nowrap">
                          <span
                            className={`text-[11px] font-semibold ${
                              isCritical ? "text-rose-600 dark:text-rose-400" : "text-slate-500"
                            }`}
                          >
                            {item.predikcijaDeficitaDatum}
                          </span>
                        </td>
                      )}
                      {!hiddenColumns.has("algoritam") && (
                        <td className="p-2.5 text-right text-slate-500 font-mono">
                          {formatNumberEU(item.preporucenaKolicinaKom)}
                        </td>
                      )}

                      {/* Interaktivno polje za izmjenu naručene količine */}
                      {!hiddenColumns.has("kolicina") && (
                        <td className="p-2 text-center bg-blue-50/40 dark:bg-blue-950/20">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => handleStepQuantity(item.artikal, -(item.komadaUPaketu || 1))}
                              className="p-1 rounded text-slate-500 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700"
                              title="Smanji za 1 paket"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <input
                              type="number"
                              min="0"
                              step={item.komadaUPaketu || 1}
                              value={item.korigovanaKolicinaKom}
                              onChange={(e) => handleQuantityChange(item.artikal, e.target.value)}
                              className="w-20 text-center text-xs font-bold py-1 bg-white dark:bg-slate-900 border border-blue-300 dark:border-blue-700 rounded-md focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                            />
                            <button
                              onClick={() => handleStepQuantity(item.artikal, item.komadaUPaketu || 1)}
                              className="p-1 rounded text-slate-500 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700"
                              title="Povećaj za 1 paket"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                      )}

                      {!hiddenColumns.has("paketi") && (
                        <td className="p-2.5 text-right font-medium">
                          {item.brojPaketa}
                        </td>
                      )}
                      {!hiddenColumns.has("palete") && (
                        <td className="p-2.5 text-right font-bold text-amber-600 dark:text-amber-400">
                          {item.brojPaleta}
                        </td>
                      )}
                      {!hiddenColumns.has("cijena") && (
                        <td className="p-2.5 text-right text-slate-500">
                          {formatKM(item.nabavnaCijenaKM, 2)}
                        </td>
                      )}
                      {!hiddenColumns.has("iznos") && (
                        <td className="p-2.5 text-right font-bold text-slate-900 dark:text-slate-100">
                          {formatKM(item.ukupnaVrijednostKM, 2)}
                        </td>
                      )}
                      {!hiddenColumns.has("status") && (
                        <td className="p-2.5 text-center">
                          <Badge
                            variant="outline"
                            className={`text-[9px] uppercase font-bold ${
                              isCritical
                                ? "bg-rose-100 text-rose-700 border-rose-300 dark:bg-rose-950 dark:text-rose-300"
                                : isNeeded
                                ? "bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-950 dark:text-amber-300"
                                : isOrdered
                                ? "bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-950 dark:text-blue-300"
                                : "bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800"
                            }`}
                          >
                            {item.statusHitnosti}
                          </Badge>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Fiksirani Truckload Optimizer & Akcioni Panel */}
      {effectiveSummary && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Truckload vizualizacija */}
          <div className="flex-1 w-full space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  Optimizacija Šlepera (33 Euro-Palete)
                </span>
                <span className="text-slate-400">&bull;</span>
                <span className="text-slate-500">
                  Trenutno: <strong>{effectiveSummary.ukupnoEuroPaleta} / 33 paleta</strong> ({effectiveSummary.ftlPopunjenostPct}%)
                </span>
              </div>

              <div className="text-[11px] font-semibold">
                {effectiveSummary.ftlPopunjenostPct >= 96 && effectiveSummary.ftlPopunjenostPct <= 104 ? (
                  <span className="text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> FTL Optimalno (Maksimalan popust)
                  </span>
                ) : effectiveSummary.ftlPopunjenostPct > 104 ? (
                  <span className="text-rose-600 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Preopterećenje (Više od 1 šlepera)
                  </span>
                ) : (
                  <span className="text-amber-600">
                    Fali još {effectiveSummary.razlikaDoPunogSleperaPaleta} paleta do punog šlepera
                  </span>
                )}
              </div>
            </div>

            {/* Skala trake popunjenosti */}
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden relative">
              <div
                className={`h-full transition-all duration-300 ${
                  effectiveSummary.ftlPopunjenostPct > 104
                    ? "bg-rose-500"
                    : effectiveSummary.ftlPopunjenostPct >= 95
                    ? "bg-emerald-500"
                    : "bg-blue-600"
                }`}
                style={{ width: `${Math.min(100, effectiveSummary.ftlPopunjenostPct)}%` }}
              />
              {/* Oznaka 100% (33 palete) */}
              <div className="absolute top-0 bottom-0 left-[100%] border-r-2 border-slate-900/40 z-10" />
            </div>
          </div>

          {/* Dugmad za optimizaciju i potvrdu */}
          <div className="flex items-center gap-2 self-end md:self-auto flex-wrap">
            {effectiveSummary.razlikaDoPunogSleperaPaleta > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleOptimizeToFullTruck}
                className="text-xs flex items-center gap-1.5 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 hover:bg-blue-50"
              >
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                Optimizuj na 33 palete (+{effectiveSummary.razlikaDoPunogSleperaPaleta}p)
              </Button>
            )}

            <Button
              size="sm"
              onClick={handleApproveOrder}
              disabled={effectiveSummary.brojArtikalaNarudzbe === 0}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs flex items-center gap-1.5 shadow-md px-4"
            >
              <CheckCircle2 className="w-4 h-4" />
              Odobri i Kreiraj Narudžbenicu ({formatKM(effectiveSummary.ukupnaVrijednostKM, 0)})
            </Button>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
