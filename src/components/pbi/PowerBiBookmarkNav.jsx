"use client";

import React from "react";
import { Bookmark } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function PowerBiBookmarkNav({
  bookmarks = [],
  activeBookmark = "",
  activeId = "",
  onSelect = () => {},
  onSelectBookmark = () => {},
  className = "",
}) {
  const current = activeBookmark || activeId;
  const handleSelect = (id) => {
    if (onSelect) onSelect(id);
    if (onSelectBookmark) onSelectBookmark(id);
  };

  return (
    <div
      className={`flex items-center gap-2 p-1 rounded-xl bg-slate-100 dark:bg-[#141416] border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto select-none ${className}`}
    >
      <div className="flex items-center gap-1.5 px-2 text-slate-500 dark:text-slate-400 text-xs font-semibold shrink-0">
        <Bookmark className="w-3.5 h-3.5 text-cyan-500" />
        <span className="hidden sm:inline text-[11px] uppercase tracking-wider text-slate-700 dark:text-slate-300 font-bold">
          Prikaz:
        </span>
      </div>
      <div className="flex items-center gap-1.5 flex-nowrap">
        {bookmarks.map((bm) => {
          const isActive = current === bm.id;
          return (
            <button
              key={bm.id}
              type="button"
              onClick={() => handleSelect(bm.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                isActive
                  ? "bg-cyan-600 text-white shadow-sm font-bold"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
              }`}
            >
              <span>{bm.label}</span>
              {bm.count !== undefined && (
                <Badge
                  variant={isActive ? "outline" : "secondary"}
                  className={`text-[10px] h-4 px-1 ${isActive ? "border-white/40 text-white" : ""}`}
                >
                  {bm.count}
                </Badge>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
