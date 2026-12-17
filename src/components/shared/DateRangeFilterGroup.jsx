"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DateInputEU } from "@/components/ui/date-input-eu";

/**
 * Standardizovana komponenta za unos datumskog raspona (Od - Do) u TableActions traci.
 * Usklađeno sa pravilima projekta:
 * - Kompaktan single-row raspored (flex-nowrap)
 * - Automatska validacija da 'Od' ne može biti veći od 'Do'
 * - '12 mj' povratak na zadani period kada je izbor promijenjen
 */
export function DateRangeFilterGroup({
  dateFrom,
  dateTo,
  onDateChange,
  defaultDates = null,
  resetLabel = "12 mj",
  resetTooltip = "Vrati na zadani period (tačno 12 mjeseci)",
  className = "",
}) {
  const isChanged =
    defaultDates &&
    ((dateFrom && dateFrom !== defaultDates.from) ||
      (dateTo && dateTo !== defaultDates.to));

  const handleFromChange = (val) => {
    const clean = val || "";
    let nextTo = dateTo;
    if (clean && dateTo && clean > dateTo) {
      nextTo = clean;
    }
    if (typeof onDateChange === "function") {
      onDateChange({ from: clean, to: nextTo });
    }
  };

  const handleToChange = (val) => {
    const clean = val || "";
    let nextFrom = dateFrom;
    if (clean && dateFrom && clean < dateFrom) {
      nextFrom = clean;
    }
    if (typeof onDateChange === "function") {
      onDateChange({ from: nextFrom, to: clean });
    }
  };

  const handleReset = () => {
    if (defaultDates && typeof onDateChange === "function") {
      onDateChange({ from: defaultDates.from, to: defaultDates.to });
    }
  };

  return (
    <div className={`flex items-center gap-1 shrink-0 flex-nowrap ${className}`}>
      <DateInputEU
        label="Od:"
        value={dateFrom}
        onChange={handleFromChange}
      />
      <DateInputEU
        label="Do:"
        value={dateTo}
        onChange={handleToChange}
      />
      {isChanged && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleReset}
          className="h-6 px-1.5 text-[10px] font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-300 dark:border-slate-700 cursor-pointer"
          title={resetTooltip}
        >
          <RotateCcw className="w-3 h-3 mr-0.5" />
          <span>{resetLabel}</span>
        </Button>
      )}
    </div>
  );
}

export default DateRangeFilterGroup;
