"use client";

import React, { useState, useRef, useEffect } from "react";
import { Columns, Check, EyeOff, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Standardizovani meni za uključivanje/isključivanje vidljivosti kolona
 */
export function ColumnVisibilityMenu({
  columns = [],
  visibleColIds = new Set(),
  onToggleColumn,
  onResetColumns,
  className = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const filteredColumns = columns.filter((col) => {
    if (!search.trim()) return true;
    const label = col.label || col.header || col.id;
    return String(label).toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className={`relative inline-block text-left ${className}`} ref={menuRef}>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen((prev) => !prev)}
        className="text-xs h-8 rounded-lg flex items-center gap-1.5 cursor-pointer border-slate-200 dark:border-slate-800"
        title="Prikaz i sakrivanje kolona"
      >
        <Columns className="h-3.5 w-3.5 text-slate-500" />
        <span className="hidden sm:inline">Kolone</span>
        <span className="ml-0.5 px-1 py-0.2 bg-slate-100 dark:bg-slate-800 text-[10px] rounded font-mono font-bold">
          {visibleColIds.size}/{columns.length}
        </span>
      </Button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-1.5 w-60 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 p-2 text-xs select-none animate-in fade-in zoom-in-95 duration-100">
          <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-slate-100 dark:border-slate-800">
            <span className="text-[11px] font-semibold text-slate-500">
              Prikaz kolona ({visibleColIds.size})
            </span>
            {onResetColumns && (
              <button
                type="button"
                onClick={onResetColumns}
                className="text-[10px] text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-0.5 cursor-pointer font-semibold"
              >
                <RotateCcw className="w-2.5 h-2.5" /> Reset
              </button>
            )}
          </div>

          {columns.length > 8 && (
            <div className="mb-1.5">
              <input
                type="text"
                placeholder="Filtriraj kolone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full text-[11px] px-2 py-1 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#181920] focus:outline-none focus:ring-1 focus:ring-cyan-500"
              />
            </div>
          )}

          <div className="max-h-64 overflow-y-auto space-y-0.5">
            {filteredColumns.map((col) => {
              const isVis = visibleColIds.has(col.id);
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => onToggleColumn && onToggleColumn(col.id)}
                  className={`w-full flex items-center justify-between px-2 py-1 rounded text-left transition-colors cursor-pointer text-[11px] ${
                    isVis
                      ? "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium"
                      : "text-slate-400 dark:text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-900"
                  }`}
                >
                  <span className="truncate pr-2">{col.label || col.header || col.id}</span>
                  {isVis ? (
                    <Check className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
