"use client";

import React, { useMemo, useState } from "react";
import { formatNumberEU } from "@/lib/utils";
import { ChevronRight, ArrowUpDown, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function WmsMatrixVisual({
  title,
  subtitle,
  icon: Icon,
  items = [],
  keyField = "id",
  labelField = "name",
  secondaryLabelField = null,
  selectedKey = "all",
  onSelectKey,
  onDrillClick,
  heightClass = "h-[320px] sm:h-[350px]",
}) {
  const [sortField, setSortField] = useState("paketi");
  const [sortAsc, setSortAsc] = useState(false);

  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => {
      const valA = a[sortField] ?? 0;
      const valB = b[sortField] ?? 0;
      if (typeof valA === "string") {
        return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return sortAsc ? valA - valB : valB - valA;
    });
  }, [items, sortField, sortAsc]);

  const totals = useMemo(() => {
    return items.reduce(
      (acc, r) => ({
        paketi: acc.paketi + (r.paketi || 0),
        palete: acc.palete + (r.palete || 0),
        tone: acc.tone + (r.tone || 0),
        stavki: acc.stavki + (r.stavki || 0),
      }),
      { paketi: 0, palete: 0, tone: 0, stavki: 0 }
    );
  }, [items]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  return (
    <div className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101115] shadow-sm overflow-hidden">
      {/* 1. Heder Kvadranta */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#14151b]">
        <div className="flex items-center gap-2 min-w-0">
          {Icon && <Icon className="w-4 h-4 text-cyan-600 shrink-0" />}
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate tracking-tight">
              {title}
            </h3>
            {subtitle && (
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Badge variant="outline" className="text-[9.5px] font-mono px-1.5 py-0 h-5">
            {items.length} stavki
          </Badge>
        </div>
      </div>

      {/* 2. Scrollabilna Tabela */}
      <div className={`overflow-y-auto ${heightClass} relative`}>
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 z-10 bg-slate-100/95 dark:bg-[#181920]/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 text-[9.5px] text-slate-500 uppercase font-semibold">
            <tr>
              <th
                className="py-1.5 px-2 cursor-pointer hover:text-slate-800 dark:hover:text-slate-200"
                onClick={() => handleSort(labelField)}
              >
                <div className="flex items-center gap-1">
                  <span>DIMENZIJA</span>
                  <ArrowUpDown className="w-2.5 h-2.5 opacity-60" />
                </div>
              </th>
              <th
                className="py-1.5 px-2 text-right cursor-pointer hover:text-slate-800 dark:hover:text-slate-200"
                onClick={() => handleSort("paketi")}
              >
                <div className="flex items-center justify-end gap-1">
                  <span>PAKETI</span>
                  <ArrowUpDown className="w-2.5 h-2.5 opacity-60" />
                </div>
              </th>
              <th
                className="py-1.5 px-2 text-right cursor-pointer hover:text-slate-800 dark:hover:text-slate-200"
                onClick={() => handleSort("palete")}
              >
                <span>PALETE</span>
              </th>
              <th
                className="py-1.5 px-2 text-right cursor-pointer hover:text-slate-800 dark:hover:text-slate-200"
                onClick={() => handleSort("tone")}
              >
                <span>TONE</span>
              </th>
              <th className="py-1.5 px-2 text-center w-8">
                <span className="sr-only">Akcije</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-[9.5px]">
            {sortedItems.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-400 italic">
                  Nema podataka za odabrane filtere.
                </td>
              </tr>
            ) : (
              sortedItems.map((item, idx) => {
                const keyValue = item[keyField];
                const isSelected = selectedKey !== "all" && selectedKey === keyValue;

                return (
                  <tr
                    key={idx}
                    onClick={() => onSelectKey && onSelectKey(isSelected ? "all" : keyValue)}
                    className={`transition-colors cursor-pointer group ${
                      isSelected
                        ? "bg-cyan-500/15 text-cyan-900 dark:text-cyan-200 font-bold border-l-2 border-cyan-500"
                        : "hover:bg-slate-50 dark:hover:bg-slate-900/60 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    <td className="py-1 px-2 font-medium">
                      <div className="truncate max-w-[150px] sm:max-w-[180px]">
                        {item[labelField] || "-"}
                      </div>
                      {secondaryLabelField && item[secondaryLabelField] && (
                        <div className="text-[8.5px] text-slate-500 dark:text-slate-400 truncate">
                          {item[secondaryLabelField]}
                        </div>
                      )}
                    </td>
                    <td className="py-1 px-2 text-right font-mono font-bold text-slate-900 dark:text-slate-100">
                      {formatNumberEU(item.paketi || 0)}
                    </td>
                    <td className="py-1 px-2 text-right font-mono text-slate-600 dark:text-slate-400">
                      {formatNumberEU(item.palete || 0, 1)}
                    </td>
                    <td className="py-1 px-2 text-right font-mono text-emerald-600 dark:text-emerald-400 font-medium">
                      {formatNumberEU(item.tone || 0, 1)} t
                    </td>
                    <td className="py-1 px-1 text-center">
                      {onDrillClick && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDrillClick(item);
                          }}
                          className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-cyan-600 transition-colors"
                          title="Detaljni nalozi (Drill-Through)"
                        >
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* 3. Footer Kvadranta (Suma) */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-50 dark:bg-[#14151b] border-t border-slate-200 dark:border-slate-800 text-[9.5px] font-bold font-mono text-slate-800 dark:text-slate-200">
        <span className="uppercase text-[9px] text-slate-500 font-sans">UKUPNO KVADRANT:</span>
        <div className="flex items-center gap-3">
          <span>{formatNumberEU(totals.paketi)} pak</span>
          <span>{formatNumberEU(totals.palete, 1)} pal</span>
          <span className="text-emerald-600 dark:text-emerald-400">{formatNumberEU(totals.tone, 1)} t</span>
        </div>
      </div>
    </div>
  );
}
