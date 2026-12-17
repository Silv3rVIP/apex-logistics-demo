"use client";

import React, { useState, useRef, useEffect } from "react";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Standardizovani padajući meni akcija po pojedinačnom redu tabele
 */
export function RowActionMenu({
  actions = [],
  row,
  title = "Opcije reda",
  className = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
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

  if (!actions || actions.length === 0) return null;

  return (
    <div className={`relative inline-block text-left ${className}`} ref={menuRef}>
      <Button
        variant="ghost"
        size="sm"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen((prev) => !prev);
        }}
        className="h-6 w-6 p-0 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        title={title}
      >
        <MoreHorizontal className="w-3.5 h-3.5" />
      </Button>

      {isOpen && (
        <div
          className="absolute right-0 top-full mt-1 w-44 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl z-50 py-1 text-xs animate-in fade-in zoom-in-95 duration-100 select-none"
          onClick={(e) => e.stopPropagation()}
        >
          {actions.map((act, idx) => {
            if (act.separator) {
              return (
                <div
                  key={`sep-${idx}`}
                  className="my-1 border-t border-slate-100 dark:border-slate-800"
                />
              );
            }

            const Icon = act.icon;
            const isDanger = act.danger || act.variant === "destructive";

            return (
              <button
                key={act.label || idx}
                type="button"
                disabled={act.disabled}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsOpen(false);
                  if (act.onClick) act.onClick(row);
                }}
                className={`w-full flex items-center gap-2 px-3 py-1.5 text-left text-[11px] transition-colors cursor-pointer ${
                  act.disabled
                    ? "opacity-50 cursor-not-allowed text-slate-400"
                    : isDanger
                    ? "text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
                <span className="truncate">{act.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
