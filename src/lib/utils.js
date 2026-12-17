import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Standard className merger using clsx and tailwind-merge
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Re-export all centralized formatting and utility helpers
export {
  formatNumberEU,
  formatPercentEU,
  formatKM,
  formatCurrency,
  formatInteger,
  formatNumber,
  formatPercent,
  formatWeight,
  formatDateTime,
  formatShortDateEU,
  formatDateEU,
  getDefaultDateRange,
  cleanPdfText,
  autoFitColumns,
  formatTableCellValue,
} from "./formatters";
