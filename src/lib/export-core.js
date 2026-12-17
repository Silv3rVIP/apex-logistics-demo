/**
 * Unificirana jezgra za izvoz podataka u Excel (.xlsx) i PDF
 * Rješava standard nomenklature [Modul] ([Filteri ili Period]).xlsx i automatsko širenje kolona.
 */

import * as XLSX from "xlsx";
import { toast } from "sonner";
import { autoFitColumns, cleanPdfText } from "./formatters.js";

export { autoFitColumns, cleanPdfText };

/**
 * Nativno preuzimanje Blob datoteke u browseru (bez vanjske file-saver zavisnosti).
 * @param {Blob} blob
 * @param {string} fileName
 */
export function saveBlobAsFile(blob, fileName) {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, 150);
}

/**
 * Detektuje tip formata kolone (currency, percent, number, text, auto)
 * na osnovu definicije kolone i naziva zaglavlja.
 *
 * @param {string} header - Naziv zaglavlja kolone
 * @param {Object} [colDef=null] - Definicija kolone iz tableConfig-a
 * @returns {{ type: string, decimals?: number, currency?: string }}
 */
export function detectColumnFormat(header, colDef = null) {
  const h = String(header || "").toLowerCase().trim();
  const def = colDef || {};

  // 1. Prioritet: Eksplicitno definisan format ili tip u konfiguraciji kolone
  if (def.format === "currency" || def.type === "currency" || def.currency) {
    return {
      type: "currency",
      decimals: def.decimals !== undefined ? def.decimals : 2,
      currency: def.currency || "KM",
    };
  }
  if (def.format === "percent" || def.format === "barPercent" || def.type === "percent") {
    return {
      type: "percent",
      decimals: def.decimals !== undefined ? def.decimals : 1,
    };
  }
  if (
    def.format === "number" ||
    def.type === "number" ||
    def.format === "integer" ||
    def.format === "weight"
  ) {
    return {
      type: "number",
      decimals: def.decimals !== undefined ? def.decimals : 1,
    };
  }
  if (def.format === "text" || def.type === "text" || def.mono) {
    return { type: "text" };
  }

  // 2. Prioritet: Analiza naziva zaglavlja (heurisitika)
  // Šifre, barkodovi, identifikatori, nazivi i tekstualni podaci
  const isIdOrCode =
    /(^|\b)(šifra|sifra|artikal|sku|barkod|barcode|ean|r\.?br|redni|konto|partner|pib|jib|oj|pj|smjena|godina|year|telefon|mobitel|status|naziv|opis|kategorija|regija|grad|zona|vozac|vozač|registracija)($|\b)/i.test(
      h
    );
  if (isIdOrCode && !/\bkm\b|%|cijena|trosak|trošak|vrijednost/i.test(h)) {
    return { type: "text" };
  }

  // Valute (KM, novčani iznosi, cijene, troškovi, prihodi, kapital)
  const isCurrency =
    /\bkm\b|\(km\)|_km|cijena|nabavn|prodajn|vrijednost|iznos|trošak|trosak|prihod|kapital|maržakm|marzakm/i.test(
      h
    );
  if (isCurrency) {
    const decimals = def.decimals !== undefined ? def.decimals : 2;
    return { type: "currency", decimals, currency: "KM" };
  }

  // Procenti (%, udio, stopa, postotak, procenat)
  const isPercent = /%|\bpct\b|procenat|postotak|udio|stopa/i.test(h);
  if (isPercent) {
    const decimals = def.decimals !== undefined ? def.decimals : 1;
    return { type: "percent", decimals };
  }

  // Količine, stanja, težine, kilometri, paketi, palete (standardni brojevi)
  const isNumber =
    /\b(kol|kolicina|količina|stanje|kom|komada|pak|paket|paketa|pal|paleta|palete|tezina|težina|kg|tona|tone|tura|ture|km|predjeni|dos|ss|rop|ulaz|izlaz|prodano|razlika|broj)\b/i.test(
      h
    );
  if (isNumber) {
    const decimals = def.decimals !== undefined ? def.decimals : 1;
    return { type: "number", decimals };
  }

  return { type: "auto" };
}

/**
 * Parsira potencijalno formatirani string u numeričku vrijednost i prepoznaje tip
 *
 * @param {any} val - Vrijednost ćelije
 * @returns {{ isNull?: boolean, isNumber?: boolean, isCurrency?: boolean, isPercent?: boolean, isText?: boolean, value?: any }}
 */
export function parseFormattedValue(val) {
  if (val === null || val === undefined) return { isNull: true };
  if (typeof val === "number") return { isNumber: true, value: val };
  const str = String(val).trim();
  if (!str || str === "-" || str === "—") return { isNull: true };

  // Formatirani novčani string: e.g. "1.250,50 KM", "1.000 KM"
  if (/\bkm\b/i.test(str)) {
    const clean = str.replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".");
    const num = Number(clean);
    if (!isNaN(num)) return { isCurrency: true, value: num };
  }

  // Formatirani procenat: e.g. "15,4%", "15.4%"
  if (str.includes("%")) {
    const clean = str.replace(/[^\d,.-]/g, "").replace(",", ".");
    const num = Number(clean);
    if (!isNaN(num)) return { isPercent: true, value: num / 100 };
  }

  // Evropski formatirani broj: npr. "1.000,0" ili "1.250,5"
  if (/^-?[\d\.]+,[\d]+$/.test(str)) {
    const clean = str.replace(/\./g, "").replace(",", ".");
    const num = Number(clean);
    if (!isNaN(num)) return { isNumber: true, value: num };
  }

  const plainNum = Number(str);
  if (!isNaN(plainNum) && str !== "") {
    return { isNumber: true, value: plainNum };
  }

  return { isText: true, value: str };
}

/**
 * Formatira ćelije radnog lista u Excelu prema standardima:
 * - Valute (currency): Zadržava numeričku formu uz Excel oznaku valute (#,##0.00 "KM")
 * - Procenti (percent): Zadržava numerički procenat uz Excel postotni format (0.0%)
 * - Brojevi (number/thousands): Na 1000 postavlja "1.000,0" (#,##0.0;-#,##0.0;0.0)
 * - Šifre, barkodovi i identifikatori: Čuvaju izvorni tekstualni format bez decimala
 *
 * @param {XLSX.WorkSheet} worksheet - SheetJS radni list
 * @param {Array<Object>} [columns=null] - Opcionalne definicije kolona
 * @returns {XLSX.WorkSheet}
 */
export function formatWorksheetCells(worksheet, columns = null) {
  if (!worksheet || !worksheet["!ref"]) return worksheet;
  const range = XLSX.utils.decode_range(worksheet["!ref"]);

  // Izgradnja mape formata po kolonama
  const colFormats = [];
  for (let C = range.s.c; C <= range.e.c; ++C) {
    const headerCell = worksheet[XLSX.utils.encode_cell({ r: range.s.r, c: C })];
    const header = headerCell ? String(headerCell.v || "") : "";
    let colDef = null;
    if (Array.isArray(columns) && columns.length > 0) {
      colDef =
        columns.find((c) => {
          const k = c.key || c.id || (typeof c.accessor === "string" ? c.accessor : null);
          const l = c.label || c.header || c.title || k;
          return l === header || k === header;
        }) || columns[C];
    }
    colFormats[C] = detectColumnFormat(header, colDef);
  }

  // Formatiranje svakog reda podataka
  for (let R = range.s.r + 1; R <= range.e.r; ++R) {
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
      const cell = worksheet[cellAddress];
      if (!cell) continue;

      const fmt = colFormats[C];
      const parsed = parseFormattedValue(cell.v);
      if (parsed.isNull) continue;

      if (fmt.type === "currency" || parsed.isCurrency) {
        const num = parsed.isCurrency ? parsed.value : Number(cell.v);
        if (!isNaN(num)) {
          const dec = fmt.decimals !== undefined ? fmt.decimals : 2;
          const curr = fmt.currency || "KM";
          const z =
            dec === 1
              ? `#,##0.0 "${curr}";-#,##0.0 "${curr}";0.0 "${curr}"`
              : dec === 0
              ? `#,##0 "${curr}";-#,##0 "${curr}";0 "${curr}"`
              : `#,##0.00 "${curr}";-#,##0.00 "${curr}";0.00 "${curr}"`;
          cell.t = "n";
          cell.v = num;
          cell.z = z;
        }
      } else if (fmt.type === "percent" || parsed.isPercent) {
        let p = parsed.isPercent ? parsed.value : Number(cell.v);
        if (!isNaN(p)) {
          // Ako je proslijeđen kao cjelobrojni/decimalni procenat (npr. 15.4 za 15.4%), pretvori u decimalni omjer 0.154
          if (Math.abs(p) > 1 && !parsed.isPercent) {
            p = p / 100;
          }
          const dec = fmt.decimals !== undefined ? fmt.decimals : 1;
          const z =
            dec === 2
              ? "0.00%;-0.00%;0.00%"
              : dec === 0
              ? "0%;-0%;0%"
              : "0.0%;-0.0%;0.0%";
          cell.t = "n";
          cell.v = p;
          cell.z = z;
        }
      } else if (fmt.type === "number") {
        const num = parsed.isNumber ? parsed.value : Number(cell.v);
        if (!isNaN(num)) {
          // Na 1000 staviti "1.000,0" (1 decimala podrazumijevano)
          const dec = fmt.decimals !== undefined ? fmt.decimals : 1;
          const z =
            dec === 2
              ? "#,##0.00;-#,##0.00;0.00"
              : dec === 0
              ? "#,##0;-#,##0;0"
              : "#,##0.0;-#,##0.0;0.0";
          cell.t = "n";
          cell.v = num;
          cell.z = z;
        }
      } else if (fmt.type === "auto") {
        // Sigurno prepoznavanje numeričkih metrika uz zaštitu barkodova i godina
        if (parsed.isNumber) {
          const num = parsed.value;
          const isYear = num >= 1990 && num <= 2099 && Number.isInteger(num);
          const isBarcode = num > 10000000 && Number.isInteger(num);
          if (!isYear && !isBarcode) {
            cell.t = "n";
            cell.v = num;
            cell.z = "#,##0.0;-#,##0.0;0.0";
          }
        }
      }
    }
  }

  return worksheet;
}

/**
 * Standardizovano rješavanje imena izvozne datoteke
 * Striktno sprječava '[object Object].xlsx' i osigurava usklađenost s pravilima projekta.
 *
 * @param {string|Object} rawName - Naziv datoteke ili objekt sa filterima
 * @param {string} [defaultBase="Logistika_Izvjestaj"] - Rezervni naziv modula
 * @param {boolean} [forceAppendDate=false] - Da li forsirati datumski sufiks
 * @returns {string} - Čisto ime datoteke sa .xlsx ekstenzijom
 */
export function resolveExcelFileName(rawName, defaultBase = "Logistika_Izvjestaj", forceAppendDate = false) {
  let name = "";

  if (typeof rawName === "string") {
    name = rawName;
  } else if (rawName && typeof rawName === "object") {
    // Spriječi '[object Object]' ako je greškom proslijeđen options objekt
    name = rawName.fileName || rawName.filename || rawName.title || defaultBase;
  } else {
    name = defaultBase;
  }

  // Uklanjanje nedozvoljenih znakova u Windows i Unix nazivima datoteka
  let clean = name.trim().replace(/[\\/:*?"<>|]/g, "_");

  // Ukloni postojeći .xlsx sufiks ako je već proslijeđen
  if (clean.toLowerCase().endsWith(".xlsx")) {
    clean = clean.slice(0, -5).trim();
  }

  if (!clean || clean.includes("[object Object]")) {
    clean = defaultBase;
  }

  // Ako naziv već sadrži specifične filtere ili datume (npr. "(01.10.2025 - 30.09.2026)"),
  // ne dodajemo redundantni datumski pečat na kraj datoteke.
  const hasFilterOrDate = /\([^\)]+\)|\b\d{4}[-_]\d{2}[-_]\d{2}\b|\b\d{2}\.\d{2}\.\d{4}\b/.test(clean);

  if (hasFilterOrDate && !forceAppendDate) {
    return `${clean}.xlsx`;
  }

  const now = new Date().toISOString().split("T")[0];
  return `${clean}_${now}.xlsx`;
}

/**
 * Zapisuje radnu svesku i pokreće preuzimanje u browseru
 * @param {XLSX.WorkBook} workbook
 * @param {string|Object} fileName
 * @param {boolean} [forceAppendDate=false]
 */
export function saveWorkbookAsFile(workbook, fileName = "Logistika_Izvjestaj", forceAppendDate = false) {
  const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array", cellStyles: true });
  const blob = new Blob([excelBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
  });
  const defaultBase = typeof fileName === "string" && fileName ? fileName : "Logistika_Izvjestaj";
  const finalFileName = resolveExcelFileName(fileName, defaultBase, forceAppendDate);
  saveBlobAsFile(blob, finalFileName);
}

/**
 * Kreira Excel list iz niza objekata sa automatski proračunatom širinom kolona
 * i formatiranim ćelijama (valute, procenti, brojevi 1.000,0)
 * @param {Array<Object>} rows
 * @param {Array<Object>} [columns] - Opcionalno filtriranje i preimenovanje kolona
 * @returns {XLSX.WorkSheet}
 */
export function createWorksheetFromRows(rows, columns = null) {
  if (!rows || !rows.length) {
    return XLSX.utils.json_to_sheet([]);
  }

  let finalRows = rows;
  if (columns && Array.isArray(columns) && columns.length > 0) {
    const firstRow = rows[0] || {};
    const sampleCol = columns[0] || {};
    const sampleLabel = sampleCol.label || sampleCol.header || sampleCol.title || sampleCol.key || sampleCol.id;
    const isAlreadyMapped = sampleLabel && Object.prototype.hasOwnProperty.call(firstRow, sampleLabel);

    if (!isAlreadyMapped) {
      finalRows = rows.map((row) => {
        const item = {};
        columns.forEach((col) => {
          const colKey = col.key || col.id || (typeof col.accessor === "string" ? col.accessor : null);
          const colLabel = col.label || col.header || col.title || colKey;
          if (!colLabel) return;
          let val = undefined;
          if (typeof col.accessor === "function") {
            try { val = col.accessor(row); } catch (_) { val = undefined; }
          }
          if (val === undefined && colKey && row[colKey] !== undefined) {
            val = row[colKey];
          }
          if (val === undefined && row[colLabel] !== undefined) {
            val = row[colLabel];
          }
          item[colLabel] = val !== undefined ? val : "";
        });
        return item;
      });
    }
  }

  const ws = XLSX.utils.json_to_sheet(finalRows);
  formatWorksheetCells(ws, columns);
  ws["!cols"] = autoFitColumns(finalRows);
  return ws;
}

/**
 * Unificirani izvoz više listova u jednu radnu svesku
 * @param {Object} params
 * @param {Array<{ name: string, data?: Array<Object>, worksheet?: XLSX.WorkSheet, columns?: Array<Object> }>} params.sheets
 * @param {string} params.fileName
 */
export function exportMultiSheetWorkbook({ sheets = [], fileName = "Logistika_Izvjestaj" }) {
  if (!sheets || !sheets.length) {
    toast.warning("Nema listova za izvoz.");
    return;
  }

  const wb = XLSX.utils.book_new();

  sheets.forEach((s) => {
    if (!s) return;
    const cleanName = String(s.name || "List").slice(0, 31);
    let ws = s.worksheet;
    if (!ws && Array.isArray(s.data)) {
      ws = createWorksheetFromRows(s.data, s.columns);
    }
    if (ws) {
      XLSX.utils.book_append_sheet(wb, ws, cleanName);
    }
  });

  saveWorkbookAsFile(wb, fileName);
}
