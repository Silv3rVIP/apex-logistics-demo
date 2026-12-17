"use client";

import React, { useState, useMemo, useCallback } from "react";
import {
  Calendar,
  Clock,
  Search,
  Filter,
  RefreshCw,
  Save,
  Download,
  RotateCcw,
  Check,
  Building2,
  Truck,
  Plus,
  Trash2,
  Edit2,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  Layers,
  Sparkles,
  MapPin,
  Flame,
  Snowflake,
  Sun,
  ShieldCheck,
  SlidersHorizontal,
  Eye,
  EyeOff,
  Copy,
  Split,
  CheckCircle2,
  X,
  ListFilter,
  Grid,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { exportToExcel } from "@/lib/excel-export";
import { WmsZoneBadge } from "@/components/shared";
import { getWmsZoneDescription, ZONE_DESCRIPTIONS } from "@/config/wmsZones";

const REGIME_COLORS = {
  Ambijent: {
    bg: "bg-amber-500/10 dark:bg-amber-950/30",
    border: "border-amber-500/30",
    text: "text-amber-700 dark:text-amber-300",
    badgeBg: "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-800",
    icon: Sun,
  },
  Plus: {
    bg: "bg-blue-500/10 dark:bg-blue-950/30",
    border: "border-blue-500/30",
    text: "text-blue-700 dark:text-blue-300",
    badgeBg: "bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200 border-blue-300 dark:border-blue-800",
    icon: Flame,
  },
  Minus: {
    bg: "bg-cyan-500/10 dark:bg-cyan-950/30",
    border: "border-cyan-500/30",
    text: "text-cyan-700 dark:text-cyan-300",
    badgeBg: "bg-cyan-100 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-200 border-cyan-300 dark:border-cyan-800",
    icon: Snowflake,
  },
};

const DAYS = [
  { key: "pon", label: "Pon" },
  { key: "uto", label: "Uto" },
  { key: "sri", label: "Sri" },
  { key: "cet", label: "Čet" },
  { key: "pet", label: "Pet" },
  { key: "sub", label: "Sub" },
];

export function DistributionPlanTab({
  initialSearch = "",
  initialLdc = "all",
  initialRegime = "all",
  initialDay = "all",
  embedded = false,
  onOpenStoreOnMap = null,
  onFilterChange = null,
} = {}) {
  const [data, setData] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("apex_distribution_plan_custom_v2026");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch (e) {
        console.warn("Greška pri učitavanju custom plana:", e);
      }
    }
    return [];
  });

  // Asinhrono učitavanje plana distribucije iz javnog statičkog JSON asseta (/data/distribution-plan.json)
  React.useEffect(() => {
    fetch("/data/distribution-plan.json")
      .then((res) => res.json())
      .then((items) => {
        if (Array.isArray(items) && items.length > 0) {
          setData((prev) => (prev.length > 0 ? prev : items));
        }
      })
      .catch((err) => console.warn("Neuspjelo učitavanje distribution-plan.json:", err));
  }, []);

  const [searchQuery, setSearchQuery] = useState(initialSearch || "");
  const [selectedLdc, setSelectedLdc] = useState(initialLdc || "all");
  const [selectedRegime, setSelectedRegime] = useState(initialRegime || "all");
  const [selectedDay, setSelectedDay] = useState(initialDay || "all");
  const [hasChanges, setHasChanges] = useState(false);

  // Sinhronizacija filtera i pretrage kada se promijene vanjski props
  React.useEffect(() => {
    if (initialSearch !== undefined && initialSearch !== searchQuery) {
      setSearchQuery(initialSearch);
    }
  }, [initialSearch]);

  React.useEffect(() => {
    if (initialDay !== undefined && initialDay !== selectedDay) {
      setSelectedDay(initialDay);
    }
  }, [initialDay]);

  React.useEffect(() => {
    if (initialRegime !== undefined && initialRegime !== selectedRegime) {
      setSelectedRegime(initialRegime);
    }
  }, [initialRegime]);

  // Način prikaza: "grouped" (Kompaktno po objektima) vs "flat" (Sve pojedinačne linije)
  const [viewMode, setViewMode] = useState("grouped");

  // Stanje proširenih (razgrupiranih) objekata u grupisanom prikazu
  const [expandedStoreIds, setExpandedStoreIds] = useState(new Set());

  // Modal / Drawer za uređivanje rasporeda objekta
  const [editingStore, setEditingStore] = useState(null);
  const [storeEditMode, setStoreEditMode] = useState("unified"); // "unified" | "by_regime" | "by_zone"
  const [storeEditUnifiedTimes, setStoreEditUnifiedTimes] = useState({
    pon: "", uto: "", sri: "", cet: "", pet: "", sub: ""
  });
  const [storeEditRegimeTimes, setStoreEditRegimeTimes] = useState({
    Ambijent: { pon: "", uto: "", sri: "", cet: "", pet: "", sub: "" },
    Plus: { pon: "", uto: "", sri: "", cet: "", pet: "", sub: "" },
    Minus: { pon: "", uto: "", sri: "", cet: "", pet: "", sub: "" },
  });
  const [storeEditZoneTimes, setStoreEditZoneTimes] = useState({});

  // Inline uređivanje pojedinačne linije u tabeli
  const [editingRowId, setEditingRowId] = useState(null);
  const [editForm, setEditForm] = useState(null);

  // Filtrirani pojedinačni redovi
  const filteredFlatData = useMemo(() => {
    return data.filter((row) => {
      // 1. LDC Filter
      if (selectedLdc !== "all" && row.ldc !== selectedLdc) return false;

      // 2. Režim Filter
      if (selectedRegime !== "all" && row.regime !== selectedRegime) return false;

      // 3. Dan Filter (objekti koji imaju dostavu na taj dan)
      if (selectedDay !== "all" && !row[selectedDay]) return false;

      // 4. Pretraga
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = (row.pjName || "").toLowerCase().includes(q);
        const matchFull = (row.pjFull || "").toLowerCase().includes(q);
        const matchCode = String(row.pjCode || "").includes(q);
        const matchZone = (row.zone || "").toLowerCase().includes(q);
        if (!matchName && !matchFull && !matchCode && !matchZone) return false;
      }

      return true;
    });
  }, [data, selectedLdc, selectedRegime, selectedDay, searchQuery]);

  // Set aktivnih šifri objekata koji zadovoljavaju trenutne filtere
  const activeStoreCodes = useMemo(() => {
    const set = new Set();
    filteredFlatData.forEach((row) => {
      if (row.pjCode) {
        set.add(String(row.pjCode));
        const num = Number(row.pjCode);
        if (!isNaN(num) && num > 0) {
          set.add(String(num));
        }
      }
    });
    return set;
  }, [filteredFlatData]);

  // Mapa satnica isporuke po objektu za selektovani dan/režim
  const storeDeliveryMap = useMemo(() => {
    const map = new Map();
    filteredFlatData.forEach((row) => {
      if (!row.pjCode) return;
      const key = String(row.pjCode);
      const numKey = String(Number(row.pjCode));

      const time = selectedDay !== "all"
        ? row[selectedDay]
        : (row.pon || row.uto || row.sri || row.cet || row.pet || row.sub || "");

      if (time) {
        const item = {
          regime: row.regime,
          zone: row.zone,
          time: time,
          ldc: row.ldc,
        };

        if (!map.has(key)) map.set(key, []);
        map.get(key).push(item);

        if (numKey !== key) {
          if (!map.has(numKey)) map.set(numKey, []);
          map.get(numKey).push(item);
        }
      }
    });
    return map;
  }, [filteredFlatData, selectedDay]);

  // Prijenos filtera roditeljskoj komponenti (npr. MapaPage za filtriranje markera na karti)
  React.useEffect(() => {
    if (typeof onFilterChange === "function") {
      onFilterChange({
        selectedDay,
        selectedRegime,
        selectedLdc,
        searchQuery,
        activeStoreCodes,
        storeDeliveryMap,
        filteredCount: filteredFlatData.length,
        uniquePJs: activeStoreCodes.size,
        isPlanFilterActive: selectedDay !== "all" || selectedRegime !== "all",
      });
    }
  }, [selectedDay, selectedRegime, selectedLdc, searchQuery, activeStoreCodes, storeDeliveryMap, filteredFlatData.length, onFilterChange]);

  // Agregirani i grupisani podaci po maloprodajnom objektu (MPJ)
  const groupedStores = useMemo(() => {
    const map = new Map();

    filteredFlatData.forEach((row) => {
      const storeKey = row.pjCode || row.pjFull;
      if (!map.has(storeKey)) {
        map.set(storeKey, {
          storeKey,
          pjCode: row.pjCode,
          pjName: row.pjName,
          pjFull: row.pjFull,
          ldc: row.ldc,
          source: row.source,
          lines: [],
          regimes: new Set(),
          zones: new Set(),
          totalWeeklyRuns: 0,
          regimeRuns: { Ambijent: 0, Plus: 0, Minus: 0 },
          // Agregacija po danima
          scheduleByDay: {
            pon: [],
            uto: [],
            sri: [],
            cet: [],
            pet: [],
            sub: [],
          },
        });
      }

      const store = map.get(storeKey);
      store.lines.push(row);
      store.regimes.add(row.regime);
      store.zones.add(row.zone);
      store.totalWeeklyRuns += row.weeklyFrequency || 0;
      if (store.regimeRuns[row.regime] !== undefined) {
        store.regimeRuns[row.regime] += row.weeklyFrequency || 0;
      }

      // Evidencija satnica po danu
      DAYS.forEach((d) => {
        const time = row[d.key]?.trim();
        if (time) {
          let existing = store.scheduleByDay[d.key].find((entry) => entry.time === time);
          if (!existing) {
            existing = {
              time,
              regimes: new Set(),
              zones: [],
              lines: [],
            };
            store.scheduleByDay[d.key].push(existing);
          }
          existing.regimes.add(row.regime);
          existing.zones.push(row.zone);
          existing.lines.push(row);
        }
      });
    });

    return Array.from(map.values()).map((st) => ({
      ...st,
      regimes: Array.from(st.regimes),
      zones: Array.from(st.zones),
      // Sortiraj satnice po danu hronološki ako ima više termina
      scheduleByDay: Object.fromEntries(
        Object.entries(st.scheduleByDay).map(([dKey, entries]) => [
          dKey,
          entries
            .map((e) => ({
              ...e,
              regimes: Array.from(e.regimes),
            }))
            .sort((a, b) => a.time.localeCompare(b.time)),
        ])
      ),
    }));
  }, [filteredFlatData]);

  // Statistika plana
  const stats = useMemo(() => {
    const totalLines = filteredFlatData.length;
    const uniquePJs = new Set(filteredFlatData.map((r) => r.pjCode).filter(Boolean)).size;
    let totalWeeklyRuns = 0;
    const dayCounts = { pon: 0, uto: 0, sri: 0, cet: 0, pet: 0, sub: 0 };
    const regimeCounts = { Ambijent: 0, Plus: 0, Minus: 0 };

    filteredFlatData.forEach((r) => {
      totalWeeklyRuns += r.weeklyFrequency || 0;
      DAYS.forEach((d) => {
        if (r[d.key]) dayCounts[d.key]++;
      });
      if (regimeCounts[r.regime] !== undefined) {
        regimeCounts[r.regime] += r.weeklyFrequency || 0;
      }
    });

    return {
      totalLines,
      uniquePJs,
      totalWeeklyRuns,
      dayCounts,
      regimeCounts,
    };
  }, [filteredFlatData]);

  // Expand / Collapse kontroleri
  const toggleStoreExpand = (storeKey) => {
    setExpandedStoreIds((prev) => {
      const next = new Set(prev);
      if (next.has(storeKey)) {
        next.delete(storeKey);
      } else {
        next.add(storeKey);
      }
      return next;
    });
  };

  const expandAllStores = () => {
    const allKeys = new Set(groupedStores.map((s) => s.storeKey));
    setExpandedStoreIds(allKeys);
  };

  const collapseAllStores = () => {
    setExpandedStoreIds(new Set());
  };

  // Otvaranje modala za uređivanje objekta
  const openStoreEditModal = (store) => {
    setEditingStore(store);
    setStoreEditMode("unified");

    // Prepopulate unified sa najčešćim satnicama
    const defaultUnified = { pon: "", uto: "", sri: "", cet: "", pet: "", sub: "" };
    const defaultRegimes = {
      Ambijent: { pon: "", uto: "", sri: "", cet: "", pet: "", sub: "" },
      Plus: { pon: "", uto: "", sri: "", cet: "", pet: "", sub: "" },
      Minus: { pon: "", uto: "", sri: "", cet: "", pet: "", sub: "" },
    };
    const defaultZones = {};

    store.lines.forEach((l) => {
      defaultZones[l.id] = { ...l };
      DAYS.forEach((d) => {
        const t = l[d.key]?.trim();
        if (t) {
          if (!defaultUnified[d.key]) defaultUnified[d.key] = t;
          if (defaultRegimes[l.regime] && !defaultRegimes[l.regime][d.key]) {
            defaultRegimes[l.regime][d.key] = t;
          }
        }
      });
    });

    setStoreEditUnifiedTimes(defaultUnified);
    setStoreEditRegimeTimes(defaultRegimes);
    setStoreEditZoneTimes(defaultZones);
  };

  const closeStoreEditModal = () => {
    setEditingStore(null);
  };

  // Spremanje promjena iz modala objekta
  const saveStoreEditModal = () => {
    if (!editingStore) return;

    setData((prev) => {
      return prev.map((row) => {
        if (row.pjCode !== editingStore.pjCode && row.pjFull !== editingStore.pjFull) {
          return row;
        }

        let updatedRow = { ...row };

        if (storeEditMode === "unified") {
          // Primijeni unified satnice na sve linije
          DAYS.forEach((d) => {
            updatedRow[d.key] = storeEditUnifiedTimes[d.key] || "";
          });
        } else if (storeEditMode === "by_regime") {
          // Primijeni satnice prema režimu ove linije
          const rTimes = storeEditRegimeTimes[row.regime] || {};
          DAYS.forEach((d) => {
            updatedRow[d.key] = rTimes[d.key] || "";
          });
        } else if (storeEditMode === "by_zone") {
          // Primijeni specifične satnice po zoni
          const zRow = storeEditZoneTimes[row.id];
          if (zRow) {
            DAYS.forEach((d) => {
              updatedRow[d.key] = zRow[d.key] || "";
            });
          }
        }

        // Rekalkuliši sedmičnu frekvenciju
        const newFreq = DAYS.filter((d) => Boolean(updatedRow[d.key]?.trim())).length;
        updatedRow.weeklyFrequency = newFreq;

        return updatedRow;
      });
    });

    setHasChanges(true);
    closeStoreEditModal();
    toast.success(`Uspješno ažurirane satnice za objekat ${editingStore.pjFull}!`);
  };

  // Početak uređivanja pojedinačnog reda (Flat ili unutar Sub-Table)
  const startEditRow = (row) => {
    setEditingRowId(row.id);
    setEditForm({ ...row });
  };

  // Spremanje uređenog reda
  const saveEditRow = () => {
    if (!editForm) return;

    const newFreq = DAYS.filter((d) => Boolean(editForm[d.key]?.trim())).length;
    const updatedRow = { ...editForm, weeklyFrequency: newFreq };

    setData((prev) =>
      prev.map((r) => (r.id === editingRowId ? updatedRow : r))
    );
    setEditingRowId(null);
    setEditForm(null);
    setHasChanges(true);
    toast.success(`Uspješno izmijenjena satnica za liniju ${updatedRow.regime} (${updatedRow.zone})`);
  };

  const cancelEditRow = () => {
    setEditingRowId(null);
    setEditForm(null);
  };

  // Brza akcija: uskladi sve zone unutar objekta sa zadanom linijom
  const alignStoreZonesWithLine = (storeKey, sourceLine) => {
    setData((prev) =>
      prev.map((row) => {
        if (row.pjCode !== sourceLine.pjCode && row.pjFull !== sourceLine.pjFull) {
          return row;
        }
        const updated = { ...row };
        DAYS.forEach((d) => {
          updated[d.key] = sourceLine[d.key] || "";
        });
        updated.weeklyFrequency = DAYS.filter((d) => Boolean(updated[d.key]?.trim())).length;
        return updated;
      })
    );
    setHasChanges(true);
    toast.success(`Sve zone objekta ${sourceLine.pjName} su usklađene sa satnicom ${sourceLine.regime} (${sourceLine.zone})!`);
  };

  // Trajno spremanje u LocalStorage
  const persistChanges = () => {
    try {
      localStorage.setItem("apex_distribution_plan_custom_v2026", JSON.stringify(data));
      setHasChanges(false);
      toast.success("Plan distribucije je trajno spremljen u memoriju preglednika!");
    } catch (e) {
      toast.error("Greška pri spremanju plana: " + e.message);
    }
  };

  // Vraćanje na tvornički plan
  const resetToDefault = () => {
    if (confirm("Da li ste sigurni da želite poništiti sve izmjene i vratiti originalni plan distribucije?")) {
      localStorage.removeItem("apex_distribution_plan_custom_v2026");
      fetch("/data/distribution-plan.json")
        .then((res) => res.json())
        .then((items) => {
          setData(items);
          setHasChanges(false);
          toast.info("Plan distribucije je vraćen na originalni raspored.");
        })
        .catch((err) => toast.error("Neuspjelo vraćanje plana: " + err.message));
      setEditingRowId(null);
      setEditForm(null);
      setEditingStore(null);
    }
  };

  // Excel Export
  const handleExport = () => {
    const exportRows = filteredFlatData.map((r) => ({
      "LDC": r.ldc,
      "Šifra - Naziv PJ": r.pjFull,
      "Šifra": r.pjCode,
      "Objekat": r.pjName,
      "Izvor": r.source,
      "Režim": r.regime,
      "Zona": r.zone,
      "Ponedjeljak": r.pon,
      "Utorak": r.uto,
      "Srijeda": r.sri,
      "Četvrtak": r.cet,
      "Petak": r.pet,
      "Subota": r.sub,
      "Sedmična Frekvencija": r.weeklyFrequency,
    }));
    exportToExcel(exportRows, "Apex_Plan_Distribucije_Raspored");
    toast.success("Excel tabela je uspješno generisana.");
  };

  return (
    <div className={`flex-1 flex flex-col min-h-0 overflow-hidden ${
      embedded
        ? "bg-transparent p-1.5 sm:p-2 space-y-1.5"
        : "bg-slate-50 dark:bg-slate-950 p-2 sm:p-4 space-y-3"
    }`}>
      {/* 1. Header & Actions Toolbar */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm shrink-0 ${
        embedded ? "p-2" : "p-3"
      }`}>
        <div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Truck className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>Plan Distribucije & Satnice Isporuka</span>
                {hasChanges && (
                  <Badge variant="outline" className="text-[9px] font-mono border-amber-500/40 text-amber-600 bg-amber-50 dark:bg-amber-950/30">
                    Nespremljene izmjene
                  </Badge>
                )}
              </h2>
              {!embedded && (
                <p className="text-[11px] text-slate-500">
                  Prikaz sedmičnog rasporeda dostava prema MPJ objektima. Grupisano po objektu uz mogućnost trenutnog razgrupisavanja i usklađivanja satnica.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {hasChanges && (
            <Button
              size="sm"
              onClick={persistChanges}
              className="text-xs h-7 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1 shadow-sm"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Spremi</span>
            </Button>
          )}

          <Button
            size="sm"
            variant="outline"
            onClick={resetToDefault}
            className="text-[10px] sm:text-xs h-7 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center gap-1"
            title="Vrati tvorničke satnice rasporeda"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Vrati Zadano</span>
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={handleExport}
            className="text-[10px] sm:text-xs h-7 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 flex items-center gap-1"
          >
            <Download className="w-3 h-3" />
            <span>Excel</span>
          </Button>

          {!embedded && (
            <a
              href="/mapa"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs h-7 px-2.5 rounded-lg font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-sm transition-colors"
              title="Otvori Geografsku Kartu BiH sa objektima"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Prikaži na Mapi</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          )}
        </div>
      </div>

      {/* 2. KPI Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 shrink-0">
        <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Ukupno Objekata</span>
          <span className="text-base font-bold text-slate-900 dark:text-white font-mono mt-0.5 block">
            {stats.uniquePJs} MPJ
          </span>
          <span className="text-[10px] text-slate-500 font-mono">u aktivnom planu</span>
        </div>

        <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Sedmične Isporuke</span>
          <span className="text-base font-bold text-purple-600 dark:text-purple-400 font-mono mt-0.5 block">
            {stats.totalWeeklyRuns}x / sedm.
          </span>
          <span className="text-[10px] text-slate-500 font-mono">{stats.totalLines} stavki plana</span>
        </div>

        <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 uppercase tracking-wider block flex items-center gap-1">
            <Sun className="w-3 h-3" /> Ambijent
          </span>
          <span className="text-base font-bold text-slate-900 dark:text-white font-mono mt-0.5 block">
            {stats.regimeCounts.Ambijent}x
          </span>
          <span className="text-[10px] text-slate-500 font-mono">Suhi program</span>
        </div>

        <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400 uppercase tracking-wider block flex items-center gap-1">
            <Flame className="w-3 h-3" /> Plus
          </span>
          <span className="text-base font-bold text-slate-900 dark:text-white font-mono mt-0.5 block">
            {stats.regimeCounts.Plus}x
          </span>
          <span className="text-[10px] text-slate-500 font-mono">Mliječni & meso</span>
        </div>

        <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-mono text-cyan-600 dark:text-cyan-400 uppercase tracking-wider block flex items-center gap-1">
            <Snowflake className="w-3 h-3" /> Minus
          </span>
          <span className="text-base font-bold text-slate-900 dark:text-white font-mono mt-0.5 block">
            {stats.regimeCounts.Minus}x
          </span>
          <span className="text-[10px] text-slate-500 font-mono">Smrznuti program</span>
        </div>

        <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Frekvencija po Danima</span>
          <div className="flex items-center gap-1 mt-1 font-mono text-[9px] flex-wrap">
            {DAYS.map((d) => (
              <span
                key={d.key}
                className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold"
                title={`${d.label}: ${stats.dayCounts[d.key]} isporuka`}
              >
                {d.label}:{stats.dayCounts[d.key]}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Filters Toolbar with View Mode Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm shrink-0">
        <div className="flex flex-wrap items-center gap-2">
          {/* Pretraga */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              type="text"
              placeholder="Pretraži šifru, naziv, zonu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 text-xs h-8 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
            />
          </div>

          {/* Filter LDC */}
          <div className="flex items-center gap-1 text-xs">
            <span className="text-[11px] text-slate-400 font-mono">LDC:</span>
            {["all", "LDC Tuzla", "LDC Sarajevo"].map((ldc) => (
              <button
                key={ldc}
                type="button"
                onClick={() => setSelectedLdc(ldc)}
                className={`text-[11px] px-2.5 py-1 rounded-lg font-semibold transition-all ${
                  selectedLdc === ldc
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {ldc === "all" ? "Svi LDC" : ldc.replace("LDC ", "")}
              </button>
            ))}
          </div>

          {/* Filter Režim */}
          <div className="flex items-center gap-1 text-xs border-l border-slate-200 dark:border-slate-800 pl-2">
            <span className="text-[11px] text-slate-400 font-mono">Režim:</span>
            {["all", "Ambijent", "Plus", "Minus"].map((reg) => (
              <button
                key={reg}
                type="button"
                onClick={() => setSelectedRegime(selectedRegime === reg ? "all" : reg)}
                className={`text-[11px] px-2 py-1 rounded-lg font-semibold transition-all ${
                  selectedRegime === reg
                    ? "bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900 shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {reg === "all" ? "Svi Režimi" : reg}
              </button>
            ))}
          </div>

          {/* Filter Dan */}
          <div className="flex items-center gap-1 text-xs border-l border-slate-200 dark:border-slate-800 pl-2">
            <span className="text-[11px] text-slate-400 font-mono">Dan:</span>
            <button
              type="button"
              onClick={() => setSelectedDay("all")}
              className={`text-[11px] px-2 py-1 rounded-lg font-mono font-semibold transition-all ${
                selectedDay === "all"
                  ? "bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900 shadow-sm"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
              }`}
            >
              Svi
            </button>
            {DAYS.map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => setSelectedDay(selectedDay === d.key ? "all" : d.key)}
                className={`text-[11px] px-2 py-1 rounded-lg font-mono font-semibold transition-all ${
                  selectedDay === d.key
                    ? "bg-purple-600 text-white shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* VIEW MODE TOGGLE (Grupisano po objektima VS Pojedinačne linije) */}
        <div className="flex items-center gap-2 border-t lg:border-t-0 pt-2 lg:pt-0 border-slate-100 dark:border-slate-800">
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setViewMode("grouped")}
              className={`text-xs px-2.5 py-1 rounded-md font-semibold flex items-center gap-1.5 transition-colors ${
                viewMode === "grouped"
                  ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm font-bold"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
              title="Kompaktan pregled: 1 red po objektu sa objedinjenim satnicama"
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Grupisano ({groupedStores.length} MPJ)</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode("flat")}
              className={`text-xs px-2.5 py-1 rounded-md font-semibold flex items-center gap-1.5 transition-colors ${
                viewMode === "flat"
                  ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm font-bold"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
              title="Detaljan pregled: sve pojedinačne linije i zone skladišta"
            >
              <ListFilter className="w-3.5 h-3.5" />
              <span>Pojedinačne linije ({filteredFlatData.length})</span>
            </button>
          </div>

          {viewMode === "grouped" && (
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={expandAllStores}
                className="h-7 text-[10px] font-mono px-2 text-slate-500 hover:text-blue-600"
                title="Razgrupiši sve objekte da vidiš pojedinačne zone"
              >
                <Eye className="w-3 h-3 mr-1" />
                Razgrupiši sve
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={collapseAllStores}
                className="h-7 text-[10px] font-mono px-2 text-slate-500 hover:text-slate-800"
                title="Skupi sve objekte u kompaktni pregled"
              >
                <EyeOff className="w-3 h-3 mr-1" />
                Skupi sve
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* 4. Glavna Tabela Rasporeda (Grupisana ILI Detaljna) */}
      <div className="flex-1 min-h-0 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm flex flex-col">
        <div className="flex-1 overflow-auto">
          {viewMode === "grouped" ? (
            /* ========================================================
               A) GRUPISANI PREGLED (1 RED PO OBJEKTU - KOMPAKTNO & ČISTO)
               ======================================================== */
            <table className="w-full text-left text-[11px] border-collapse">
              <thead className="bg-slate-100 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 font-mono sticky top-0 z-10 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-2 px-2.5 w-10 text-center">#</th>
                  <th className="py-2 px-3 min-w-[200px]">Maloprodajni Objekat (MPJ)</th>
                  <th className="py-2 px-2.5 w-24">LDC Hub</th>
                  <th className="py-2 px-2.5 min-w-[150px]">Uključeni Režimi & Zone</th>
                  {DAYS.map((d) => (
                    <th key={d.key} className="py-2 px-2 text-center min-w-[90px]">
                      {d.label}
                    </th>
                  ))}
                  <th className="py-2 px-2.5 text-center w-20">Sedm. Tura</th>
                  <th className="py-2 px-3 text-right w-28">Akcije</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-sans">
                {groupedStores.map((st) => {
                  const isExpanded = expandedStoreIds.has(st.storeKey);

                  return (
                    <React.Fragment key={st.storeKey}>
                      {/* Master Red Objekta */}
                      <tr
                        className={`transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40 ${
                          isExpanded ? "bg-blue-50/30 dark:bg-blue-950/20" : ""
                        }`}
                      >
                        {/* Dugme za Expand/Collapse */}
                        <td className="py-2 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => toggleStoreExpand(st.storeKey)}
                            className="p-1 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 transition-colors"
                            title={isExpanded ? "Skupi pojedinačne linije" : "Razgrupiši na pojedinačne linije i zone"}
                          >
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4 text-blue-600" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                          </button>
                        </td>

                        {/* Objekat Naziv i Šifra */}
                        <td className="py-2 px-3 font-medium">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-slate-500 text-[10px] bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">
                              {st.pjCode}
                            </span>
                            <span className="font-bold text-slate-900 dark:text-white line-clamp-1" title={st.pjFull}>
                              {st.pjName}
                            </span>
                            {onOpenStoreOnMap && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenStoreOnMap(st.pjCode);
                                }}
                                className="p-0.5 rounded text-cyan-600 dark:text-cyan-400 hover:bg-cyan-50 dark:hover:bg-cyan-950/40 shrink-0"
                                title="Prikaži ovaj objekat na interaktivnoj karti"
                              >
                                <MapPin className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono">
                            Izvor: {st.source} • {st.lines.length} logističke linije
                          </span>
                        </td>

                        {/* LDC Centar */}
                        <td className="py-2 px-2.5 font-semibold text-slate-700 dark:text-slate-300 font-mono text-[10px]">
                          {st.ldc}
                        </td>

                        {/* Badges Režima i Zona */}
                        <td className="py-2 px-2.5">
                          <div className="flex flex-wrap items-center gap-1">
                            {st.regimes.map((reg) => {
                              const rStyle = REGIME_COLORS[reg] || REGIME_COLORS.Ambijent;
                              const regZones = st.lines.filter((l) => l.regime === reg).map((l) => l.zone).join(", ");

                              return (
                                <Badge
                                  key={reg}
                                  variant="outline"
                                  className={`text-[9px] font-mono py-0 px-1.5 ${rStyle.badgeBg}`}
                                  title={`${reg}: Zone ${regZones}`}
                                >
                                  {reg} ({regZones})
                                </Badge>
                              );
                            })}
                          </div>
                        </td>

                        {/* Dani (Pon - Sub) sa sažetim objedinjenim satnicama */}
                        {DAYS.map((d) => {
                          const dayEntries = st.scheduleByDay[d.key] || [];

                          if (dayEntries.length === 0) {
                            return (
                              <td key={d.key} className="py-2 px-1 text-center font-mono text-slate-300 dark:text-slate-600">
                                -
                              </td>
                            );
                          }

                          return (
                            <td key={d.key} className="py-1.5 px-1 text-center">
                              <div className="flex flex-col items-center gap-1">
                                {dayEntries.map((entry, eIdx) => {
                                  // Provjera da li su u ovom terminu objedinjeni svi režimi ili pojedinačni
                                  const isAllRegimesCombined = entry.regimes.length >= 2;

                                  return (
                                    <div
                                      key={eIdx}
                                      className={`px-1.5 py-0.5 rounded-md border text-center transition-all ${
                                        isAllRegimesCombined
                                          ? "bg-purple-50/80 dark:bg-purple-950/40 border-purple-300 dark:border-purple-800 text-purple-900 dark:text-purple-200"
                                          : entry.regimes.includes("Plus")
                                          ? "bg-blue-50/80 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200"
                                          : entry.regimes.includes("Minus")
                                          ? "bg-cyan-50/80 dark:bg-cyan-950/40 border-cyan-200 dark:border-cyan-800 text-cyan-900 dark:text-cyan-200"
                                          : "bg-amber-50/80 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200"
                                      }`}
                                      title={`Satnica: ${entry.time}\nRežimi: ${entry.regimes.join(", ")}\nZone: ${entry.zones.join(", ")}`}
                                    >
                                      <span className="font-mono font-bold text-[11px] block">
                                        {entry.time}
                                      </span>
                                      <div className="flex items-center justify-center gap-0.5 mt-0.5">
                                        {entry.regimes.map((r) => (
                                          <span
                                            key={r}
                                            className={`text-[8px] font-bold px-1 rounded ${
                                              r === "Plus"
                                                ? "bg-blue-200 dark:bg-blue-800 text-blue-800 dark:text-blue-100"
                                                : r === "Minus"
                                                ? "bg-cyan-200 dark:bg-cyan-800 text-cyan-800 dark:text-cyan-100"
                                                : "bg-amber-200 dark:bg-amber-800 text-amber-800 dark:text-amber-100"
                                            }`}
                                          >
                                            {r === "Plus" ? "Svj" : r === "Minus" ? "Smr" : "Amb"}
                                          </span>
                                        ))}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </td>
                          );
                        })}

                        {/* Ukupno Sedmično Isporuka */}
                        <td className="py-2 px-2.5 text-center font-mono font-bold text-purple-600 dark:text-purple-400">
                          <span
                            className="px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-800/60"
                            title={`Ukupno: ${st.totalWeeklyRuns} isporuka/sedm.\nAmbijent: ${st.regimeRuns.Ambijent}x\nPlus: ${st.regimeRuns.Plus}x\nMinus: ${st.regimeRuns.Minus}x`}
                          >
                            {st.totalWeeklyRuns}x
                          </span>
                        </td>

                        {/* Akcije Objekta */}
                        <td className="py-2 px-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openStoreEditModal(st)}
                              className="h-7 text-[10px] px-2 font-semibold text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200"
                              title="Brzo uređivanje satnica ovog objekta (Grupno ili po režimima)"
                            >
                              <Edit2 className="w-3 h-3 mr-1" />
                              Uredi
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleStoreExpand(st.storeKey)}
                              className={`h-7 text-[10px] px-2 font-mono ${
                                isExpanded ? "text-purple-600 bg-purple-50" : "text-slate-500"
                              }`}
                              title={isExpanded ? "Skupi linije" : "Razgrupiši na pojedinačne linije"}
                            >
                              {isExpanded ? "Skupi" : "Razgrupiši"}
                            </Button>
                          </div>
                        </td>
                      </tr>

                      {/* ========================================================
                          B) RAZGRUPISANI POD-PREGLED (EXPANDED SUB-TABLE)
                          Prikazuje sve pojedinačne linije i zone skladišta za ovaj MPJ
                          ======================================================== */}
                      {isExpanded && (
                        <tr className="bg-slate-50/90 dark:bg-slate-950/70 border-b-2 border-blue-500/30">
                          <td colSpan={11} className="p-3 pl-8">
                            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 shadow-sm space-y-2">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                                <div className="flex items-center gap-2">
                                  <Split className="w-4 h-4 text-blue-600" />
                                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                                    Pojedinačne Linije po Zonama Skladišta: {st.pjFull}
                                  </h4>
                                  <Badge variant="outline" className="text-[10px] font-mono">
                                    {st.lines.length} odvojenih zona
                                  </Badge>
                                </div>
                                <span className="text-[10px] text-slate-500 font-mono">
                                  Ovdje možete direktno urediti bilo koju specifičnu zonu (npr. Zonu H ili Zonu Z) nezavisno od ostalih.
                                </span>
                              </div>

                              <div className="overflow-x-auto">
                                <table className="w-full text-left text-[11px] border-collapse">
                                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-mono border-b border-slate-200 dark:border-slate-700">
                                    <tr>
                                      <th className="py-1.5 px-2.5 w-24">Režim</th>
                                      <th className="py-1.5 px-2 w-16 text-center">Zona</th>
                                      <th className="py-1.5 px-2.5 min-w-[140px]">Opis Zone</th>
                                      {DAYS.map((d) => (
                                        <th key={d.key} className="py-1.5 px-2 text-center w-20">
                                          {d.label}
                                        </th>
                                      ))}
                                      <th className="py-1.5 px-2 text-center w-16">Sedm.</th>
                                      <th className="py-1.5 px-2.5 text-right w-24">Uredi Liniju</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-sans">
                                    {st.lines.map((line) => {
                                      const isRowEditing = editingRowId === line.id;
                                      const rStyle = REGIME_COLORS[line.regime] || REGIME_COLORS.Ambijent;

                                      if (isRowEditing && editForm) {
                                        return (
                                          <tr key={line.id} className="bg-blue-50/70 dark:bg-blue-950/40">
                                            <td className="py-1.5 px-2.5 font-semibold">
                                              <Badge variant="outline" className={`text-[9px] font-mono ${rStyle.badgeBg}`}>
                                                {line.regime}
                                              </Badge>
                                            </td>
                                            <td className="py-1.5 px-2 text-center font-mono font-bold">
                                              <WmsZoneBadge code={line.zone} size="md" />
                                            </td>
                                            <td className="py-1.5 px-2.5 text-slate-500 text-[10px]">
                                              {getWmsZoneDescription(line.zone)}
                                            </td>
                                            {DAYS.map((d) => (
                                              <td key={d.key} className="py-1 px-1 text-center">
                                                <Input
                                                  type="text"
                                                  placeholder="--:--"
                                                  value={editForm[d.key] || ""}
                                                  onChange={(e) =>
                                                    setEditForm({ ...editForm, [d.key]: e.target.value })
                                                  }
                                                  className="h-6 text-[10px] font-mono text-center p-0.5 bg-white dark:bg-slate-900 border-blue-400"
                                                />
                                              </td>
                                            ))}
                                            <td className="py-1.5 px-2 text-center font-mono font-bold text-purple-600">
                                              {DAYS.filter((d) => Boolean(editForm[d.key]?.trim())).length}x
                                            </td>
                                            <td className="py-1.5 px-2.5 text-right">
                                              <div className="flex items-center justify-end gap-1">
                                                <button
                                                  type="button"
                                                  onClick={saveEditRow}
                                                  className="p-1 rounded bg-emerald-600 text-white hover:bg-emerald-500 shadow-sm"
                                                  title="Spremi promjene"
                                                >
                                                  <Check className="w-3 h-3" />
                                                </button>
                                                <button
                                                  type="button"
                                                  onClick={cancelEditRow}
                                                  className="p-1 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300"
                                                  title="Otkaži"
                                                >
                                                  <X className="w-3 h-3" />
                                                </button>
                                              </div>
                                            </td>
                                          </tr>
                                        );
                                      }

                                      return (
                                        <tr key={line.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                                          <td className="py-1.5 px-2.5 font-semibold">
                                            <Badge variant="outline" className={`text-[9px] font-mono ${rStyle.badgeBg}`}>
                                              {line.regime}
                                            </Badge>
                                          </td>
                                          <td className="py-1.5 px-2 text-center font-mono font-bold">
                                            <WmsZoneBadge code={line.zone} size="md" />
                                          </td>
                                          <td className="py-1.5 px-2.5 text-slate-500 text-[10px]">
                                            {getWmsZoneDescription(line.zone)}
                                          </td>
                                          {DAYS.map((d) => (
                                            <td key={d.key} className="py-1.5 px-2 text-center font-mono">
                                              {line[d.key] ? (
                                                <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                  {line[d.key]}
                                                </span>
                                              ) : (
                                                <span className="text-slate-300 dark:text-slate-600">-</span>
                                              )}
                                            </td>
                                          ))}
                                          <td className="py-1.5 px-2 text-center font-mono font-bold text-purple-600 dark:text-purple-400">
                                            {line.weeklyFrequency}x
                                          </td>
                                          <td className="py-1.5 px-2.5 text-right">
                                            <div className="flex items-center justify-end gap-1">
                                              <button
                                                type="button"
                                                onClick={() => startEditRow(line)}
                                                className="p-1 rounded bg-slate-100 hover:bg-blue-100 dark:bg-slate-800 dark:hover:bg-blue-900/40 text-blue-600"
                                                title="Uredi samo ovu liniju"
                                              >
                                                <Edit2 className="w-3 h-3" />
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => alignStoreZonesWithLine(st.storeKey, line)}
                                                className="p-1 rounded bg-slate-100 hover:bg-purple-100 dark:bg-slate-800 dark:hover:bg-purple-900/40 text-purple-600"
                                                title="Uskladi sve ostale zone objekta sa satnicom ove linije"
                                              >
                                                <Copy className="w-3 h-3" />
                                              </button>
                                            </div>
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          ) : (
            /* ========================================================
               B) SIROVI DETALJNI PREGLED (POJEDINAČNE LINIJE I ZONE - 1.064)
               ======================================================== */
            <table className="w-full text-left text-[11px] border-collapse">
              <thead className="bg-slate-100 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 font-mono sticky top-0 z-10 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-2 px-3 w-28">LDC Centar</th>
                  <th className="py-2 px-3 min-w-[180px]">Šifra - Naziv Objekta (MPJ)</th>
                  <th className="py-2 px-2 text-center w-14">Izvor</th>
                  <th className="py-2 px-2.5 w-24">Režim</th>
                  <th className="py-2 px-2 text-center w-14">Zona</th>
                  {DAYS.map((d) => (
                    <th key={d.key} className="py-2 px-2 text-center w-16">
                      {d.label}
                    </th>
                  ))}
                  <th className="py-2 px-2.5 text-center w-16">Sedm. Freq</th>
                  <th className="py-2 px-2.5 text-right w-20">Uredi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-sans">
                {filteredFlatData.slice(0, 500).map((row) => {
                  const isEditing = editingRowId === row.id;
                  const regStyle = REGIME_COLORS[row.regime] || REGIME_COLORS.Ambijent;

                  if (isEditing && editForm) {
                    return (
                      <tr key={row.id} className="bg-blue-50/70 dark:bg-blue-950/40">
                        <td className="py-2 px-3 font-semibold text-slate-800 dark:text-slate-200">
                          {row.ldc}
                        </td>
                        <td className="py-2 px-3 font-bold text-slate-900 dark:text-white">
                          {row.pjFull}
                        </td>
                        <td className="py-2 px-2 text-center font-mono">{row.source}</td>
                        <td className="py-2 px-2.5">
                          <Badge variant="outline" className={`text-[10px] font-mono ${regStyle.badgeBg}`}>
                            {row.regime}
                          </Badge>
                        </td>
                        <td className="py-2 px-2 text-center font-mono font-bold">
                          <WmsZoneBadge code={row.zone} size="md" />
                        </td>

                        {DAYS.map((d) => (
                          <td key={d.key} className="py-1 px-1 text-center">
                            <Input
                              type="text"
                              placeholder="--:--"
                              value={editForm[d.key] || ""}
                              onChange={(e) =>
                                setEditForm({ ...editForm, [d.key]: e.target.value })
                              }
                              className="h-7 text-[11px] font-mono text-center p-0.5 bg-white dark:bg-slate-900 border-blue-400"
                            />
                          </td>
                        ))}

                        <td className="py-2 px-2.5 text-center font-mono font-bold text-purple-600">
                          {DAYS.filter((d) => Boolean(editForm[d.key]?.trim())).length}x
                        </td>

                        <td className="py-2 px-2.5 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={saveEditRow}
                              className="p-1 rounded bg-emerald-600 text-white hover:bg-emerald-500 shadow-sm"
                              title="Spremi red"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={cancelEditRow}
                              className="p-1 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300"
                              title="Otkaži"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-2 px-3 text-slate-600 dark:text-slate-400 font-mono text-[10px]">
                        {row.ldc}
                      </td>
                      <td className="py-2 px-3 font-semibold text-slate-900 dark:text-slate-100">
                        {row.pjFull}
                      </td>
                      <td className="py-2 px-2 text-center font-mono text-slate-500">{row.source}</td>
                      <td className="py-2 px-2.5">
                        <Badge variant="outline" className={`text-[10px] font-mono ${regStyle.badgeBg}`}>
                          {row.regime}
                        </Badge>
                      </td>
                      <td className="py-2 px-2 text-center font-mono font-bold">
                        <WmsZoneBadge code={row.zone} size="md" />
                      </td>

                      {DAYS.map((d) => (
                        <td key={d.key} className="py-2 px-2 text-center font-mono">
                          {row[d.key] ? (
                            <span className="font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">
                              {row[d.key]}
                            </span>
                          ) : (
                            <span className="text-slate-300 dark:text-slate-600">-</span>
                          )}
                        </td>
                      ))}

                      <td className="py-2 px-2.5 text-center font-mono font-bold text-purple-600 dark:text-purple-400">
                        {row.weeklyFrequency}x
                      </td>

                      <td className="py-2 px-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => startEditRow(row)}
                          className="p-1.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-blue-900/40 text-blue-600 dark:text-blue-400 transition-colors"
                          title="Uredi satnice"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ========================================================
          5. MODAL ZA UREĐIVANJE RASPOREDA OBJEKTA (SMART MODAL)
          Omogućava:
          1. Grupno (Sve zone istovremeno)
          2. Po Režimima (Ambijent, Plus, Minus)
          3. Po Zonama (P, H, V, S, Z)
          ======================================================== */}
      {editingStore && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl max-w-2xl w-full p-4 sm:p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            {/* Modal Zaglavlje */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Uređivanje Satnica: {editingStore.pjFull}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    LDC Centar: <strong className="text-slate-700 dark:text-slate-300">{editingStore.ldc}</strong> • Izvor: <strong className="text-slate-700 dark:text-slate-300">{editingStore.source}</strong>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeStoreEditModal}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Izbor načina uređivanja */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Način primjene izmjena:
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setStoreEditMode("unified")}
                  className={`p-2 rounded-xl border text-left transition-all ${
                    storeEditMode === "unified"
                      ? "border-blue-500 bg-blue-50/60 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-semibold ring-1 ring-blue-500"
                      : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100"
                  }`}
                >
                  <span className="text-xs font-bold block">1. Grupno (Sve Zone)</span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">
                    Ista satnica za Ambijent, Plus i Minus
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setStoreEditMode("by_regime")}
                  className={`p-2 rounded-xl border text-left transition-all ${
                    storeEditMode === "by_regime"
                      ? "border-blue-500 bg-blue-50/60 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-semibold ring-1 ring-blue-500"
                      : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100"
                  }`}
                >
                  <span className="text-xs font-bold block">2. Po Režimima</span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">
                    Odvojeno Ambijent, Plus i Minus
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setStoreEditMode("by_zone")}
                  className={`p-2 rounded-xl border text-left transition-all ${
                    storeEditMode === "by_zone"
                      ? "border-blue-500 bg-blue-50/60 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-semibold ring-1 ring-blue-500"
                      : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100"
                  }`}
                >
                  <span className="text-xs font-bold block">3. Razgrupisano po Zonama</span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">
                    Svaka zona (P, H, V, S, Z) posebno
                  </span>
                </button>
              </div>
            </div>

            {/* A) UNIFIED MODE FORMA */}
            {storeEditMode === "unified" && (
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Unesite termin isporuke za dane u sedmici. Ove satnice će biti primijenjene na{" "}
                  <strong>sve logističke zone ovog objekta</strong> ({editingStore.lines.map((l) => l.zone).join(", ")}).
                </div>

                <div className="grid grid-cols-6 gap-2">
                  {DAYS.map((d) => (
                    <div key={d.key} className="space-y-1">
                      <label className="text-[11px] font-mono font-bold text-slate-700 dark:text-slate-300 block text-center">
                        {d.label}
                      </label>
                      <Input
                        type="text"
                        placeholder="--:--"
                        value={storeEditUnifiedTimes[d.key] || ""}
                        onChange={(e) =>
                          setStoreEditUnifiedTimes({
                            ...storeEditUnifiedTimes,
                            [d.key]: e.target.value,
                          })
                        }
                        className="h-8 text-xs font-mono text-center bg-white dark:bg-slate-900"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* B) BY REGIME FORMA */}
            {storeEditMode === "by_regime" && (
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                {["Ambijent", "Plus", "Minus"].map((reg) => {
                  const rStyle = REGIME_COLORS[reg];
                  const hasThisRegime = editingStore.regimes.includes(reg);

                  return (
                    <div
                      key={reg}
                      className={`p-2.5 rounded-lg border space-y-2 ${
                        hasThisRegime
                          ? "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"
                          : "opacity-60 bg-slate-100 dark:bg-slate-800/30 border-dashed"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className={`text-xs font-bold ${rStyle.badgeBg}`}>
                          {reg}
                        </Badge>
                        {!hasThisRegime && (
                          <span className="text-[10px] text-slate-400 font-mono">Objekat trenutno nema ovaj režim</span>
                        )}
                      </div>

                      <div className="grid grid-cols-6 gap-2">
                        {DAYS.map((d) => (
                          <div key={d.key} className="space-y-0.5">
                            <span className="text-[10px] font-mono text-slate-500 block text-center">{d.label}</span>
                            <Input
                              type="text"
                              placeholder="--:--"
                              value={storeEditRegimeTimes[reg]?.[d.key] || ""}
                              onChange={(e) =>
                                setStoreEditRegimeTimes({
                                  ...storeEditRegimeTimes,
                                  [reg]: {
                                    ...storeEditRegimeTimes[reg],
                                    [d.key]: e.target.value,
                                  },
                                })
                              }
                              className="h-7 text-xs font-mono text-center bg-white dark:bg-slate-900"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* C) BY ZONE FORMA */}
            {storeEditMode === "by_zone" && (
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5 max-h-60 overflow-y-auto">
                {editingStore.lines.map((line) => {
                  const zRow = storeEditZoneTimes[line.id] || line;

                  return (
                    <div key={line.id} className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <WmsZoneBadge code={line.zone} size="md" />
                          <span className="font-bold text-xs text-slate-800 dark:text-slate-200">
                            ({line.regime})
                          </span>
                          <span className="text-[10px] text-slate-400">
                            - {getWmsZoneDescription(line.zone)}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-6 gap-1.5">
                        {DAYS.map((d) => (
                          <div key={d.key}>
                            <Input
                              type="text"
                              placeholder="--:--"
                              value={zRow[d.key] || ""}
                              onChange={(e) =>
                                setStoreEditZoneTimes({
                                  ...storeEditZoneTimes,
                                  [line.id]: {
                                    ...zRow,
                                    [d.key]: e.target.value,
                                  },
                                })
                              }
                              className="h-7 text-xs font-mono text-center bg-slate-50 dark:bg-slate-800"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Modal Dugmad */}
            <div className="flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={closeStoreEditModal}
                className="text-xs"
              >
                Otkaži
              </Button>
              <Button
                size="sm"
                onClick={saveStoreEditModal}
                className="text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Spremi i Primijeni Satnice</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
