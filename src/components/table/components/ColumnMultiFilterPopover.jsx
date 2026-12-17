"use client";

import React, { useState, useMemo } from "react";
import { Filter, Search, X } from "lucide-react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";

/**
 * Univerzalni In-Header Column Multi-Filter Popover (Excel-like)
 * 
 * Podržava:
 * - Brzu pretragu unutar liste
 * - Dugmad "Odaberi sve", "Očisti", "Invertuj"
 * - Brojač aktivnih filtera sa brzim "x" dugmetom
 * - Prikaz broja pojavljivanja (count) po stavki
 */
export function ColumnMultiFilterPopover({
  title = "Stavke",
  allOptions = [],
  selectedValues = [],
  onFilterChange,
  align = "start",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  // Normalizuj opcije u { id, label, count } format
  const normalizedOptions = useMemo(() => {
    return (allOptions || []).map((opt) => {
      if (typeof opt === "object" && opt !== null) {
        const id = opt.id ?? opt.value ?? opt.label ?? "";
        const label = opt.label ?? opt.name ?? opt.id ?? String(id);
        const count = opt.count;
        return { id: String(id), label: String(label), count };
      }
      return { id: String(opt), label: String(opt), count: undefined };
    });
  }, [allOptions]);

  const filteredOptions = useMemo(() => {
    if (!search.trim()) return normalizedOptions;
    const q = search.toLowerCase();
    return normalizedOptions.filter((opt) =>
      opt.label.toLowerCase().includes(q) || opt.id.toLowerCase().includes(q)
    );
  }, [normalizedOptions, search]);

  const handleToggleOption = (id) => {
    if (!onFilterChange) return;
    const strId = String(id);
    const current = selectedValues.map(String);
    if (current.includes(strId)) {
      onFilterChange(current.filter((v) => v !== strId));
    } else {
      onFilterChange([...current, strId]);
    }
  };

  const handleSelectAllVisible = () => {
    if (!onFilterChange) return;
    const visibleIds = filteredOptions.map((opt) => opt.id);
    const newSelected = Array.from(new Set([...selectedValues.map(String), ...visibleIds]));
    onFilterChange(newSelected);
  };

  const handleDeselectAllVisible = () => {
    if (!onFilterChange) return;
    const visibleIds = new Set(filteredOptions.map((opt) => opt.id));
    onFilterChange(selectedValues.map(String).filter((id) => !visibleIds.has(id)));
  };

  const handleInvertVisible = () => {
    if (!onFilterChange) return;
    const visibleIds = filteredOptions.map((opt) => opt.id);
    const visibleSet = new Set(visibleIds);
    const current = selectedValues.map(String);
    const inverted = visibleIds.filter((id) => !current.includes(id));
    const remaining = current.filter((id) => !visibleSet.has(id));
    onFilterChange([...remaining, ...inverted]);
  };

  const handleClearAll = (e) => {
    e?.stopPropagation?.();
    if (onFilterChange) onFilterChange([]);
    setSearch("");
  };

  const isActive = Array.isArray(selectedValues) && selectedValues.length > 0;

  return (
    <div className="relative inline-flex items-center" onClick={(e) => e.stopPropagation()}>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={`rounded transition-all flex items-center gap-0.5 text-[8px] font-bold cursor-pointer ${
              isActive
                ? "bg-blue-600 dark:bg-blue-500 text-white shadow-sm hover:bg-blue-700 px-1 py-0.2"
                : "p-0.5 text-slate-400/80 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-800 opacity-30 sm:opacity-0 group-hover:opacity-100"
            }`}
            title={
              isActive
                ? `Aktivno ${selectedValues.length} filtera (Kliknite za izmjenu)`
                : `Filtriraj po (${title})`
            }
          >
            <Filter className="w-2.5 h-2.5" />
            {isActive && (
              <span className="flex items-center gap-0.5 leading-none">
                <span>{selectedValues.length}</span>
                <span
                  role="button"
                  tabIndex={0}
                  onClick={handleClearAll}
                  className="hover:bg-blue-700/80 p-0.2 rounded-full cursor-pointer inline-flex items-center justify-center"
                  title="Poništi filter za ovu kolonu"
                >
                  <X className="w-2 h-2" />
                </span>
              </span>
            )}
          </button>
        </PopoverTrigger>

        <PopoverContent
          align={align}
          side="bottom"
          sideOffset={6}
          className="w-80 sm:w-96 p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl z-50 flex flex-col gap-2 font-sans"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5">
            <div className="flex items-center gap-1.5">
              <div className="p-1 rounded bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                <Filter className="w-3.5 h-3.5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                  Filtriraj: {title}
                </h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                  {isActive
                    ? `Odabrano ${selectedValues.length} od ${normalizedOptions.length}`
                    : `Prikazuje se svih ${normalizedOptions.length} stavki`}
                </p>
              </div>
            </div>

            {isActive && (
              <button
                type="button"
                onClick={handleClearAll}
                className="text-[10px] font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <X className="w-3 h-3" />
                Poništi sve
              </button>
            )}
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder={`Pretraži ${title.toLowerCase()}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-7 py-1.5 text-xs bg-slate-50 dark:bg-[#181920] border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
              autoFocus
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center justify-between text-[10px] font-semibold px-0.5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleSelectAllVisible}
                className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              >
                Odaberi sve ({filteredOptions.length})
              </button>
              <button
                type="button"
                onClick={handleDeselectAllVisible}
                className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              >
                Očisti
              </button>
              <button
                type="button"
                onClick={handleInvertVisible}
                className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              >
                Invertuj
              </button>
            </div>
          </div>

          {/* Options Checkbox List */}
          <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60 rounded-lg border border-slate-100 dark:border-slate-800 p-0.5">
            {filteredOptions.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">
                Nema stavki koje odgovaraju pretrazi &quot;{search}&quot;.
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const optKey = opt.id;
                const isChecked = selectedValues.map(String).includes(optKey);

                return (
                  <label
                    key={optKey}
                    className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded cursor-pointer transition-colors text-xs select-none ${
                      isChecked
                        ? "bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 font-semibold"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleOption(optKey)}
                        className="rounded border-slate-300 dark:border-slate-700 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5 shrink-0"
                      />
                      <span className="truncate text-[11px]" title={opt.label}>
                        {opt.label}
                      </span>
                    </div>

                    {opt.count !== undefined && (
                      <span className="text-[10px] font-mono text-slate-400 shrink-0">
                        ({opt.count})
                      </span>
                    )}
                  </label>
                );
              })
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
export default ColumnMultiFilterPopover;
