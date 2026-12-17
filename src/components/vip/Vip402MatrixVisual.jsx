"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
  ChevronRight,
  ChevronDown,
  Building2,
  Package,
  Calendar,
  Warehouse,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { formatNumberEU, formatPercentEU } from "@/lib/utils";

export { formatNumberEU, formatPercentEU };

const INITIAL_ROW_LIMIT = 60;
const CHUNK_SIZE = 50;

export function Vip402MatrixVisual({
  title,
  mobileTitle,
  subtitle,
  icon: Icon = Building2,
  dimensionKey,
  rows = [],
  totalRow = null,
  bookmark = "402",
  nvKol = "Kol",
  baseYear = 2025,
  targetYear = 2026,
  selectedKeys = [],
  onSelect,
  isTree = false,
  controlledExpanded = null,
  onToggleExpand = null,
  defaultSort = null,
  heightClass = "h-[320px] min-h-0",
  hiddenColumnKeys = null,
}) {
  const [internalExpanded, setInternalExpanded] = useState(() => new Set());

  // Column sorting state: initialize with defaultSort if provided, otherwise target year Ulaz desc
  const [sortConfig, setSortConfig] = useState(() => {
    if (defaultSort) return defaultSort;
    return { yearKey: "yTarget", field: "Ulaz", direction: "desc" };
  });

  useEffect(() => {
    if (defaultSort) {
      setSortConfig(defaultSort);
    }
  }, [defaultSort]);

  const activeExpanded = controlledExpanded || internalExpanded;

  const toggleExpand = (nodeId, e) => {
    e.stopPropagation();
    if (onToggleExpand) {
      onToggleExpand(nodeId);
    } else {
      setInternalExpanded((prev) => {
        const next = new Set(prev);
        if (next.has(nodeId)) next.delete(nodeId);
        else next.add(nodeId);
        return next;
      });
    }
  };

  const isKO = bookmark === "KO";
  const unitLabel = nvKol === "NV" ? "KM" : "KOL";

  const handleSort = (yearKey, field) => {
    setSortConfig((prev) => {
      if (prev && prev.yearKey === yearKey && prev.field === field) {
        if (prev.direction === "desc") {
          return { yearKey, field, direction: "asc" };
        } else if (prev.direction === "asc") {
          return null; // reset sort
        }
      }
      return { yearKey, field, direction: "desc" };
    });
  };

  // Dynamically calculate table total from server totalRow or sum top-level rows
  const calculatedTotal = useMemo(() => {
    if (totalRow) {
      return totalRow;
    }

    const createBucket = () => ({ Ulaz: 0, Otpis: 0, Povrat: 0, POSum: 0, KO: 0, OU_Pct: 0, PU_Pct: 0, POU_Pct: 0, PO_KO: 0, PO_KO_U_Pct: 0 });
    const bBase = createBucket();
    const bTarget = createBucket();

    const sum = {
      id: "total",
      label: "Ukupno",
      yBase: bBase,
      yTarget: bTarget,
      y2025: bBase,
      y2026: bTarget,
    };

    if (!rows || rows.length === 0) {
      return sum;
    }

    for (const r of rows) {
      if (r.yBase) {
        bBase.Ulaz += Number(r.yBase.Ulaz || 0);
        bBase.Otpis += Number(r.yBase.Otpis || 0);
        bBase.Povrat += Number(r.yBase.Povrat || 0);
        bBase.POSum += Number(r.yBase.POSum || (r.yBase.Otpis + r.yBase.Povrat) || 0);
        bBase.KO += Number(r.yBase.KO || 0);
      }
      if (r.yTarget) {
        bTarget.Ulaz += Number(r.yTarget.Ulaz || 0);
        bTarget.Otpis += Number(r.yTarget.Otpis || 0);
        bTarget.Povrat += Number(r.yTarget.Povrat || 0);
        bTarget.POSum += Number(r.yTarget.POSum || (r.yTarget.Otpis + r.yTarget.Povrat) || 0);
        bTarget.KO += Number(r.yTarget.KO || 0);
      }
    }

    // Compute percentages on grand total
    const computeMetrics = (y) => {
      y.OU_Pct = y.Ulaz > 0 ? y.Otpis / y.Ulaz : 0;
      y.PU_Pct = y.Ulaz > 0 ? y.Povrat / y.Ulaz : 0;
      y.POU_Pct = y.Ulaz > 0 ? y.POSum / y.Ulaz : 0;
      y.PO_KO = y.POSum - (y.KO || 0);
      y.PO_KO_U_Pct = y.Ulaz > 0 ? (y.POSum - (y.KO || 0)) / y.Ulaz : 0;
    };
    computeMetrics(bBase);
    computeMetrics(bTarget);

    return sum;
  }, [rows, totalRow]);

  // Determine if only a subset of data is rendered due to query limits
  const visibleSumUlaz = useMemo(() => {
    let sum = 0;
    for (const r of rows || []) {
      const d = r.yTarget || r;
      sum += Number(d.Ulaz || 0);
    }
    return sum;
  }, [rows]);

  const isPartial = useMemo(() => {
    if (dimensionKey === "months") return false;
    if (!totalRow || !rows || rows.length === 0) return false;
    const totalUlaz = Number(totalRow?.yTarget?.Ulaz || totalRow?.Ulaz || 0);
    if (totalUlaz <= 0) return false;
    return (totalUlaz - visibleSumUlaz) > 10;
  }, [dimensionKey, totalRow, visibleSumUlaz, rows]);

  // Sort rows based on sortConfig
  const sortedRows = useMemo(() => {
    let list = [...(rows || [])];
    if (!sortConfig) return list;

    const { yearKey, field, direction } = sortConfig;
    const factor = direction === "desc" ? -1 : 1;

    const compareFn = (a, b) => {
      if (field === "monthNum") {
        const mA = a.monthNum ?? a.rawKey ?? 0;
        const mB = b.monthNum ?? b.rawKey ?? 0;
        return factor * (mA - mB);
      }
      if (field === "label") {
        return factor * (a.label || "").localeCompare(b.label || "", undefined, { numeric: true, sensitivity: "base" });
      }
      const dataA = yearKey ? (a[yearKey] || a.yTarget || {}) : a;
      const dataB = yearKey ? (b[yearKey] || b.yTarget || {}) : b;
      const valA = Number(dataA[field] ?? 0);
      const valB = Number(dataB[field] ?? 0);
      return factor * (valA - valB);
    };

    list.sort(compareFn);

    if (isTree) {
      list = list.map((node) => {
        if (node.children && node.children.length > 0) {
          const sortedChildren = [...node.children].sort(compareFn);
          return { ...node, children: sortedChildren };
        }
        return node;
      });
    }

    return list;
  }, [rows, sortConfig, isTree]);

  // Progressive infinite scroll limit
  const [visibleLimit, setVisibleLimit] = useState(INITIAL_ROW_LIMIT);

  useEffect(() => {
    setVisibleLimit(INITIAL_ROW_LIMIT);
  }, [rows, sortConfig]);

  const displayedRows = useMemo(() => {
    return sortedRows.slice(0, visibleLimit);
  }, [sortedRows, visibleLimit]);

  const handleContainerScroll = useCallback(
    (e) => {
      const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
      if (scrollHeight - scrollTop - clientHeight < 200) {
        setVisibleLimit((prev) => {
          if (prev < sortedRows.length) {
            return Math.min(prev + CHUNK_SIZE, sortedRows.length);
          }
          return prev;
        });
      }
    },
    [sortedRows.length]
  );

  // Helper to render sortable column header cell
  const renderSortTh = (yearKey, field, label, extraClass = "") => {
    const isSorted = sortConfig && sortConfig.yearKey === yearKey && sortConfig.field === field;
    const dir = isSorted ? sortConfig.direction : null;

    return (
      <th
        onClick={() => handleSort(yearKey, field)}
        className={`py-0.5 px-0.5 text-right border-r border-slate-200/70 dark:border-slate-800/70 cursor-pointer select-none transition-colors hover:bg-slate-200/80 dark:hover:bg-slate-800/80 whitespace-nowrap text-[9px] sm:text-[9.5px] ${
          isSorted
            ? "bg-cyan-500/15 dark:bg-cyan-950/50 text-cyan-800 dark:text-cyan-200 font-bold"
            : "text-slate-600 dark:text-slate-400"
        } ${extraClass}`}
        title={`Sortiraj po (${label})`}
      >
        <div className="flex items-center justify-end gap-0.5">
          <span>{label}</span>
          {isSorted && (
            <span className="text-[8px] text-cyan-600 dark:text-cyan-400 font-black">
              {dir === "desc" ? "↓" : "↑"}
            </span>
          )}
        </div>
      </th>
    );
  };

  // Metric cells renderer for 402 regular mode
  const isColHidden = useCallback(
    (key) => {
      if (!hiddenColumnKeys) return false;
      const lower = String(key).toLowerCase();
      if (Array.isArray(hiddenColumnKeys)) {
        return hiddenColumnKeys.some((k) => String(k).toLowerCase() === lower);
      }
      if (hiddenColumnKeys instanceof Set) {
        for (const k of hiddenColumnKeys) {
          if (String(k).toLowerCase() === lower) return true;
        }
      }
      return false;
    },
    [hiddenColumnKeys]
  );

  const showUlaz = !isColHidden("Ulaz");
  const showOtpis = !isColHidden("Otpis");
  const showOUPct = !isColHidden("OU_Pct") && !isColHidden("ou_pct");
  const showPovrat = !isColHidden("Povrat");
  const showPUPct = !isColHidden("PU_Pct") && !isColHidden("pu_pct");
  const showPOSum = !isColHidden("POSum") && !isColHidden("posum");
  const showPOUPct = !isColHidden("POU_Pct") && !isColHidden("pou_pct");
  const showKO = !isColHidden("KO");
  const showPO_KO = !isColHidden("PO_KO") && !isColHidden("po_ko");
  const showPO_KO_U_Pct = !isColHidden("PO_KO_U_Pct") && !isColHidden("po_ko_u_pct");

  const activeColsCount = (isKO
    ? [showUlaz, showOtpis, showOUPct, showPovrat, showPUPct, showPOSum, showPOUPct, showKO, showPO_KO, showPO_KO_U_Pct]
    : [showUlaz, showOtpis, showOUPct, showPovrat, showPUPct, showPOSum, showPOUPct]
  ).filter(Boolean).length;
  const colCountPerYear = Math.max(1, activeColsCount);

  // Metric cells renderer for 402 regular mode
  const render402MetricCells = (yData, isTarget = false) => {
    if (!yData) return null;
    const isHighOtpis = (yData.OU_Pct || 0) > 0.05 && (yData.Ulaz || 0) > 1000;
    const isHighPO = (yData.POU_Pct || 0) > 0.10 && (yData.Ulaz || 0) > 1000;

    return (
      <>
        {showUlaz && (
          <td className="py-0.5 px-0.5 text-right tabular-nums text-[8.5px] sm:text-[9.5px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-normal">
            {formatNumberEU(yData.Ulaz)}
          </td>
        )}
        {showOtpis && (
          <td className="py-0.5 px-0.5 text-right tabular-nums text-[8.5px] sm:text-[9.5px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-normal">
            {formatNumberEU(yData.Otpis)}
          </td>
        )}
        {showOUPct && (
          <td className={`py-0.5 px-0.5 text-right tabular-nums text-[8.5px] sm:text-[9.5px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap ${
            isHighOtpis ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold" : "font-normal"
          }`} title={isHighOtpis ? "Upozorenje: Visok procenat otpisa (>5% ulaza)" : undefined}>
            {formatPercentEU(yData.OU_Pct)}
          </td>
        )}
        {showPovrat && (
          <td className="py-0.5 px-0.5 text-right tabular-nums text-[8.5px] sm:text-[9.5px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-normal">
            {formatNumberEU(yData.Povrat)}
          </td>
        )}
        {showPUPct && (
          <td className="py-0.5 px-0.5 text-right tabular-nums text-[8.5px] sm:text-[9.5px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-normal">
            {formatPercentEU(yData.PU_Pct)}
          </td>
        )}
        {showPOSum && (
          <td className="py-0.5 px-0.5 text-right tabular-nums text-[8.5px] sm:text-[9.5px] font-mono tracking-tighter font-semibold text-slate-900 dark:text-slate-100 border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap">
            {formatNumberEU(yData.POSum)}
          </td>
        )}
        {showPOUPct && (
          <td className={`py-0.5 px-0.5 text-right tabular-nums text-[8.5px] sm:text-[9.5px] font-mono tracking-tighter font-bold border-r border-slate-300 dark:border-slate-700 whitespace-nowrap ${
            isHighPO ? "bg-rose-500/20 text-rose-700 dark:text-rose-300 font-black" : "text-rose-700 dark:text-rose-400"
          }`} title={isHighPO ? "Upozorenje: Visok procenat povrat+otpis (>10% ulaza)" : undefined}>
            {formatPercentEU(yData.POU_Pct)}
          </td>
        )}
      </>
    );
  };

  // Metric cells renderer for 402 + KO mode (10 columns matching Power BI screenshot)
  const renderKOMetricCells = (yData) => {
    if (!yData) return null;
    const isHighOtpis = (yData.OU_Pct || 0) > 0.05 && (yData.Ulaz || 0) > 1000;
    const isHighPO = (yData.POU_Pct || 0) > 0.08 && (yData.Ulaz || 0) > 1000;
    const isHighPU = (yData.PU_Pct || 0) > 0.02 && (yData.Ulaz || 0) > 1000;

    return (
      <>
        {/* 1. Ulaz */}
        {showUlaz && (
          <td className="py-0.5 px-0.5 text-right tabular-nums text-[8.5px] sm:text-[9.5px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-normal">
            {formatNumberEU(yData.Ulaz)}
          </td>
        )}
        {/* 2. Otpis */}
        {showOtpis && (
          <td className="py-0.5 px-0.5 text-right tabular-nums text-[8.5px] sm:text-[9.5px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-normal">
            {formatNumberEU(yData.Otpis)}
          </td>
        )}
        {/* 3. O/U */}
        {showOUPct && (
          <td
            className={`py-0.5 px-0.5 text-right tabular-nums text-[8.5px] sm:text-[9.5px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap ${
              isHighOtpis ? "bg-rose-500/20 text-rose-700 dark:text-rose-300 font-bold" : "font-normal"
            }`}
            title={isHighOtpis ? "Upozorenje: Visok procenat otpisa" : undefined}
          >
            {formatPercentEU(yData.OU_Pct)}
          </td>
        )}
        {/* 4. Povrat */}
        {showPovrat && (
          <td className="py-0.5 px-0.5 text-right tabular-nums text-[8.5px] sm:text-[9.5px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-normal">
            {formatNumberEU(yData.Povrat)}
          </td>
        )}
        {/* 5. P/U */}
        {showPUPct && (
          <td
            className={`py-0.5 px-0.5 text-right tabular-nums text-[8.5px] sm:text-[9.5px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap ${
              isHighPU ? "bg-rose-500/15 text-rose-700 dark:text-rose-300 font-medium" : "font-normal"
            }`}
          >
            {formatPercentEU(yData.PU_Pct)}
          </td>
        )}
        {/* 6. PO */}
        {showPOSum && (
          <td
            className={`py-0.5 px-0.5 text-right tabular-nums text-[8.5px] sm:text-[9.5px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-medium ${
              isHighPO ? "text-amber-600 dark:text-amber-400 font-bold" : "text-slate-900 dark:text-slate-100"
            }`}
          >
            {formatNumberEU(yData.POSum)}
          </td>
        )}
        {/* 7. PO/U */}
        {showPOUPct && (
          <td
            className={`py-0.5 px-0.5 text-right tabular-nums text-[8.5px] sm:text-[9.5px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-medium ${
              isHighPO ? "bg-rose-500/20 text-rose-700 dark:text-rose-300 font-bold" : "text-slate-700 dark:text-slate-300"
            }`}
          >
            {formatPercentEU(yData.POU_Pct)}
          </td>
        )}
        {/* 8. KO */}
        {showKO && (
          <td
            className="py-0.5 px-0.5 text-right tabular-nums text-[8.5px] sm:text-[9.5px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap text-slate-800 dark:text-slate-200"
            title="Knjižno odobrenje od dobavljača"
          >
            {formatNumberEU(yData.KO)}
          </td>
        )}
        {/* 9. PO KO */}
        {showPO_KO && (
          <td className="py-0.5 px-0.5 text-right tabular-nums text-[8.5px] sm:text-[9.5px] font-mono tracking-tighter font-semibold border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap text-slate-900 dark:text-slate-100">
            {formatNumberEU(yData.PO_KO)}
          </td>
        )}
        {/* 10. (PO-KO)/U */}
        {showPO_KO_U_Pct && (
          <td className="py-0.5 px-0.5 text-right tabular-nums text-[8.5px] sm:text-[9.5px] font-mono tracking-tighter border-r-2 border-slate-300 dark:border-slate-700 whitespace-nowrap font-bold">
            <div className="flex items-center justify-end gap-0.5">
              <span>{formatPercentEU(yData.PO_KO_U_Pct)}</span>
              {yData.PO_KO_U_Pct !== 0 && (
                <span className="text-[7.5px] text-rose-600 dark:text-rose-400">▼</span>
              )}
            </div>
          </td>
        )}
      </>
    );
  };

  return (
    <div
      className={`flex flex-col border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 shadow-sm overflow-hidden min-h-0 ${heightClass}`}
    >
      {/* Table Scrollable Container */}
      <div
        onScroll={handleContainerScroll}
        className="flex-1 min-h-0 overflow-auto overscroll-contain select-none relative"
      >
        <table className="w-full border-collapse border-spacing-0 text-left">
          {/* Header Tier 1 & Tier 2 */}
          <thead className="sticky top-0 z-20 bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300 shadow-sm">
            {/* Super Header Tier 1 */}
            <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold">
              {/* First Cell: Responsive width (115px mobile, 170px desktop) */}
              <th
                rowSpan={2}
                onClick={() => {
                  if (dimensionKey === "months") {
                    handleSort(null, "monthNum");
                  } else {
                    handleSort(null, "label");
                  }
                }}
                className="sticky left-0 z-30 bg-slate-100 dark:bg-slate-950 py-0.5 px-1.5 w-[115px] sm:w-[170px] min-w-[105px] max-w-[190px] border-r border-slate-300 dark:border-slate-700 cursor-pointer select-none hover:bg-slate-200/80 dark:hover:bg-slate-800 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.08)] align-middle"
                title={dimensionKey === "months" ? "Sortiraj po redoslijedu mjeseca" : "Sortiraj po nazivu / šifri"}
              >
                <div className="flex items-center justify-between gap-0.5">
                  <div className="flex items-center gap-1 min-w-0">
                    <div className="p-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 shrink-0">
                      <Icon className="w-3 h-3" />
                    </div>
                    <span className="font-bold text-[10px] sm:text-[10.5px] text-slate-900 dark:text-white truncate">
                      <span className="hidden sm:inline">{title}</span>
                      <span className="sm:hidden">{mobileTitle || title}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-0.5 shrink-0">
                    {isPartial && (
                      <span
                        className="inline-flex items-center gap-0.5 px-1 py-0.2 text-[8px] sm:text-[8.5px] font-semibold rounded bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 shrink-0"
                        title={`Prikazan je TOP izbor (${sortedRows.length} stavki). Donji total obuhvata cjelokupni filter.`}
                      >
                        <AlertCircle className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400 shrink-0" />
                        <span className="hidden sm:inline">Top {sortedRows.length}</span>
                        <span className="sm:hidden">Top</span>
                      </span>
                    )}
                    <span className="text-[8.5px] font-mono font-bold uppercase px-0.5 py-0.2 rounded bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                      {unitLabel}
                    </span>
                    {(sortConfig?.field === "label" || sortConfig?.field === "monthNum") && (
                      <span className="text-[9px] text-cyan-600 font-black">
                        {sortConfig.direction === "desc" ? "↓" : "↑"}
                      </span>
                    )}
                  </div>
                </div>
              </th>

              {/* Base Year Super-Header */}
              <th
                colSpan={colCountPerYear}
                className="py-0.5 px-0.5 text-center bg-slate-200/70 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 border-r border-slate-300 dark:border-slate-700 text-[10.5px] font-black"
              >
                {baseYear}
              </th>

              {/* Target Year Super-Header */}
              <th
                colSpan={colCountPerYear}
                className="py-0.5 px-0.5 text-center bg-blue-100/60 dark:bg-blue-950/40 text-blue-950 dark:text-blue-100 border-r border-slate-300 dark:border-slate-700 text-[10.5px] font-black"
              >
                {targetYear}
              </th>
            </tr>

            {/* Sub-Header Tier 2 with Sortable Columns */}
            <tr className="border-b border-slate-300 dark:border-slate-700 text-[9px] uppercase tracking-tight text-slate-500 dark:text-slate-400 font-bold">
              {/* Base Year Sub-columns */}
              {!isKO ? (
                <>
                  {showUlaz && renderSortTh("yBase", "Ulaz", "Ulaz")}
                  {showOtpis && renderSortTh("yBase", "Otpis", "Otpis")}
                  {showOUPct && renderSortTh("yBase", "OU_Pct", "O/U%")}
                  {showPovrat && renderSortTh("yBase", "Povrat", "Povrat")}
                  {showPUPct && renderSortTh("yBase", "PU_Pct", "P/U%")}
                  {showPOSum && renderSortTh("yBase", "POSum", "P+O")}
                  {showPOUPct && renderSortTh("yBase", "POU_Pct", "PO/U%", "border-r-2 border-slate-300 dark:border-slate-700 font-bold text-rose-700 dark:text-rose-400")}
                </>
              ) : (
                <>
                  {showUlaz && renderSortTh("yBase", "Ulaz", "Ulaz")}
                  {showOtpis && renderSortTh("yBase", "Otpis", "Otpis")}
                  {showOUPct && renderSortTh("yBase", "OU_Pct", "O/U%")}
                  {showPovrat && renderSortTh("yBase", "Povrat", "Povrat")}
                  {showPUPct && renderSortTh("yBase", "PU_Pct", "P/U%")}
                  {showPOSum && renderSortTh("yBase", "POSum", "PO")}
                  {showPOUPct && renderSortTh("yBase", "POU_Pct", "PO/U%")}
                  {showKO && renderSortTh("yBase", "KO", "KO")}
                  {showPO_KO && renderSortTh("yBase", "PO_KO", "PO KO")}
                  {showPO_KO_U_Pct && renderSortTh("yBase", "PO_KO_U_Pct", "(PO-KO)/U", "border-r-2 border-slate-300 dark:border-slate-700 font-bold")}
                </>
              )}

              {/* Target Year Sub-columns */}
              {!isKO ? (
                <>
                  {showUlaz && renderSortTh("yTarget", "Ulaz", "Ulaz")}
                  {showOtpis && renderSortTh("yTarget", "Otpis", "Otpis")}
                  {showOUPct && renderSortTh("yTarget", "OU_Pct", "O/U%")}
                  {showPovrat && renderSortTh("yTarget", "Povrat", "Povrat")}
                  {showPUPct && renderSortTh("yTarget", "PU_Pct", "P/U%")}
                  {showPOSum && renderSortTh("yTarget", "POSum", "P+O")}
                  {showPOUPct && renderSortTh("yTarget", "POU_Pct", "PO/U%", "font-bold text-rose-700 dark:text-rose-400")}
                </>
              ) : (
                <>
                  {showUlaz && renderSortTh("yTarget", "Ulaz", "Ulaz")}
                  {showOtpis && renderSortTh("yTarget", "Otpis", "Otpis")}
                  {showOUPct && renderSortTh("yTarget", "OU_Pct", "O/U%")}
                  {showPovrat && renderSortTh("yTarget", "Povrat", "Povrat")}
                  {showPUPct && renderSortTh("yTarget", "PU_Pct", "P/U%")}
                  {showPOSum && renderSortTh("yTarget", "POSum", "PO")}
                  {showPOUPct && renderSortTh("yTarget", "POU_Pct", "PO/U%")}
                  {showKO && renderSortTh("yTarget", "KO", "KO")}
                  {showPO_KO && renderSortTh("yTarget", "PO_KO", "PO KO")}
                  {showPO_KO_U_Pct && renderSortTh("yTarget", "PO_KO_U_Pct", "(PO-KO)/U", "font-bold")}
                </>
              )}
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-200/50 dark:divide-slate-800/50">
            {sortedRows.length === 0 ? (
              <tr>
                <td
                  colSpan={colCountPerYear * 2 + 1}
                  className="py-6 text-center text-xs text-slate-400 font-medium italic"
                >
                  Nema podataka za odabrane kriterije.
                </td>
              </tr>
            ) : (
              displayedRows.map((row) => {
                const rowKey = row.rawKey || row.label || row.id;
                const isSelected = selectedKeys.includes(rowKey);
                const isExpanded = activeExpanded.has(row.id);
                const hasChildren = isTree && row.children && row.children.length > 0;

                return (
                  <React.Fragment key={row.id}>
                    {/* Primary Row */}
                    <tr
                      onClick={(e) => {
                        onSelect?.(dimensionKey, rowKey, e);
                      }}
                      className={`cursor-pointer transition-colors group ${
                        isSelected
                          ? "bg-cyan-500/15 dark:bg-cyan-950/40 font-semibold"
                          : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      }`}
                    >
                      {/* Row Label */}
                      <td className="sticky left-0 z-10 bg-white group-hover:bg-slate-50 dark:bg-slate-900 dark:group-hover:bg-slate-800/50 py-0.5 px-1.5 border-r border-slate-300 dark:border-slate-700 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.06)] w-[115px] sm:w-[170px] min-w-[105px] max-w-[190px] truncate text-[10px] sm:text-[10.5px] font-medium">
                        <div className="flex items-center gap-1 truncate">
                          {isTree && hasChildren && (
                            <button
                              type="button"
                              onClick={(e) => toggleExpand(row.id, e)}
                              className="p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-500 shrink-0"
                            >
                              {isExpanded ? (
                                <ChevronDown className="w-3 h-3" />
                              ) : (
                                <ChevronRight className="w-3 h-3" />
                              )}
                            </button>
                          )}
                          <span
                            className={`truncate ${
                              isSelected
                                ? "text-cyan-800 dark:text-cyan-300 font-bold"
                                : "text-slate-800 dark:text-slate-200"
                            }`}
                            title={row.label}
                          >
                            {row.label}
                          </span>
                        </div>
                      </td>

                      {/* Base Year Metrics */}
                      {!isKO
                        ? render402MetricCells(row.yBase, false)
                        : renderKOMetricCells(row.yBase)}

                      {/* Target Year Metrics */}
                      {!isKO
                        ? render402MetricCells(row.yTarget, true)
                        : renderKOMetricCells(row.yTarget)}
                    </tr>

                    {/* Children rows if expanded */}
                    {isTree &&
                      isExpanded &&
                      row.children &&
                      row.children.map((child) => {
                        const childKey = child.rawKey || child.label || child.id;
                        const isChildSelected = selectedKeys.includes(childKey);

                        return (
                          <tr
                            key={child.id}
                            onClick={(e) => {
                              onSelect?.("cd", childKey, e);
                            }}
                            className={`cursor-pointer transition-colors group/child ${
                              isChildSelected
                                ? "bg-blue-500/15 dark:bg-blue-950/40 font-semibold"
                                : "hover:bg-slate-100/70 dark:hover:bg-slate-800/40 bg-slate-50/50 dark:bg-slate-950/30"
                            }`}
                          >
                            <td className="sticky left-0 z-10 bg-slate-50/90 group-hover/child:bg-slate-100 dark:bg-slate-950/90 dark:group-hover/child:bg-slate-800/40 py-0.5 pl-4 sm:pl-5 pr-1 border-r border-slate-300 dark:border-slate-700 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.06)] w-[115px] sm:w-[170px] min-w-[105px] max-w-[190px] truncate text-[9.5px] sm:text-[10px] text-slate-600 dark:text-slate-400">
                              <span className="truncate" title={child.label}>
                                └ {child.label}
                              </span>
                            </td>
                            {!isKO
                              ? render402MetricCells(child.yBase, false)
                              : renderKOMetricCells(child.yBase)}
                            {!isKO
                              ? render402MetricCells(child.yTarget, true)
                              : renderKOMetricCells(child.yTarget)}
                          </tr>
                        );
                      })}
                  </React.Fragment>
                );
              })
            )}

            {visibleLimit < sortedRows.length && (
              <tr>
                <td
                  colSpan={colCountPerYear * 2 + 1}
                  className="py-2 px-3 text-center bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800"
                >
                  <div className="flex items-center justify-center gap-2 text-[10px] text-slate-500">
                    <Loader2 className="w-3 h-3 animate-spin text-cyan-600" />
                    <span>Učitano {displayedRows.length} od {sortedRows.length} stavki...</span>
                    <button
                      type="button"
                      onClick={() => setVisibleLimit(sortedRows.length)}
                      className="ml-2 px-1.5 py-0.5 rounded text-[9.5px] font-semibold bg-cyan-600/10 text-cyan-700 dark:text-cyan-400 hover:bg-cyan-600/20"
                    >
                      Prikaži sve
                    </button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>

          {/* Grand Total Row (Sticky Bottom) */}
          {calculatedTotal && (
            <tfoot className="sticky bottom-0 z-20 bg-slate-100 dark:bg-slate-950 border-t-2 border-slate-300 dark:border-slate-700 font-bold text-slate-900 dark:text-slate-100 shadow-[0_-2px_4px_-1px_rgba(0,0,0,0.08)]">
              <tr>
                <td className="sticky left-0 z-30 bg-slate-100 dark:bg-slate-950 py-0.5 px-1.5 border-r border-slate-300 dark:border-slate-700 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.08)] text-[10px] sm:text-[10.5px] font-bold">
                  <span>Ukupno</span>
                </td>
                {!isKO
                  ? render402MetricCells(calculatedTotal.yBase, false)
                  : renderKOMetricCells(calculatedTotal.yBase)}
                {!isKO
                  ? render402MetricCells(calculatedTotal.yTarget, true)
                  : renderKOMetricCells(calculatedTotal.yTarget)}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
