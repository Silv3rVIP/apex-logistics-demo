/**
 * Centralizovani modul za formatiranje podataka u cjelokupnoj aplikaciji
 * Koristi evropski / bs-BA standard (tačka za hiljade, zarez za decimale, KM valuta).
 */

const bsFormatterCache = new Map();

function getBsFormatter(minFrac, maxFrac) {
  const key = `${minFrac}:${maxFrac}`;
  let fmt = bsFormatterCache.get(key);
  if (!fmt) {
    fmt = new Intl.NumberFormat("bs-BA", {
      minimumFractionDigits: minFrac,
      maximumFractionDigits: maxFrac,
    });
    bsFormatterCache.set(key, fmt);
  }
  return fmt;
}

/**
 * Format numbers according to European standard:
 * '.' as thousands separator, ',' as decimal separator.
 */
export function formatNumberEU(val, decimals = 0) {
  if (val === null || val === undefined || isNaN(val) || val === 0) return "0";
  const num = Number(val);
  const isNegative = num < 0;
  const abs = Math.abs(num);

  const fixed = abs.toFixed(decimals);
  const [intPart, decPart] = fixed.split(".");
  const withDots = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  const result = decPart && decimals > 0 ? `${withDots},${decPart}` : withDots;
  return isNegative ? `-${result}` : result;
}

/**
 * Format percentages with European formatting (e.g. 3,93%)
 */
export function formatPercentEU(val, decimals = 2) {
  if (val === null || val === undefined || isNaN(val) || val === 0) return "0,0%";
  return formatNumberEU(val * 100, decimals) + "%";
}

/**
 * Format currency to Bosnian KM standard (bs-BA)
 */
export function formatKM(val, decimals = 0) {
  if (val === null || val === undefined || isNaN(val)) return "0 KM";
  return getBsFormatter(decimals, decimals).format(Number(val)) + " KM";
}

/**
 * Formatira brojčanu vrijednost kao novčani iznos u konvertibilnim markama (KM)
 * @param {number|string|null|undefined} val - Vrijednost
 * @param {number|null} [decimals] - Broj decimala (podrazumijevano 2, ili 0 za iznose >= 1000)
 * @returns {string} Formatirani novčani string ili "—"
 */
export function formatCurrency(val, decimals = null) {
  if (val === null || val === undefined || val === "" || isNaN(Number(val))) return "—";
  const num = Number(val);
  const effectiveDecimals = decimals !== null ? decimals : Math.abs(num) >= 1000 ? 0 : 2;

  return getBsFormatter(effectiveDecimals, effectiveDecimals).format(num) + " KM";
}

/**
 * Formatira brojčanu vrijednost kao cijeli broj sa tačkom za hiljade
 */
export function formatInteger(val) {
  if (val === null || val === undefined || val === "" || isNaN(Number(val))) return "—";
  return getBsFormatter(0, 0).format(Number(val));
}

/**
 * Formatira broj sa zadatim brojem decimala
 */
export function formatNumber(val, decimals = 2) {
  if (val === null || val === undefined || val === "" || isNaN(Number(val))) return "—";
  const num = Number(val);
  return getBsFormatter(0, decimals).format(num);
}

/**
 * Formatira procenat po evropskom standardu (npr. 0.154 -> 15,4% ili 15.4 -> 15,4% ako je isRatio false)
 */
export function formatPercent(val, decimals = 1, isRatio = true) {
  if (val === null || val === undefined || val === "" || isNaN(Number(val))) return "—";
  const num = Number(val);
  const pct = isRatio && Math.abs(num) <= 1 ? num * 100 : num;
  return `${getBsFormatter(decimals, decimals).format(pct)}%`;
}

/**
 * Formatira težinu u kg ili t (tone preko 1000 kg)
 */
export function formatWeight(val) {
  if (val === null || val === undefined || val === "" || isNaN(Number(val))) return "—";
  const num = Number(val);
  if (Math.abs(num) >= 1000) {
    const maxFrac = Math.abs(num) >= 10000 ? 0 : 1;
    return getBsFormatter(0, maxFrac).format(num / 1000) + " t";
  }
  return getBsFormatter(0, 0).format(num) + " kg";
}

/**
 * Formatira datum i vrijeme prema standardu BiH
 */
export function formatDateTime(val, includeTime = true) {
  if (!val) return "—";
  try {
    const d = new Date(val);
    if (isNaN(d.getTime())) return String(val);
    return d.toLocaleDateString("bs-BA", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      ...(includeTime
        ? {
            hour: "2-digit",
            minute: "2-digit",
          }
        : {}),
    });
  } catch {
    return String(val);
  }
}

/**
 * Format short date according to European/Bosnian standard DD.MM.YYYY (bez završne tačke)
 */
export function formatShortDateEU(dateStr) {
  if (!dateStr) return "";
  if (typeof dateStr === "string") {
    const isoMatch = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) {
      return `${isoMatch[3]}.${isoMatch[2]}.${isoMatch[1]}`;
    }
  }
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return String(dateStr);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}.${month}.${year}`;
  } catch {
    return String(dateStr);
  }
}

/**
 * Formatira ISO datum (YYYY-MM-DD) u DD.MM.YYYY. sa završnom tačkom (bosanski format).
 */
export function formatDateEU(iso) {
  if (!iso || typeof iso !== "string") return "";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}.${parts[1]}.${parts[0]}.`;
}

/**
 * Zadani 12-mjesečni raspon: 1. dan istog mjeseca prošle godine -> zadnji dan prethodnog mjeseca.
 * @returns {{ from: string, to: string, dateFrom: string, dateTo: string }}
 */
export function getDefaultDateRange() {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  const from = `${currentYear - 1}-${String(currentMonth + 1).padStart(2, "0")}-01`;
  const lastDayPrevMonth = new Date(currentYear, currentMonth, 0);
  const to = `${lastDayPrevMonth.getFullYear()}-${String(lastDayPrevMonth.getMonth() + 1).padStart(2, "0")}-${String(lastDayPrevMonth.getDate()).padStart(2, "0")}`;

  return { from, to, dateFrom: from, dateTo: to };
}

/**
 * Clean Bosnian / Central European characters for jsPDF's built-in Helvetica font
 */
export function cleanPdfText(val) {
  if (val === null || val === undefined) return "";
  const str = String(val);
  return str
    .replace(/č/g, "c").replace(/Č/g, "C")
    .replace(/ć/g, "c").replace(/Ć/g, "C")
    .replace(/đ/g, "dj").replace(/Đ/g, "Dj")
    .replace(/š/g, "s").replace(/Š/g, "S")
    .replace(/ž/g, "z").replace(/Ž/g, "Z");
}

/**
 * Calculates auto-fit column widths for xlsx worksheets based on content length
 */
export function autoFitColumns(data, minWidth = 10, maxWidth = 45) {
  if (!data || !data.length) return [];
  return Object.keys(data[0] || {}).map((key) => {
    const maxLen = Math.max(
      key.length,
      ...data.slice(0, 100).map((row) => String(row[key] ?? "").length)
    );
    return { wch: Math.min(Math.max(maxLen + 2, minWidth), maxWidth) };
  });
}

/**
 * Generički formater ćelije na osnovu tipa kolone
 */
export function formatTableCellValue(val, col = {}) {
  if (val === null || val === undefined) return "—";

  switch (col.format) {
    case "currency":
      return formatCurrency(val, col.decimals);
    case "integer":
      return formatInteger(val);
    case "number":
      return formatNumber(val, col.decimals ?? 2);
    case "percent":
    case "barPercent":
      return formatPercent(val, col.decimals ?? 1, col.isRatio ?? true);
    case "weight":
      return formatWeight(val);
    case "date":
      return formatDateTime(val, false);
    case "datetime":
      return formatDateTime(val, true);
    default:
      if (typeof val === "number") {
        return formatNumber(val, col.decimals ?? 2);
      }
      return String(val);
  }
}
