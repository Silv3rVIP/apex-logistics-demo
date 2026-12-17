"use client";

import React from "react";

/**
 * Standardizovani skeleton loader za tabele
 */
export function TableSkeletonLoader({
  columns = [],
  columnCount = 6,
  rowCount = 7,
  className = "",
}) {
  const effectiveCount = columns?.length > 0 ? columns.length : columnCount;

  return (
    <div className={`w-full overflow-hidden animate-pulse select-none ${className}`} suppressHydrationWarning>
      <table className="w-full text-xs border-collapse" suppressHydrationWarning>
        {/* Header Skeleton */}
        <thead className="bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700" suppressHydrationWarning>
          <tr suppressHydrationWarning>
            {Array.from({ length: effectiveCount }).map((_, i) => (
              <th key={i} className="py-2.5 px-3" suppressHydrationWarning>
                <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mx-auto" />
              </th>
            ))}
          </tr>
        </thead>

        {/* Rows Skeleton */}
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
          {Array.from({ length: rowCount }).map((_, rowIdx) => (
            <tr key={rowIdx} className="bg-white dark:bg-slate-900/50">
              {Array.from({ length: effectiveCount }).map((_, colIdx) => (
                <td key={colIdx} className="py-2.5 px-3">
                  <div
                    className="h-3 bg-slate-100 dark:bg-slate-800 rounded"
                    style={{
                      width: `${40 + ((colIdx * 17 + rowIdx * 13) % 55)}%`,
                    }}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
