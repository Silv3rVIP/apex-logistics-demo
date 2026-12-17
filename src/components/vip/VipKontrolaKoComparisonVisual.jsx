"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Building2,
  Package,
  Calendar,
  Layers,
  Search,
  Info,
  AlertTriangle,
  CheckCircle2,
  Camera,
  FileText,
} from "lucide-react";
import { VipKontrolaMediaModal } from "@/components/vip/VipKontrolaMediaModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/components/table";
import { ColumnVisibilityMenu } from "@/components/table/components/ColumnVisibilityMenu";
import { useColumnSettings } from "@/lib/use-column-settings";
import {
  createTextColumn,
  createNumberColumn,
  createPercentColumn,
} from "@/components/table/column-helpers";
import { formatNumberEU, formatPercentEU } from "@/lib/utils";

export function VipKontrolaKoComparisonVisual({
  warehouse = "tuzla",
  summary = {},
  dobavljaci = [],
  artikli = [],
  trend = [],
  records = [],
  isLoading = false,
  searchTerm = "",
  nvKol = "Kol",
  onlyDetections: controlledOnlyDetections,
  onToggleOnlyDetections,
  mode = "full", // "full" | "short"
  onColumnConfigChange,
}) {
  const [activeSubTab, setActiveSubTab] = useState("dobavljaci"); // "dobavljaci" | "artikli" | "trend" | "detalji"
  const [localSearch, setLocalSearch] = useState("");
  const [internalOnlyDetections, setInternalOnlyDetections] = useState(false);
  const [subTabFilterMode, setSubTabFilterMode] = useState("all"); // "all" | "detections" | "deviations" | "media"
  const [selectedMediaRecord, setSelectedMediaRecord] = useState(null);

  const onlyDetections = controlledOnlyDetections !== undefined ? controlledOnlyDetections : internalOnlyDetections;
  const setOnlyDetections = (val) => {
    if (onToggleOnlyDetections) {
      onToggleOnlyDetections(val);
    } else {
      setInternalOnlyDetections(val);
    }
  };

  const countAllRecords = records.length;
  const countDetRecords = useMemo(() => {
    return records.filter((r) => r.hasDetekcija).length;
  }, [records]);

  const countDevRecords = useMemo(() => {
    return records.filter((r) => Math.abs(r.devZapProcNv || 0) > 10).length;
  }, [records]);

  const countMediaRecords = useMemo(() => {
    return records.filter((r) => r.hasMedia).length;
  }, [records]);

  const visibleRecords = useMemo(() => {
    if (subTabFilterMode === "media") {
      return records.filter((r) => r.hasMedia);
    }
    if (subTabFilterMode === "deviations") {
      return records.filter((r) => Math.abs(r.devZapProcNv || 0) > 10);
    }
    if (subTabFilterMode === "detections" || onlyDetections) {
      return records.filter((r) => r.hasDetekcija);
    }
    return records;
  }, [records, onlyDetections, subTabFilterMode]);

  const deviationRecords = useMemo(() => {
    return records.filter((r) => Math.abs(r.devZapProcNv || 0) > 10);
  }, [records]);

  const effectiveSearch = (localSearch || searchTerm).trim();
  const isNV = nvKol === "NV";
  const unitLabel = isNV ? "KM" : "kg";

  // Helper za formatiranje datuma prijema (Excel serial number ili ISO YYYY-MM-DD u DD.MM.YYYY)
  const formatDateDisplay = (val) => {
    if (!val) return "";
    if (typeof val === "number" || /^\d{5}$/.test(String(val).trim())) {
      const serial = Number(val);
      const utcDays = serial - 25569;
      const date = new Date(utcDays * 86400 * 1000);
      const d = String(date.getUTCDate()).padStart(2, "0");
      const m = String(date.getUTCMonth() + 1).padStart(2, "0");
      const y = date.getUTCFullYear();
      return `${d}.${m}.${y}`;
    }
    const str = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
      const [y, m, d] = str.slice(0, 10).split("-");
      return `${d}.${m}.${y}`;
    }
    return str;
  };

  // Helper renderer za devijaciju (Zapisnik - Procjena) u kg ili KM
  const renderDevijacijaCell = ({ row }) => {
    const val = Number(isNV ? (row?.devZapProcNv ?? row?.devZapProcKg ?? 0) : (row?.devZapProcKg || 0));
    if (Math.abs(val) < 0.01) {
      return (
        <span className="font-mono text-[9.5px] text-emerald-600 dark:text-emerald-400 font-semibold">
          0 {unitLabel}
        </span>
      );
    }
    if (val > 0) {
      return (
        <span className="inline-block font-mono text-[9.5px] font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 px-1 py-0.2 rounded">
          +{formatNumberEU(val, 0)} {unitLabel}
        </span>
      );
    }
    return (
      <span className="font-mono text-[9.5px] text-blue-600 dark:text-blue-400 font-semibold">
        {formatNumberEU(val, 0)} {unitLabel}
      </span>
    );
  };

  // Helper renderer za devijaciju (kg) sa predznakom i obojenim bedžom
  const renderDevijacijaKgCell = ({ row }) => {
    const val = Number(row?.devZapProcKg ?? ((row?.zapKg || 0) - (row?.procKg || 0)));
    if (Math.abs(val) < 0.001) {
      return (
        <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
          0 kg
        </span>
      );
    }
    if (val > 0) {
      return (
        <span className="inline-block font-mono text-[10px] font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 px-1.5 py-0.5 rounded">
          +{formatNumberEU(val, 0)} kg
        </span>
      );
    }
    return (
      <span className="inline-block font-mono text-[10px] font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900 px-1.5 py-0.5 rounded">
        {formatNumberEU(val, 0)} kg
      </span>
    );
  };

  // Helper renderer za neto devijaciju (KM) sa predznakom, 2 decimale i obojenim bedžom
  const renderNetoDevijacijaNvCell = ({ row }) => {
    const val = Number(row?.devZapProcNv ?? ((row?.zapNv || 0) - (row?.procNv || 0)));
    if (Math.abs(val) < 0.001) {
      return (
        <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
          0,00 KM
        </span>
      );
    }
    if (val > 0) {
      return (
        <span className="inline-block font-mono text-[10px] font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 px-1.5 py-0.5 rounded">
          +{formatNumberEU(val, 2)} KM
        </span>
      );
    }
    return (
      <span className="inline-block font-mono text-[10px] font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900 px-1.5 py-0.5 rounded">
        {formatNumberEU(val, 2)} KM
      </span>
    );
  };

  // Helper renderer za realizaciju KO %
  const renderRealizacijaCell = ({ row }) => {
    const pct = Number(isNV ? (row?.realizacijaKoNvPct ?? row?.realizacijaKoPct ?? 0) : (row?.realizacijaKoPct || 0));
    const isHigh = pct >= 80;
    const isLow = pct < 40;
    return (
      <span
        className={`inline-block font-mono text-[9px] font-bold px-1.5 py-0.5 rounded ${
          isHigh
            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
            : isLow
            ? "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
            : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
        }`}
      >
        {formatPercentEU(pct / 100)}
      </span>
    );
  };

  // 1. Kolone za Dobavljače
  const dobavljaciColumns = useMemo(() => [
    createTextColumn("dob", "Dobavljač", {
      id: "dob",
      width: 260,
      bold: true,
      truncate: true,
    }),
    createNumberColumn("count", "Prijema", {
      id: "count",
      width: 70,
      decimals: 0,
      align: "center",
      headerBg: "bg-slate-100/90 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100",
    }),
    createNumberColumn(isNV ? "ulazNv" : "ulaz", isNV ? "Ulaz (KM)" : "Ulaz (kg)", {
      id: "ulaz",
      width: 115,
      decimals: 0,
      headerBg: "bg-slate-100/90 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100",
    }),
    // Procjena Tehnologa i Zapisnik (Kategorija 1: Kontrola prijema)
    createNumberColumn(isNV ? "procNv" : "procKg", isNV ? "Procjena Tehnologa (KM)" : "Procjena Tehnologa (kg)", {
      id: "proc",
      width: 145,
      decimals: 0,
      headerBg: "bg-purple-50 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200 border-l border-purple-200/70 dark:border-purple-800/70",
      cellBg: "bg-purple-50/20 dark:bg-purple-950/15",
    }),
    createPercentColumn(isNV ? "procNvPct" : "procPct", "Proc. %", {
      id: "procPct",
      width: 75,
      decimals: 1,
      headerBg: "bg-purple-50 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200",
      cellBg: "bg-purple-50/20 dark:bg-purple-950/15",
    }),
    createNumberColumn(isNV ? "zapNv" : "zapKg", isNV ? "Zapisnik (KM)" : "Zapisnik (kg)", {
      id: "zap",
      width: 115,
      decimals: 0,
      bold: true,
      headerBg: "bg-purple-50 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200",
      cellBg: "bg-purple-50/20 dark:bg-purple-950/15",
    }),
    createPercentColumn(isNV ? "zapNvPct" : "zapPct", "Zap. %", {
      id: "zapPct",
      width: 75,
      decimals: 1,
      headerBg: "bg-purple-50 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200",
      cellBg: "bg-purple-50/20 dark:bg-purple-950/15",
    }),
    // Devijacija (Kategorija 5: Razlika Zapisnik vs Procjena)
    {
      id: "devZapProc",
      key: "devZapProc",
      accessor: isNV ? "devZapProcNv" : "devZapProcKg",
      header: `Devijacija (${unitLabel})`,
      label: `Devijacija (${unitLabel})`,
      width: 135,
      align: "right",
      sortable: true,
      defaultVisible: true,
      headerBg: "bg-rose-50 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200 border-l border-rose-200/70 dark:border-rose-800/70",
      cellBg: "bg-rose-50/25 dark:bg-rose-950/20",
      cellRenderer: renderDevijacijaCell,
    },
    // Knjižno Odobrenje (Kategorija 6: Realizacija)
    createNumberColumn(isNV ? "koNv" : "koKg", isNV ? "Kreirani KO (KM)" : "Kreirani KO (kg)", {
      id: "ko",
      width: 125,
      decimals: 0,
      className: "text-emerald-700 dark:text-emerald-300 font-bold",
      headerBg: "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border-l border-emerald-200/70 dark:border-emerald-800/70",
      cellBg: "bg-emerald-50/35 dark:bg-emerald-950/20",
    }),
    {
      id: "realizacijaKoPct",
      key: "realizacijaKoPct",
      accessor: isNV ? "realizacijaKoNvPct" : "realizacijaKoPct",
      header: "KO / Zap. %",
      label: "KO / Zap. %",
      width: 95,
      align: "right",
      sortable: true,
      defaultVisible: true,
      headerBg: "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200",
      cellBg: "bg-emerald-50/35 dark:bg-emerald-950/20",
      cellRenderer: renderRealizacijaCell,
    },
    createNumberColumn(isNV ? "devZapKoNv" : "devZapKoKg", isNV ? "Razlika (Zap-KO) KM" : "Razlika (Zap - KO)", {
      id: "devZapKo",
      width: 130,
      decimals: 0,
      className: "text-slate-600 dark:text-slate-400 font-semibold",
    }),
  ], [isNV, unitLabel]);

  // 2. Kolone za Artikle
  const artikliColumns = useMemo(() => [
    createTextColumn("sifra", "Šifra artikla", { id: "sifra", width: 90, mono: true, bold: true }),
    {
      id: "sifraNaziv",
      key: "sifraNaziv",
      accessor: (r) => (r.sifra && r.artikal && !r.artikal.startsWith(r.sifra) ? `${r.sifra} - ${r.artikal}` : (r.artikal || r.sifra || "")),
      header: "Šifra - Naziv Artikla",
      label: "Šifra - Naziv Artikla",
      width: 250,
      truncate: true,
      bold: true,
      cellRenderer: ({ row }) => {
        const val = row?.sifra && row?.artikal && !row.artikal.startsWith(row.sifra)
          ? `${row.sifra} - ${row.artikal}`
          : (row?.artikal || row?.sifra || "-");
        return (
          <span className="block text-[9.5px] truncate font-bold text-slate-900 dark:text-slate-100" title={val}>
            {val}
          </span>
        );
      },
    },
    createNumberColumn("nc", "NC (KM/kg)", { id: "nc", width: 85, decimals: 2 }),
    createNumberColumn("count", "Prijema", {
      id: "count",
      width: 70,
      decimals: 0,
      align: "center",
      headerBg: "bg-slate-100/90 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100",
    }),
    createNumberColumn(isNV ? "ulazNv" : "ulaz", isNV ? "Ulaz (KM)" : "Ulaz (kg)", {
      id: "ulaz",
      width: 115,
      decimals: 0,
      headerBg: "bg-slate-100/90 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100",
    }),
    // Stanje VP (Kategorija 1: Zalihe LDC)
    createNumberColumn(isNV ? "stanjeVpNv" : "stanjeVpKg", isNV ? "Stanje VP (KM)" : "Stanje VP (kg)", {
      id: "stanjeVp",
      width: 120,
      decimals: 0,
      className: "text-teal-700 dark:text-teal-300 font-semibold",
      headerBg: "bg-teal-50 dark:bg-teal-950/60 text-teal-900 dark:text-teal-200 border-l border-teal-200/70 dark:border-teal-800/70",
      cellBg: "bg-teal-50/35 dark:bg-teal-950/20",
    }),
    createPercentColumn(isNV ? "stanjeVpNvPct" : "stanjeVpPct", "VP %", {
      id: "stanjeVpPct",
      width: 70,
      decimals: 1,
      headerBg: "bg-teal-50 dark:bg-teal-950/60 text-teal-900 dark:text-teal-200",
      cellBg: "bg-teal-50/35 dark:bg-teal-950/20",
    }),
    // Prodaja MP (Kategorija 2: Maloprodaja 120 MPJ) - Premješteno poslije Stanja VP
    createNumberColumn(isNV ? "prodatoNv" : "prodatoKg", isNV ? "Prodaja MP (KM)" : "Prodaja MP (kg)", {
      id: "prodato",
      width: 125,
      decimals: 0,
      className: "text-blue-700 dark:text-blue-300 font-bold",
      headerBg: "bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-200 border-l border-blue-200/70 dark:border-blue-800/70",
      cellBg: "bg-blue-50/35 dark:bg-blue-950/20",
    }),
    createPercentColumn(isNV ? "prodatoNvPct" : "prodatoPct", "Prodaja MP %", {
      id: "prodatoPct",
      width: 80,
      decimals: 1,
      headerBg: "bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-200",
      cellBg: "bg-blue-50/35 dark:bg-blue-950/20",
    }),
    // Povrat + Otpis MP (Kategorija 3: Otpad/Kalo MP)
    createNumberColumn(isNV ? "poNv" : "poKg", isNV ? "Povrat + Otpis MP (KM)" : "Povrat + Otpis MP (kg)", {
      id: "po",
      width: 145,
      decimals: 0,
      className: "text-amber-700 dark:text-amber-300 font-semibold",
      headerBg: "bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border-l border-amber-200/70 dark:border-amber-800/70",
      cellBg: "bg-amber-50/35 dark:bg-amber-950/20",
    }),
    createPercentColumn(isNV ? "poNvPct" : "poPct", "P+O MP %", {
      id: "poPct",
      width: 80,
      decimals: 1,
      headerBg: "bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200",
      cellBg: "bg-amber-50/35 dark:bg-amber-950/20",
    }),
    // Otpis MP
    createNumberColumn(isNV ? "otpisNv" : "otpisKg", isNV ? "Otpis MP (KM)" : "Otpis MP (kg)", {
      id: "otpis",
      width: 120,
      decimals: 0,
      className: "text-amber-600 dark:text-amber-400 font-medium",
      headerBg: "bg-amber-50/70 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200",
      cellBg: "bg-amber-50/20 dark:bg-amber-950/10",
    }),
    // Povrat MP
    createNumberColumn(isNV ? "povratNv" : "povratKg", isNV ? "Povrat MP (KM)" : "Povrat MP (kg)", {
      id: "povrat",
      width: 120,
      decimals: 0,
      className: "text-amber-600 dark:text-amber-400 font-medium",
      headerBg: "bg-amber-50/70 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200",
      cellBg: "bg-amber-50/20 dark:bg-amber-950/10",
    }),
    // Procjena Tehnologa i Zapisnik (Kategorija 4: Kontrola prijema)
    createNumberColumn(isNV ? "procNv" : "procKg", isNV ? "Procjena Tehnologa (KM)" : "Procjena Tehnologa (kg)", {
      id: "proc",
      width: 145,
      decimals: 0,
      headerBg: "bg-purple-50 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200 border-l border-purple-200/70 dark:border-purple-800/70",
      cellBg: "bg-purple-50/20 dark:bg-purple-950/15",
    }),
    createPercentColumn(isNV ? "procNvPct" : "procPct", "Proc. %", {
      id: "procPct",
      width: 75,
      decimals: 1,
      headerBg: "bg-purple-50 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200",
      cellBg: "bg-purple-50/20 dark:bg-purple-950/15",
    }),
    createNumberColumn(isNV ? "zapNv" : "zapKg", isNV ? "Zapisnik (KM)" : "Zapisnik (kg)", {
      id: "zap",
      width: 115,
      decimals: 0,
      bold: true,
      headerBg: "bg-purple-50 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200",
      cellBg: "bg-purple-50/20 dark:bg-purple-950/15",
    }),
    createPercentColumn(isNV ? "zapNvPct" : "zapPct", "Zap. %", {
      id: "zapPct",
      width: 75,
      decimals: 1,
      headerBg: "bg-purple-50 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200",
      cellBg: "bg-purple-50/20 dark:bg-purple-950/15",
    }),
    // Devijacija (Kategorija 5: Razlika Zapisnik vs Procjena)
    {
      id: "devZapProc",
      key: "devZapProc",
      accessor: isNV ? "devZapProcNv" : "devZapProcKg",
      header: `Devijacija (${unitLabel})`,
      label: `Devijacija (${unitLabel})`,
      width: 135,
      align: "right",
      sortable: true,
      defaultVisible: true,
      headerBg: "bg-rose-50 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200 border-l border-rose-200/70 dark:border-rose-800/70",
      cellBg: "bg-rose-50/25 dark:bg-rose-950/20",
      cellRenderer: renderDevijacijaCell,
    },
    // Knjižno Odobrenje (Kategorija 6: Realizacija)
    createNumberColumn(isNV ? "koNv" : "koKg", isNV ? "Kreirani KO (KM)" : "Kreirani KO (kg)", {
      id: "ko",
      width: 120,
      decimals: 0,
      className: "text-emerald-700 dark:text-emerald-300 font-bold",
      headerBg: "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border-l border-emerald-200/70 dark:border-emerald-800/70",
      cellBg: "bg-emerald-50/35 dark:bg-emerald-950/20",
    }),
    {
      id: "realizacijaKoPct",
      key: "realizacijaKoPct",
      accessor: isNV ? "realizacijaKoNvPct" : "realizacijaKoPct",
      header: "Realizacija %",
      label: "Realizacija %",
      width: 95,
      align: "right",
      sortable: true,
      defaultVisible: true,
      headerBg: "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200",
      cellBg: "bg-emerald-50/35 dark:bg-emerald-950/20",
      cellRenderer: renderRealizacijaCell,
    },
  ], [isNV, unitLabel]);

  // 3. Kolone za Mjesečni Trend
  const trendColumns = useMemo(() => [
    createTextColumn("naziv", "Mjesec (2026)", { id: "naziv", width: 130, bold: true }),
    createNumberColumn("count", "Prijema", {
      id: "count",
      width: 75,
      decimals: 0,
      align: "center",
      headerBg: "bg-slate-100/90 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100",
    }),
    createNumberColumn(isNV ? "ulazNv" : "ulaz", isNV ? "Ulaz (KM)" : "Ulaz (kg)", {
      id: "ulaz",
      width: 120,
      decimals: 0,
      headerBg: "bg-slate-100/90 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100",
    }),
    // Prodaja MP (Maloprodaja)
    createNumberColumn(isNV ? "prodatoNv" : "prodatoKg", isNV ? "Prodaja MP (KM)" : "Prodaja MP (kg)", {
      id: "prodato",
      width: 125,
      decimals: 0,
      className: "text-blue-700 dark:text-blue-300 font-bold",
      headerBg: "bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-200 border-l border-blue-200/70 dark:border-blue-800/70",
      cellBg: "bg-blue-50/35 dark:bg-blue-950/20",
    }),
    createPercentColumn(isNV ? "prodatoNvPct" : "prodatoPct", "Prodaja MP %", {
      id: "prodatoPct",
      width: 80,
      decimals: 1,
      headerBg: "bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-200",
      cellBg: "bg-blue-50/35 dark:bg-blue-950/20",
    }),
    // Povrat + Otpis MP (Kategorija 3: Otpad/Kalo MP)
    createNumberColumn(isNV ? "poNv" : "poKg", isNV ? "Povrat + Otpis MP (KM)" : "Povrat + Otpis MP (kg)", {
      id: "po",
      width: 145,
      decimals: 0,
      className: "text-amber-700 dark:text-amber-300 font-semibold",
      headerBg: "bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border-l border-amber-200/70 dark:border-amber-800/70",
      cellBg: "bg-amber-50/35 dark:bg-amber-950/20",
    }),
    createPercentColumn(isNV ? "poNvPct" : "poPct", "P+O MP %", {
      id: "poPct",
      width: 80,
      decimals: 1,
      headerBg: "bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200",
      cellBg: "bg-amber-50/35 dark:bg-amber-950/20",
    }),
    // Otpis MP
    createNumberColumn(isNV ? "otpisNv" : "otpisKg", isNV ? "Otpis MP (KM)" : "Otpis MP (kg)", {
      id: "otpis",
      width: 120,
      decimals: 0,
      className: "text-amber-600 dark:text-amber-400 font-medium",
      headerBg: "bg-amber-50/70 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200",
      cellBg: "bg-amber-50/20 dark:bg-amber-950/10",
    }),
    // Povrat MP
    createNumberColumn(isNV ? "povratNv" : "povratKg", isNV ? "Povrat MP (KM)" : "Povrat MP (kg)", {
      id: "povrat",
      width: 120,
      decimals: 0,
      className: "text-amber-600 dark:text-amber-400 font-medium",
      headerBg: "bg-amber-50/70 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200",
      cellBg: "bg-amber-50/20 dark:bg-amber-950/10",
    }),
    // Procjena Tehnologa i Zapisnik (Kategorija 4: Kontrola prijema)
    createNumberColumn(isNV ? "procNv" : "procKg", isNV ? "Procjena Tehnologa (KM)" : "Procjena Tehnologa (kg)", {
      id: "proc",
      width: 145,
      decimals: 0,
      headerBg: "bg-purple-50 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200 border-l border-purple-200/70 dark:border-purple-800/70",
      cellBg: "bg-purple-50/20 dark:bg-purple-950/15",
    }),
    createPercentColumn(isNV ? "procNvPct" : "procPct", "Proc. %", {
      id: "procPct",
      width: 80,
      decimals: 1,
      headerBg: "bg-purple-50 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200",
      cellBg: "bg-purple-50/20 dark:bg-purple-950/15",
    }),
    createNumberColumn(isNV ? "zapNv" : "zapKg", isNV ? "Zapisnik (KM)" : "Zapisnik (kg)", {
      id: "zap",
      width: 120,
      decimals: 0,
      bold: true,
      headerBg: "bg-purple-50 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200",
      cellBg: "bg-purple-50/20 dark:bg-purple-950/15",
    }),
    createPercentColumn(isNV ? "zapNvPct" : "zapPct", "Zap. %", {
      id: "zapPct",
      width: 80,
      decimals: 1,
      headerBg: "bg-purple-50 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200",
      cellBg: "bg-purple-50/20 dark:bg-purple-950/15",
    }),
    // Devijacija (Kategorija 5: Razlika Zapisnik vs Procjena)
    {
      id: "devZapProc",
      key: "devZapProc",
      accessor: isNV ? "devZapProcNv" : "devZapProcKg",
      header: `Devijacija (${unitLabel})`,
      label: `Devijacija (${unitLabel})`,
      width: 140,
      align: "right",
      sortable: true,
      defaultVisible: true,
      headerBg: "bg-rose-50 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200 border-l border-rose-200/70 dark:border-rose-800/70",
      cellBg: "bg-rose-50/25 dark:bg-rose-950/20",
      cellRenderer: renderDevijacijaCell,
    },
    // Knjižno Odobrenje (Kategorija 6: Realizacija)
    createNumberColumn(isNV ? "koNv" : "koKg", isNV ? "Kreirani KO (KM)" : "Kreirani KO (kg)", {
      id: "ko",
      width: 120,
      decimals: 0,
      className: "text-emerald-700 dark:text-emerald-300 font-bold",
      headerBg: "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border-l border-emerald-200/70 dark:border-emerald-800/70",
      cellBg: "bg-emerald-50/35 dark:bg-emerald-950/20",
    }),
    {
      id: "realizacijaKoPct",
      key: "realizacijaKoPct",
      accessor: isNV ? "realizacijaKoNvPct" : "realizacijaKoPct",
      header: "Realizacija %",
      label: "Realizacija %",
      width: 95,
      align: "right",
      sortable: true,
      defaultVisible: true,
      headerBg: "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200",
      cellBg: "bg-emerald-50/35 dark:bg-emerald-950/20",
      cellRenderer: renderRealizacijaCell,
    },
  ], [isNV, unitLabel]);

  // 4. Kolone za Pojedinačne Prijeme & Zapisnike
  const prijemiColumns = useMemo(() => [
    createTextColumn("id", "ID Prijema", { id: "id", width: 95, mono: true, bold: true }),
    ...(warehouse === "all" ? [{
      id: "warehouse",
      key: "warehouse",
      accessor: (r) => (r.warehouse === "sarajevo" ? "LDC Sarajevo" : "LDC Tuzla"),
      header: "Skladište",
      label: "Skladište",
      width: 95,
      cellRenderer: ({ row }) => {
        const isSa = row?.warehouse === "sarajevo";
        return (
          <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${
            isSa
              ? "bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 border border-purple-300 dark:border-purple-800"
              : "bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-300 dark:border-blue-800"
          }`}>
            {isSa ? "Sarajevo" : "Tuzla"}
          </span>
        );
      },
    }] : []),
    {
      id: "datum",
      key: "datum",
      accessor: "datum",
      header: "Datum",
      label: "Datum",
      width: 90,
      mono: true,
      cellRenderer: ({ row }) => (
        <span className="font-mono text-xs">{formatDateDisplay(row?.datum)}</span>
      ),
    },
    createNumberColumn("smjena", "Smj.", { id: "smjena", width: 55, align: "center" }),
    createTextColumn("racun", "Račun", { id: "racun", width: 120, truncate: true }),
    createTextColumn("kalk", "Kalk.", { id: "kalk", width: 75, mono: true }),
    {
      id: "uslovno",
      key: "uslovno",
      accessor: "uslovno",
      header: "Status",
      label: "Status",
      width: 105,
      cellRenderer: ({ row }) => {
        const usl = String(row?.uslovno || "").trim();
        const isUslovni = /uslovn|odbij/i.test(usl);
        const hasDet = Boolean(row?.hasDetekcija);
        if (isUslovni) {
          return (
            <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
              {usl}
            </span>
          );
        }
        if (hasDet) {
          return (
            <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border border-rose-200 dark:border-rose-900">
              Detekcija
            </span>
          );
        }
        return (
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
            {usl || "Redovno"}
          </span>
        );
      },
    },
    createTextColumn("dob", "Dobavljač", { id: "dob", width: 220, bold: true, truncate: true }),
    createTextColumn("sifra", "Šifra artikla", { id: "sifra", width: 90, mono: true, bold: true }),
    {
      id: "sifraNaziv",
      key: "sifraNaziv",
      accessor: (r) => (r.sifra && r.artikal && !r.artikal.startsWith(r.sifra) ? `${r.sifra} - ${r.artikal}` : (r.artikal || r.sifra || "")),
      header: "Šifra - Naziv Artikla",
      label: "Šifra - Naziv Artikla",
      width: 250,
      truncate: true,
      cellRenderer: ({ row }) => {
        const val = row?.sifra && row?.artikal && !row.artikal.startsWith(row.sifra)
          ? `${row.sifra} - ${row.artikal}`
          : (row?.artikal || row?.sifra || "-");
        return (
          <span className="block text-[9.5px] truncate font-medium text-slate-900 dark:text-slate-100" title={val}>
            {val}
          </span>
        );
      },
    },
    createNumberColumn("nc", "NbC (KM)", { id: "nc", width: 80, decimals: 2 }),
    createNumberColumn(isNV ? "ulazNv" : "ulaz", isNV ? "Ulaz (KM)" : "Količina (kg)", {
      id: "ulaz",
      width: 105,
      decimals: 0,
      headerBg: "bg-slate-100/90 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100",
    }),
    // Procjena Tehnologa i Zapisnik (Kontrola prijema)
    createNumberColumn(isNV ? "procNv" : "procKg", isNV ? "Proc. Tehnologa (KM)" : "Proc. Tehnologa (kg)", {
      id: "proc",
      width: 125,
      decimals: 0,
      headerBg: "bg-purple-50 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200 border-l border-purple-200/70 dark:border-purple-800/70",
      cellBg: "bg-purple-50/20 dark:bg-purple-950/15",
    }),
    createPercentColumn(isNV ? "procNvPct" : "procPct", "Proc. %", {
      id: "procPct",
      width: 70,
      decimals: 1,
      headerBg: "bg-purple-50 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200",
      cellBg: "bg-purple-50/20 dark:bg-purple-950/15",
    }),
    createNumberColumn(isNV ? "zapNv" : "zapKg", isNV ? "Zap. (KM)" : "Zap. (kg)", {
      id: "zap",
      width: 100,
      decimals: 0,
      bold: true,
      headerBg: "bg-sky-50 dark:bg-sky-950/60 text-sky-900 dark:text-sky-200 border-l border-sky-200/70 dark:border-sky-800/70",
      cellBg: "bg-sky-50/20 dark:bg-sky-950/15",
    }),
    createPercentColumn(isNV ? "zapNvPct" : "zapPct", "Zap. %", {
      id: "zapPct",
      width: 70,
      decimals: 1,
      headerBg: "bg-sky-50 dark:bg-sky-950/60 text-sky-900 dark:text-sky-200",
      cellBg: "bg-sky-50/20 dark:bg-sky-950/15",
    }),
    // Devijacija
    {
      id: "devZapProc",
      key: "devZapProc",
      accessor: isNV ? "devZapProcNv" : "devZapProcKg",
      header: `Devijacija (${unitLabel})`,
      label: `Devijacija (${unitLabel})`,
      width: 115,
      align: "right",
      sortable: true,
      defaultVisible: true,
      headerBg: "bg-rose-50 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200 border-l border-rose-200/70 dark:border-rose-800/70",
      cellBg: "bg-rose-50/25 dark:bg-rose-950/20",
      cellRenderer: renderDevijacijaCell,
    },
    {
      id: "devZapProcNv",
      key: "devZapProcNv",
      accessor: "devZapProcNv",
      header: "Neto Dev. (KM)",
      label: "Neto Devijacija (KM)",
      width: 125,
      align: "right",
      sortable: true,
      defaultVisible: true,
      headerBg: "bg-rose-50 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200",
      cellBg: "bg-rose-50/25 dark:bg-rose-950/20",
      cellRenderer: renderNetoDevijacijaNvCell,
    },
    // Knjižno Odobrenje
    createNumberColumn(isNV ? "koNv" : "koKg", isNV ? "KO (KM)" : "KO Prijem (kg)", {
      id: "ko",
      width: 105,
      decimals: 0,
      className: "text-emerald-700 dark:text-emerald-300 font-bold",
      headerBg: "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border-l border-emerald-200/70 dark:border-emerald-800/70",
      cellBg: "bg-emerald-50/35 dark:bg-emerald-950/20",
    }),
    createTextColumn("karakteristike", "Karakteristike neuslovnosti", { id: "karakteristike", width: 240, truncate: true }),
    createTextColumn("odlukaTrading", "Odluka Tradinga", { id: "odlukaTrading", width: 140, truncate: true }),
    {
      id: "prilozi",
      key: "prilozi",
      accessor: (r) => `${r.qualityUrl ? "Dokumenti " : ""}${r.photoCount ? `Slike ${r.photoCount}` : ""}`,
      header: "Prilozi",
      label: "Prilozi (Slike / Dok.)",
      width: 120,
      align: "center",
      sortable: false,
      defaultVisible: true,
      cellRenderer: ({ row }) => {
        const hasDoc = Boolean(row?.qualityUrl);
        const photoCnt = Number(row?.photoCount || 0);
        if (!hasDoc && photoCnt === 0) {
          return <span className="text-[10px] text-slate-400 dark:text-slate-600">—</span>;
        }
        return (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedMediaRecord(row);
            }}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/60 dark:hover:bg-sky-900/70 border border-sky-200 dark:border-sky-800 text-[10px] font-semibold text-sky-800 dark:text-sky-200 transition-colors cursor-pointer"
            title="Otvori slike i SharePoint dokumentaciju prijema"
          >
            {hasDoc && <FileText className="w-3 h-3 text-indigo-600 dark:text-indigo-400 shrink-0" />}
            {photoCnt > 0 && (
              <span className="inline-flex items-center gap-0.5 font-mono">
                <Camera className="w-3 h-3 text-sky-600 dark:text-sky-400 shrink-0" />
                {photoCnt}/5
              </span>
            )}
            {!photoCnt && hasDoc && <span>Dok</span>}
          </button>
        );
      },
    },
  ], [isNV, unitLabel, warehouse]);

  // 5. Super-Header Grupe za Skraćeni Pregled (Kontrola vs Zapisnik)
  const shortViewHeaderGroups = useMemo(() => [
    {
      id: "prijem",
      label: "Prijem robe (Ulaz)",
      colSpan: warehouse === "all" ? 8 : 7,
      className: "bg-slate-100/90 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-r border-slate-300 dark:border-slate-700 text-[10px] font-bold uppercase tracking-wider",
    },
    {
      id: "procjena",
      label: "Procjena tehnologa",
      colSpan: 3,
      className: "bg-purple-100 dark:bg-purple-950/80 text-purple-950 dark:text-purple-200 border-r-2 border-purple-300 dark:border-purple-700 text-[10px] font-bold uppercase tracking-wider",
    },
    {
      id: "zapisnik",
      label: "Zapisnik dobavljaču",
      colSpan: 3,
      className: "bg-sky-100 dark:bg-sky-950/80 text-sky-950 dark:text-sky-200 border-r-2 border-sky-300 dark:border-sky-700 text-[10px] font-bold uppercase tracking-wider",
    },
    {
      id: "devijacija",
      label: "Materijalna devijacija",
      colSpan: 2,
      className: "bg-rose-100 dark:bg-rose-950/80 text-rose-950 dark:text-rose-200 text-[10px] font-bold uppercase tracking-wider",
    },
    {
      id: "dokazi",
      label: "Dokazi",
      colSpan: 1,
      className: "bg-indigo-100/80 dark:bg-indigo-950/70 text-indigo-950 dark:text-indigo-200 border-l-2 border-indigo-300 dark:border-indigo-700 text-[10px] font-bold uppercase tracking-wider",
    },
  ], [warehouse]);

  // 6. Kolone za Skraćeni Pregled (Kontrola vs Zapisnik) - Tačan redoslijed po korisničkoj specifikaciji:
  // 1. ID Prijema, 2. Datum, 3. Dobavljač, 4. Šifra artikla, 5. Šifra - Naziv Artikla, 6. NbC (KM), 7. Količina (kg)
  // 8. Procjena tehnologa % -> 9. Procjena tehnologa (kg) -> 10. Procjena tehnologa NV (KM)
  // 11. Zapisnik % -> 12. Zapisnik (kg) -> 13. Zapisnik NV (KM)
  // 14. Devijacija (kg) -> 15. Neto Devijacija (KM)
  const shortPrijemiColumns = useMemo(() => [
    createTextColumn("id", "ID Prijema", { width: 95, mono: true, bold: true, group: "prijem" }),
    ...(warehouse === "all" ? [{
      id: "warehouse",
      key: "warehouse",
      accessor: (r) => (r.warehouse === "sarajevo" ? "LDC Sarajevo" : "LDC Tuzla"),
      header: "Skladište",
      label: "Skladište",
      width: 95,
      group: "prijem",
      cellRenderer: ({ row }) => {
        const isSa = row?.warehouse === "sarajevo";
        return (
          <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${
            isSa
              ? "bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 border border-purple-300 dark:border-purple-800"
              : "bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-300 dark:border-blue-800"
          }`}>
            {isSa ? "Sarajevo" : "Tuzla"}
          </span>
        );
      },
    }] : []),
    {
      id: "datum",
      key: "datum",
      accessor: "datum",
      header: "Datum",
      label: "Datum",
      width: 90,
      mono: true,
      group: "prijem",
      cellRenderer: ({ row }) => (
        <span className="font-mono text-xs">{formatDateDisplay(row?.datum)}</span>
      ),
    },
    createTextColumn("dob", "Dobavljač", { width: 230, bold: true, truncate: true, group: "prijem" }),
    createTextColumn("sifra", "Šifra artikla", {
      width: 95,
      mono: true,
      bold: true,
      group: "prijem",
    }),
    {
      id: "sifraNaziv",
      key: "sifraNaziv",
      accessor: (r) => (r.sifra && r.artikal && !r.artikal.startsWith(r.sifra) ? `${r.sifra} - ${r.artikal}` : (r.artikal || r.sifra || "")),
      header: "Šifra - Naziv Artikla",
      label: "Šifra - Naziv Artikla",
      width: 250,
      truncate: true,
      group: "prijem",
      cellRenderer: ({ row }) => {
        const val = row?.sifra && row?.artikal && !row.artikal.startsWith(row.sifra)
          ? `${row.sifra} - ${row.artikal}`
          : (row?.artikal || row?.sifra || "-");
        return (
          <span className="block text-[9.5px] truncate font-medium text-slate-900 dark:text-slate-100" title={val}>
            {val}
          </span>
        );
      },
    },
    createNumberColumn("nc", "NbC (KM)", {
      width: 85,
      decimals: 2,
      group: "prijem",
      headerBg: "bg-slate-100/90 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100",
    }),
    createNumberColumn("ulaz", "Količina (kg)", {
      width: 105,
      decimals: 0,
      group: "prijem",
      headerBg: "bg-slate-100/90 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100",
    }),
    // Grupa 1: Procjena Tehnologa (Ljubičasti ton)
    createPercentColumn("procPct", "Procjena tehnologa %", {
      width: 125,
      decimals: 1,
      group: "procjena",
      headerBg: "bg-purple-100/90 dark:bg-purple-950/70 text-purple-950 dark:text-purple-200 border-l-2 border-purple-300 dark:border-purple-700",
      cellBg: "bg-purple-50/50 dark:bg-purple-950/25 border-l-2 border-purple-200/80 dark:border-purple-800/80",
    }),
    createNumberColumn("procKg", "Procjena tehnologa (kg)", {
      width: 130,
      decimals: 0,
      group: "procjena",
      headerBg: "bg-purple-100/90 dark:bg-purple-950/70 text-purple-950 dark:text-purple-200",
      cellBg: "bg-purple-50/50 dark:bg-purple-950/25",
    }),
    createNumberColumn("procNv", "Procjena tehnologa NV (KM)", {
      width: 145,
      decimals: 2,
      bold: true,
      group: "procjena",
      headerBg: "bg-purple-100/90 dark:bg-purple-950/70 text-purple-950 dark:text-purple-200 border-r-2 border-purple-300 dark:border-purple-700",
      cellBg: "bg-purple-50/50 dark:bg-purple-950/25 border-r-2 border-purple-200/80 dark:border-purple-800/80",
    }),
    // Grupa 2: Zapisnik Dobavljaču (Plavi/Sky ton - diferencirana pozadina i obrubi)
    createPercentColumn("zapPct", "Zapisnik %", {
      width: 90,
      decimals: 1,
      group: "zapisnik",
      headerBg: "bg-sky-100/90 dark:bg-sky-950/70 text-sky-950 dark:text-sky-200 border-l-2 border-sky-300 dark:border-sky-700",
      cellBg: "bg-sky-50/50 dark:bg-sky-950/25 border-l-2 border-sky-200/80 dark:border-sky-800/80",
    }),
    createNumberColumn("zapKg", "Zapisnik (kg)", {
      width: 110,
      decimals: 0,
      bold: true,
      group: "zapisnik",
      headerBg: "bg-sky-100/90 dark:bg-sky-950/70 text-sky-950 dark:text-sky-200",
      cellBg: "bg-sky-50/50 dark:bg-sky-950/25",
    }),
    createNumberColumn("zapNv", "Zapisnik NV (KM)", {
      width: 130,
      decimals: 2,
      bold: true,
      group: "zapisnik",
      headerBg: "bg-sky-100/90 dark:bg-sky-950/70 text-sky-950 dark:text-sky-200 border-r-2 border-sky-300 dark:border-sky-700",
      cellBg: "bg-sky-50/50 dark:bg-sky-950/25 border-r-2 border-sky-200/80 dark:border-sky-800/80",
    }),
    // Grupa 3: Materijalna Devijacija
    {
      id: "devZapProcKg",
      key: "devZapProcKg",
      accessor: "devZapProcKg",
      header: "Devijacija (kg)",
      label: "Devijacija (kg)",
      width: 120,
      align: "right",
      sortable: true,
      defaultVisible: true,
      group: "devijacija",
      headerBg: "bg-rose-100/70 dark:bg-rose-950/60 text-rose-950 dark:text-rose-200 border-l-2 border-rose-300 dark:border-rose-700",
      cellBg: "bg-rose-50/30 dark:bg-rose-950/20 border-l-2 border-rose-200/80 dark:border-rose-800/80",
      cellRenderer: renderDevijacijaKgCell,
    },
    {
      id: "devZapProcNv",
      key: "devZapProcNv",
      accessor: "devZapProcNv",
      header: "Neto Devijacija (KM)",
      label: "Neto Devijacija (KM)",
      width: 140,
      align: "right",
      sortable: true,
      defaultVisible: true,
      group: "devijacija",
      headerBg: "bg-rose-100/70 dark:bg-rose-950/60 text-rose-950 dark:text-rose-200",
      cellBg: "bg-rose-50/30 dark:bg-rose-950/20",
      cellRenderer: renderNetoDevijacijaNvCell,
    },
    {
      id: "prilozi",
      key: "prilozi",
      accessor: (r) => `${r.qualityUrl ? "Dokumenti " : ""}${r.photoCount ? `Slike ${r.photoCount}` : ""}`,
      header: "Prilozi",
      label: "Prilozi (Slike / Dok.)",
      width: 115,
      align: "center",
      sortable: false,
      defaultVisible: true,
      group: "dokazi",
      headerBg: "bg-indigo-50/90 dark:bg-indigo-950/60 text-indigo-950 dark:text-indigo-200 border-l-2 border-indigo-300 dark:border-indigo-700",
      cellBg: "bg-indigo-50/20 dark:bg-indigo-950/15 border-l-2 border-indigo-200/80 dark:border-indigo-800/80",
      cellRenderer: ({ row }) => {
        const hasDoc = Boolean(row?.qualityUrl);
        const photoCnt = Number(row?.photoCount || 0);
        if (!hasDoc && photoCnt === 0) {
          return <span className="text-[10px] text-slate-400 dark:text-slate-600">—</span>;
        }
        return (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedMediaRecord(row);
            }}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/60 dark:hover:bg-sky-900/70 border border-sky-200 dark:border-sky-800 text-[10px] font-semibold text-sky-800 dark:text-sky-200 transition-colors cursor-pointer"
            title="Otvori slike i SharePoint dokumentaciju prijema"
          >
            {hasDoc && <FileText className="w-3 h-3 text-indigo-600 dark:text-indigo-400 shrink-0" />}
            {photoCnt > 0 && (
              <span className="inline-flex items-center gap-0.5 font-mono">
                <Camera className="w-3 h-3 text-sky-600 dark:text-sky-400 shrink-0" />
                {photoCnt}/5
              </span>
            )}
            {!photoCnt && hasDoc && <span>Dok</span>}
          </button>
        );
      },
    },
  ], [warehouse]);

  // Postavke kolona za svaki od prikaza
  const shortColSettings = useColumnSettings("vip_ko_short_cols", shortPrijemiColumns);
  const dobColSettings = useColumnSettings("vip_ko_dob_cols_v3", dobavljaciColumns);
  const artColSettings = useColumnSettings("vip_ko_art_cols", artikliColumns);
  const trendColSettings = useColumnSettings("vip_ko_trend_cols", trendColumns);
  const detaljiColSettings = useColumnSettings("vip_ko_detalji_cols", prijemiColumns);

  // Aktivne postavke u zavisnosti od mode ("short" vs "full") i activeSubTab
  const activeColSettings = useMemo(() => {
    if (mode === "short") return shortColSettings;
    if (activeSubTab === "artikli") return artColSettings;
    if (activeSubTab === "trend") return trendColSettings;
    if (activeSubTab === "detalji") return detaljiColSettings;
    return dobColSettings;
  }, [mode, activeSubTab, shortColSettings, dobColSettings, artColSettings, trendColSettings, detaljiColSettings]);

  // Sinhronizacija sa roditeljskom komponentom (VipKontrola402Page TableActions) uz zaštitu od redundantnih ciklusa
  const lastSyncRef = useRef("");
  useEffect(() => {
    if (typeof onColumnConfigChange !== "function") return;
    const hiddenArrayKey = Array.from(activeColSettings.hiddenKeys || []).sort().join(",");
    const syncKey = `${mode}_${activeSubTab}_${activeColSettings.columns.length}_${hiddenArrayKey}`;
    if (lastSyncRef.current === syncKey) return;
    lastSyncRef.current = syncKey;

    onColumnConfigChange({
      columns: activeColSettings.columns,
      hiddenKeys: activeColSettings.hiddenKeys,
      toggleColumn: activeColSettings.toggleColumn,
      resetColumns: activeColSettings.resetColumns,
    });
  }, [
    onColumnConfigChange,
    mode,
    activeSubTab,
    activeColSettings.columns,
    activeColSettings.hiddenKeys,
    activeColSettings.toggleColumn,
    activeColSettings.resetColumns,
  ]);

  const shortVisibleColIds = useMemo(() => {
    return new Set(shortColSettings.visibleColumns.map((c) => c.id || c.key));
  }, [shortColSettings.visibleColumns]);

  const activeVisibleColIds = useMemo(() => {
    return new Set(activeColSettings.visibleColumns.map((c) => c.id || c.key));
  }, [activeColSettings.visibleColumns]);

  // Ako je odabran skraćeni pregled, prikaži isključivo tabelu sa devijacijama
  if (mode === "short") {
    return (
      <div className="flex flex-col h-full w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
        {/* Short view toolbar */}
        <div className="flex flex-wrap items-center justify-between border-b border-slate-200 dark:border-slate-800 px-3.5 py-2 bg-slate-50/80 dark:bg-slate-900/80 gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <span>Prijemi & Zapisnici sa Devijacijom</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                  {formatNumberEU(deviationRecords.length, 0)} prijema
                </span>
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                Prikazani isključivo prijemi sa materijalnom devijacijom većom od ±10 KM (|Neto Devijacija| &gt; 10 KM). Tolerancije unutar &plusmn;10 KM su isključene.
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ColumnVisibilityMenu
              columns={shortColSettings.columns}
              visibleColIds={shortVisibleColIds}
              onToggleColumn={shortColSettings.toggleColumn}
              onResetColumns={shortColSettings.resetColumns}
            />
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <Input
                placeholder="Pretraži prijem, dobavljača, artikal..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                className="pl-8 h-7.5 text-xs bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700"
              />
            </div>
          </div>
        </div>

        {/* DataTable */}
        <div className="flex-1 min-h-0 overflow-hidden relative">
          <DataTable
            key={`vip_kk_short_${nvKol}`}
            data={deviationRecords}
            columns={shortColSettings.visibleColumns}
            headerGroups={shortViewHeaderGroups}
            tableId={`vip_kk_short_prijemi_${nvKol.toLowerCase()}`}
            filterText={effectiveSearch}
            isLoading={isLoading}
            showControls={false}
            density="compact"
            pagination={false}
            infiniteScroll={true}
            initialBatchSize={100}
            batchIncrement={50}
            stickyFirstColumn={true}
            borderless={true}
            getRowKey={(r) => r.id}
            className="h-full"
          />
        </div>

        {/* Short view footer */}
        <div className="border-t border-slate-200 dark:border-slate-800 px-3.5 py-1.5 bg-slate-50 dark:bg-slate-900/60 flex items-center justify-between text-[10px] text-slate-500 shrink-0">
          <div className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-amber-500" />
            <span>
              <strong>Devijacija = Zapisnik - Procjena</strong>. Prikazano <strong>{formatNumberEU(deviationRecords.length, 0)}</strong> prijema sa materijalnom devijacijom (|Neto Devijacija| &gt; 10 KM). Prijemi sa razlikom unutar tolerancije &plusmn;10 KM su isključeni.
            </span>
          </div>
          <span className="font-mono text-[9.5px]">Standardna DataTable • Infinite Scroll • Skraćeni pregled</span>
        </div>

        <VipKontrolaMediaModal
          record={selectedMediaRecord}
          isOpen={Boolean(selectedMediaRecord)}
          onClose={() => setSelectedMediaRecord(null)}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
      {/* Sub-Tabs Toolbar sa pretragom */}
      <div className="flex flex-wrap items-center justify-between border-b border-slate-200 dark:border-slate-800 px-3.5 py-2 bg-slate-50/80 dark:bg-slate-900/80 gap-2 shrink-0">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <Button
            size="sm"
            variant={activeSubTab === "dobavljaci" ? "default" : "outline"}
            className={`text-xs font-semibold h-7.5 gap-1.5 ${
              activeSubTab === "dobavljaci"
                ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                : "text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700"
            }`}
            onClick={() => setActiveSubTab("dobavljaci")}
          >
            <Building2 className="w-3.5 h-3.5" />
            Po Dobavljačima ({dobavljaci.length})
          </Button>

          <Button
            size="sm"
            variant={activeSubTab === "artikli" ? "default" : "outline"}
            className={`text-xs font-semibold h-7.5 gap-1.5 ${
              activeSubTab === "artikli"
                ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                : "text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700"
            }`}
            onClick={() => setActiveSubTab("artikli")}
          >
            <Package className="w-3.5 h-3.5" />
            Po Artiklima ({artikli.length})
          </Button>

          <Button
            size="sm"
            variant={activeSubTab === "trend" ? "default" : "outline"}
            className={`text-xs font-semibold h-7.5 gap-1.5 ${
              activeSubTab === "trend"
                ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                : "text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700"
            }`}
            onClick={() => setActiveSubTab("trend")}
          >
            <Calendar className="w-3.5 h-3.5" />
            Mjesečni Trend
          </Button>

          <Button
            size="sm"
            variant={activeSubTab === "detalji" ? "default" : "outline"}
            className={`text-xs font-semibold h-7.5 gap-1.5 ${
              activeSubTab === "detalji"
                ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                : "text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700"
            }`}
            onClick={() => setActiveSubTab("detalji")}
          >
            <Layers className="w-3.5 h-3.5" />
            Prijemi & Zapisnici ({formatNumberEU(visibleRecords.length, 0)})
          </Button>
        </div>

        {/* Dugme za brzi pregled: Svi prijemi vs Samo sa detekcijama vs Samo sa devijacijama */}
        <div className="flex items-center p-0.5 rounded-lg bg-slate-200/70 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 shadow-sm shrink-0">
          <button
            type="button"
            onClick={() => {
              setSubTabFilterMode("all");
              setOnlyDetections(false);
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
              subTabFilterMode === "all" && !onlyDetections
                ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm font-bold"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
            title="Prikaži sve prijeme (7.211)"
          >
            <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Svi ({formatNumberEU(countAllRecords, 0)})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSubTabFilterMode("detections");
              setOnlyDetections(true);
              if (activeSubTab !== "detalji") setActiveSubTab("detalji");
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
              subTabFilterMode === "detections" || (onlyDetections && subTabFilterMode !== "deviations")
                ? "bg-amber-600 hover:bg-amber-700 text-white shadow-sm font-bold"
                : "text-amber-700 dark:text-amber-400 hover:bg-amber-500/10"
            }`}
            title="Brzi pregled samo prijema na kojima su zabilježene procjene, zapisnici ili neuslovnosti"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Detekcije ({formatNumberEU(countDetRecords, 0)})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSubTabFilterMode("deviations");
              if (activeSubTab !== "detalji") setActiveSubTab("detalji");
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
              subTabFilterMode === "deviations"
                ? "bg-rose-600 hover:bg-rose-700 text-white shadow-sm font-bold"
                : "text-rose-700 dark:text-rose-400 hover:bg-rose-500/10"
            }`}
            title="Filtriraj isključivo prijeme sa materijalnom devijacijom (|Neto Devijacija| > 10 KM)"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Samo devijacije ({formatNumberEU(countDevRecords, 0)})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSubTabFilterMode("media");
              setOnlyDetections(false);
              if (activeSubTab !== "detalji") setActiveSubTab("detalji");
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
              subTabFilterMode === "media"
                ? "bg-sky-600 hover:bg-sky-700 text-white shadow-sm font-bold"
                : "text-sky-700 dark:text-sky-400 hover:bg-sky-500/10"
            }`}
            title="Prikaži samo prijeme koji imaju povezane SharePoint slike ili dokumente"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Sa prilozima ({formatNumberEU(countMediaRecords, 0)})</span>
          </button>
        </div>

        {/* Brza pretraga unutar tabele i izbornik kolona */}
        <div className="flex items-center gap-2">
          <ColumnVisibilityMenu
            columns={activeColSettings.columns}
            visibleColIds={activeVisibleColIds}
            onToggleColumn={activeColSettings.toggleColumn}
            onResetColumns={activeColSettings.resetColumns}
          />
          <div className="relative w-full sm:w-60">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <Input
              placeholder={
                activeSubTab === "dobavljaci" ? "Filtriraj dobavljača..." :
                activeSubTab === "artikli" ? "Filtriraj artikal..." : "Pretraži tabelu..."
              }
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="pl-8 h-7.5 text-xs bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700"
            />
          </div>
        </div>
      </div>

      {/* Središnje područje: Unificirana DataTable sa infinite scroll, sortom i kešom */}
      <div className="flex-1 min-h-0 overflow-hidden relative">
        {activeSubTab === "dobavljaci" && (
          <DataTable
            key={`vip_kk_dob_${nvKol}`}
            data={dobavljaci}
            columns={dobColSettings.visibleColumns}
            tableId={`vip_kk_ko_dobavljaci_${nvKol.toLowerCase()}`}
            filterText={effectiveSearch}
            isLoading={isLoading}
            showControls={false}
            density="compact"
            pagination={false}
            infiniteScroll={true}
            initialBatchSize={100}
            batchIncrement={50}
            stickyFirstColumn={true}
            borderless={true}
            getRowKey={(r) => r.dobId || r.dob}
            className="h-full"
          />
        )}

        {activeSubTab === "artikli" && (
          <DataTable
            key={`vip_kk_art_${nvKol}`}
            data={artikli}
            columns={artColSettings.visibleColumns}
            tableId={`vip_kk_ko_artikli_${nvKol.toLowerCase()}`}
            filterText={effectiveSearch}
            isLoading={isLoading}
            showControls={false}
            density="compact"
            pagination={false}
            infiniteScroll={true}
            initialBatchSize={100}
            batchIncrement={50}
            stickyFirstColumn={true}
            borderless={true}
            getRowKey={(r) => r.sifra || r.artikal}
            className="h-full"
          />
        )}

        {activeSubTab === "trend" && (
          <DataTable
            key={`vip_kk_trend_${nvKol}`}
            data={trend}
            columns={trendColSettings.visibleColumns}
            tableId={`vip_kk_ko_trend_${nvKol.toLowerCase()}`}
            filterText={effectiveSearch}
            isLoading={isLoading}
            showControls={false}
            density="compact"
            pagination={false}
            infiniteScroll={false}
            stickyFirstColumn={true}
            borderless={true}
            getRowKey={(r) => r.mjesec}
            className="h-full"
          />
        )}

        {activeSubTab === "detalji" && (
          <div className="h-full flex flex-col overflow-hidden">
            {subTabFilterMode === "deviations" ? (
              <div className="mx-3 mt-1.5 mb-1 px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800/80 flex items-center justify-between text-xs text-rose-900 dark:text-rose-200 shrink-0 shadow-sm">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                  <span>
                    Aktiviran filter devijacija: Prikazano <strong>{formatNumberEU(visibleRecords.length, 0)}</strong> prijema sa materijalnim odstupanjem (|Neto Devijacija| &gt; 10 KM) od ukupno <strong>{formatNumberEU(countAllRecords, 0)}</strong> prijema.
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-6 px-2 text-[11px] font-semibold border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900 cursor-pointer"
                  onClick={() => {
                    setSubTabFilterMode("all");
                    setOnlyDetections(false);
                  }}
                >
                  Poništi filter devijacija
                </Button>
              </div>
            ) : onlyDetections || subTabFilterMode === "detections" ? (
              <div className="mx-3 mt-1.5 mb-1 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/80 flex items-center justify-between text-xs text-amber-900 dark:text-amber-200 shrink-0 shadow-sm">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>
                    Aktiviran brzi filter: Prikazano <strong>{formatNumberEU(visibleRecords.length, 0)}</strong> prijema sa detekcijama (procjena, zapisnik ili neuslovnost) od ukupno <strong>{formatNumberEU(countAllRecords, 0)}</strong> prijema.
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-6 px-2 text-[11px] font-semibold border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900 cursor-pointer"
                  onClick={() => {
                    setSubTabFilterMode("all");
                    setOnlyDetections(false);
                  }}
                >
                  Prikaži sve prijeme
                </Button>
              </div>
            ) : null}
            <div className="flex-1 min-h-0 relative">
              <DataTable
                key={`vip_kk_prijemi_${nvKol}_${subTabFilterMode}`}
                data={visibleRecords}
                columns={detaljiColSettings.visibleColumns}
                tableId={`vip_kk_ko_prijemi_${nvKol.toLowerCase()}${onlyDetections ? "_det" : ""}`}
                filterText={effectiveSearch}
                isLoading={isLoading}
                showControls={false}
                density="compact"
                pagination={false}
                infiniteScroll={true}
                initialBatchSize={100}
                batchIncrement={50}
                stickyFirstColumn={true}
                borderless={true}
                getRowKey={(r) => r.id}
                className="h-full"
              />
            </div>
          </div>
        )}
      </div>

      {/* Footer Info Banner */}
      <div className="border-t border-slate-200 dark:border-slate-800 px-3.5 py-1.5 bg-slate-50 dark:bg-slate-900/60 flex items-center justify-between text-[10px] text-slate-500 shrink-0">
        <div className="flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-blue-500" />
          <span>
            <strong>Devijacija (Zap - Proc)</strong> je razlika između zapisnika i procjene kontrolora. <strong>Kreirani KO</strong> obuhvata sve kreirane naloge u sistemu (Robno + Kalkulacije) usklađeno sa 402 + KO.
          </span>
        </div>
        <span className="font-mono text-[9.5px]">Standardna DataTable • Infinite Scroll • Kontrola Kvaliteta {warehouse === "all" ? "LDC Tuzla + Sarajevo (VP 1004 + VP 1013)" : warehouse === "sarajevo" ? "VP 1013 (LDC Sarajevo)" : "VP 1004 (LDC Tuzla)"}</span>
      </div>

      <VipKontrolaMediaModal
        record={selectedMediaRecord}
        isOpen={Boolean(selectedMediaRecord)}
        onClose={() => setSelectedMediaRecord(null)}
      />
    </div>
  );
}
