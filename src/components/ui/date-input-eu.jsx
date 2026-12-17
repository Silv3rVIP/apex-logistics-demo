"use client";

import React, { useState, useEffect, useRef } from "react";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const MONTH_NAMES_BS = [
  "Januar", "Februar", "Mart", "April", "Maj", "Juni",
  "Juli", "August", "Septembar", "Oktobar", "Novembar", "Decembar"
];

const DAY_NAMES_BS = ["Po", "Ut", "Sr", "Če", "Pe", "Su", "Ne"];

function isoToEU(iso) {
  if (!iso || typeof iso !== "string") return "";
  const parts = iso.split("-");
  if (parts.length !== 3) return "";
  const [y, m, d] = parts;
  if (!y || !m || !d) return "";
  return `${d.padStart(2, "0")}.${m.padStart(2, "0")}.${y}`;
}

function euToIso(eu) {
  if (!eu || typeof eu !== "string") return "";
  const trimmed = eu.trim();
  if (!trimmed) return "";

  // Support direct ISO 'YYYY-MM-DD' if pasted
  if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(trimmed)) {
    const [y, m, d] = trimmed.split("-").map(Number);
    if (d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 1900 && y <= 2100) {
      const dateObj = new Date(y, m - 1, d);
      if (dateObj.getFullYear() === y && dateObj.getMonth() === m - 1 && dateObj.getDate() === d) {
        return `${y.toString().padStart(4, "0")}-${m.toString().padStart(2, "0")}-${d.toString().padStart(2, "0")}`;
      }
    }
  }

  // Support DD.MM.YYYY, DD/MM/YYYY, DD-MM-YYYY, including trailing dot e.g. '01.10.2025.'
  const clean = trimmed.replace(/[\/\-]/g, ".").replace(/\.+$/, "");
  const parts = clean.split(".");
  if (parts.length !== 3) return "";
  const d = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  const y = parseInt(parts[2], 10);

  if (isNaN(d) || isNaN(m) || isNaN(y)) return "";
  if (d < 1 || d > 31 || m < 1 || m > 12 || y < 1900 || y > 2100) return "";

  // Validate day count for month
  const dateObj = new Date(y, m - 1, d);
  if (dateObj.getFullYear() !== y || dateObj.getMonth() !== m - 1 || dateObj.getDate() !== d) {
    return "";
  }

  return `${y.toString().padStart(4, "0")}-${m.toString().padStart(2, "0")}-${d.toString().padStart(2, "0")}`;
}

export function DateInputEU({
  value = "", // ISO string 'YYYY-MM-DD'
  onChange,
  label = "",
  placeholder = "dd.mm.yyyy",
  disabled = false,
  className = "",
}) {
  const [inputText, setInputText] = useState(() => isoToEU(value));
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef(null);
  const isFocusedRef = useRef(false);
  const debounceTimerRef = useRef(null);

  // Calendar navigation state
  const initialDate = value ? new Date(value) : new Date();
  const validInitial = !isNaN(initialDate.getTime()) ? initialDate : new Date();
  const [viewYear, setViewYear] = useState(validInitial.getFullYear());
  const [viewMonth, setViewMonth] = useState(validInitial.getMonth()); // 0-11

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    // If current input already parses to incoming value, do NOT reset inputText!
    // This prevents caret jumping to the end and losing focus while user is typing.
    if (euToIso(inputText) === value) {
      if (value) {
        const d = new Date(value);
        if (!isNaN(d.getTime())) {
          setViewYear(d.getFullYear());
          setViewMonth(d.getMonth());
        }
      }
      return;
    }

    setInputText(isoToEU(value));
    if (value) {
      const d = new Date(value);
      if (!isNaN(d.getTime())) {
        setViewYear(d.getFullYear());
        setViewMonth(d.getMonth());
      }
    }
  }, [value]);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setInputText(val);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (val.trim() === "") {
      debounceTimerRef.current = setTimeout(() => {
        if (value !== "") onChange && onChange("");
      }, 400);
      return;
    }

    const iso = euToIso(val);
    if (iso && iso !== value) {
      debounceTimerRef.current = setTimeout(() => {
        onChange && onChange(iso);
      }, 400);
    }
  };

  const handleFocus = () => {
    isFocusedRef.current = true;
  };

  const handleBlur = () => {
    isFocusedRef.current = false;
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    const trimmed = inputText.trim();
    if (trimmed === "") {
      if (value !== "") onChange && onChange("");
      return;
    }

    const iso = euToIso(trimmed);
    if (iso) {
      setInputText(isoToEU(iso));
      if (iso !== value) {
        onChange && onChange(iso);
      }
    } else {
      // Invalid input - revert to current valid value so input is not broken
      setInputText(isoToEU(value));
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      const iso = euToIso(inputText);
      if (iso) {
        setInputText(isoToEU(iso));
        if (iso !== value) {
          onChange && onChange(iso);
        }
      }
      inputRef.current?.blur();
    }
  };

  const handleSelectDay = (day) => {
    const selectedIso = `${viewYear.toString().padStart(4, "0")}-${(viewMonth + 1).toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    setInputText(isoToEU(selectedIso));
    onChange && onChange(selectedIso);
    setIsOpen(false);
  };

  const handlePrevMonth = (e) => {
    e.stopPropagation();
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = (e) => {
    e.stopPropagation();
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  // Build calendar matrix (Monday-first)
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay(); // 0 is Sunday
  const startOffset = (firstDayOfWeek + 6) % 7; // Monday is 0, Sunday is 6

  const selectedDay = value ? (() => {
    const parts = value.split("-").map(Number);
    if (parts[0] === viewYear && parts[1] === viewMonth + 1) return parts[2];
    return null;
  })() : null;

  const today = new Date();
  const isCurrentMonthToday = today.getFullYear() === viewYear && today.getMonth() === viewMonth;
  const todayDate = today.getDate();

  return (
    <div
      className={`inline-flex items-center gap-1 bg-white dark:bg-[#181920] hover:border-slate-300 dark:hover:border-slate-700 focus-within:border-cyan-500 dark:focus-within:border-cyan-500/70 focus-within:ring-1 focus-within:ring-cyan-500/30 px-1.5 py-0.5 rounded-lg border border-slate-200 dark:border-slate-800 text-[11px] select-none shadow-sm transition-colors ${className}`}
    >
      {label && (
        <span className="text-slate-500 dark:text-slate-400 font-semibold shrink-0 text-[10px]">
          {label}
        </span>
      )}

      {/* Strict DD.MM.YYYY text input with smooth typing and debounce */}
      <input
        ref={inputRef}
        type="text"
        value={inputText}
        onChange={handleInputChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        maxLength={12}
        className="w-[72px] bg-transparent text-[10.5px] font-mono font-medium text-slate-800 dark:text-slate-100 focus:outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
      />

      {/* Interactive Calendar Popover Trigger */}
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            disabled={disabled}
            className="p-0.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors cursor-pointer"
            title="Otvori kalendar za odabir datuma"
          >
            <CalendarIcon className="w-3.5 h-3.5" />
          </button>
        </PopoverTrigger>

        <PopoverContent
          align="start"
          sideOffset={6}
          className="w-64 p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 select-none text-xs"
        >
          {/* Calendar Header with Month/Year Navigation */}
          <div className="flex items-center justify-between gap-1 mb-2 pb-1.5 border-b border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-600 dark:text-slate-400 cursor-pointer"
              title="Prethodni mjesec"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1 font-bold text-slate-800 dark:text-slate-100 text-xs">
              <select
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                className="bg-transparent font-bold cursor-pointer focus:outline-none hover:text-blue-600 dark:hover:text-blue-400"
              >
                {MONTH_NAMES_BS.map((m, idx) => (
                  <option key={m} value={idx} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                    {m}
                  </option>
                ))}
              </select>

              <select
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
                className="bg-transparent font-bold cursor-pointer focus:outline-none hover:text-blue-600 dark:hover:text-blue-400"
              >
                {Array.from({ length: 11 }, (_, i) => 2020 + i).map((yr) => (
                  <option key={yr} value={yr} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-600 dark:text-slate-400 cursor-pointer"
              title="Sljedeći mjesec"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Weekday Labels (Po, Ut, Sr, Če, Pe, Su, Ne) */}
          <div className="grid grid-cols-7 gap-1 mb-1 text-center font-bold text-[10px] text-slate-400">
            {DAY_NAMES_BS.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1 text-center font-medium text-xs">
            {/* Blank offset days */}
            {Array.from({ length: startOffset }).map((_, i) => (
              <div key={`blank-${i}`} className="h-7" />
            ))}

            {/* Month days */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const d = i + 1;
              const isSelected = selectedDay === d;
              const isToday = isCurrentMonthToday && todayDate === d;

              return (
                <button
                  key={`day-${d}`}
                  type="button"
                  onClick={() => handleSelectDay(d)}
                  className={`h-7 w-7 rounded-lg flex items-center justify-center font-mono text-[11px] transition-all cursor-pointer ${
                    isSelected
                      ? "bg-blue-600 text-white font-bold shadow-sm"
                      : isToday
                      ? "border border-blue-500 text-blue-600 dark:text-blue-400 font-bold hover:bg-blue-50 dark:hover:bg-blue-950/40"
                      : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>

          {/* Quick Actions Footer */}
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px]">
            <button
              type="button"
              onClick={() => {
                const now = new Date();
                const nowIso = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, "0")}-${now.getDate().toString().padStart(2, "0")}`;
                if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
                setInputText(isoToEU(nowIso));
                onChange && onChange(nowIso);
                setIsOpen(false);
              }}
              className="text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
            >
              Danas
            </button>

            {value && (
              <button
                type="button"
                onClick={() => {
                  if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
                  setInputText("");
                  onChange && onChange("");
                  setIsOpen(false);
                }}
                className="text-rose-500 hover:text-rose-600 font-semibold hover:underline cursor-pointer"
              >
                Poništi
              </button>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
