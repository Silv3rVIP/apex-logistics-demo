import * as XLSX from "xlsx";
import { toast } from "sonner";
import {
  autoFitColumns,
  resolveExcelFileName,
  saveWorkbookAsFile,
  formatWorksheetCells,
  detectColumnFormat,
  parseFormattedValue,
} from "./export-core.js";

export {
  autoFitColumns,
  resolveExcelFileName,
  saveWorkbookAsFile,
  formatWorksheetCells,
  detectColumnFormat,
  parseFormattedValue,
};

/**
 * Clean string or label for Excel cell presentation
 */
function cleanLabel(val) {
  if (val === null || val === undefined) return "";
  return String(val);
}

/**
 * Creates a worksheet from flat tabular data with auto-width columns and formatted cells
 * (currency values retain KM currency format, percentages retain %, numbers formatted with 1.000,0)
 *
 * @param {Array<Object>} data - Tabular row objects
 * @param {Array<Object>} [columns=null] - Optional column definitions
 * @returns {XLSX.WorkSheet}
 */
export function createFlatWorksheet(data, columns = null) {
  if (!data || !data.length) {
    return XLSX.utils.json_to_sheet([]);
  }
  const worksheet = XLSX.utils.json_to_sheet(data);
  formatWorksheetCells(worksheet, columns);
  worksheet["!cols"] = autoFitColumns(data);
  return worksheet;
}

/**
 * Recursively extracts hierarchical nodes into flat rows with Excel outline levels
 * Supports parent rows with child rows collapsable underneath AND separate columns per hierarchy level!
 *
 * @param {Array<Object>} nodes - Tree nodes [{ id, label, level, data, children }]
 * @param {Array<Object>} columns - Visible columns definitions [{ key, label, format }]
 * @param {Array<string>} levelHeaders - Array of hierarchy column headers, e.g. ["Dobavljač", "Artikal"]
 * @param {number} currentLevel - Current recursion level (0 = root)
 * @param {Array} outRows - Accumulated row objects
 * @param {Array} outRowMeta - Accumulated row outline metadata [{ level }]
 * @param {Array<string>} ancestorLabels - Accumulated parent names for lineage
 */
function flattenHierarchyNodes(
  nodes,
  columns,
  levelHeaders,
  currentLevel = 0,
  outRows = [],
  outRowMeta = [],
  ancestorLabels = []
) {
  if (!nodes || !nodes.length) return;

  nodes.forEach((node) => {
    const isParent = Boolean(node.children && node.children.length > 0);
    const nodeLabel = node.label || node.id || "";
    const currentLineage = [...ancestorLabels, nodeLabel];

    const rowObj = {};

    // 1. Populate dedicated hierarchy columns for each level
    if (levelHeaders.length > 1) {
      levelHeaders.forEach((header, idx) => {
        if (idx < currentLevel) {
          // Ancestor level
          rowObj[header] = currentLineage[idx] || "";
        } else if (idx === currentLevel) {
          // Current level
          rowObj[header] = nodeLabel;
        } else {
          // Descendant level (for parent row summary)
          rowObj[header] = idx === currentLevel + 1 && isParent ? `[Zbirno - ${node.children.length} stavki]` : "-";
        }
      });
    } else {
      const header = levelHeaders[0] || "Stavka";
      const indent = "    ".repeat(currentLevel);
      const prefix = currentLevel > 0 ? `${indent}↳ ` : "";
      rowObj[header] = `${prefix}${nodeLabel}`;
    }

    // 2. Populate numeric / data metric columns
    columns.forEach((col) => {
      const colKey = col.key || col.accessor || col.id;
      const colLabel = col.label || col.header || colKey;
      let rawVal = node.data?.[colKey] ?? node[colKey];

      if (typeof rawVal === "number") {
        rowObj[colLabel] = rawVal;
      } else if (rawVal !== null && rawVal !== undefined) {
        const num = Number(rawVal);
        rowObj[colLabel] = !isNaN(num) && rawVal !== "" ? num : String(rawVal);
      } else {
        rowObj[colLabel] = 0;
      }
    });

    outRows.push(rowObj);
    outRowMeta.push({
      level: Math.min(currentLevel, 7), // Excel supports up to 7 outline levels
      isParent,
      nodeId: node.id,
    });

    // 3. Recurse for children
    if (isParent) {
      flattenHierarchyNodes(
        node.children,
        columns,
        levelHeaders,
        currentLevel + 1,
        outRows,
        outRowMeta,
        currentLineage
      );
    }
  });
}

/**
 * Creates a hierarchical worksheet with native Excel collapsible row grouping (Outline Levels)
 * and distinct separate columns for each hierarchy level (e.g. Dobavljač in Col A, Artikal in Col B).
 *
 * @param {Array<Object>} treeData - Tree data structure
 * @param {Object} options
 * @param {Array<Object>} options.columns - Columns configuration [{ key, label, format, align }]
 * @param {string|Array<string>} options.rowHeaderTitle - Header for the hierarchy column (or multi-level string like "Dobavljač → Artikal")
 * @param {Object} options.grandTotal - Optional grand total summary object
 * @param {string} options.grandTotalLabel - Label for the total row
 */
export function createHierarchyWorksheet(treeData, options = {}) {
  const {
    columns = [],
    rowHeaderTitle = "Stavka / Hijerarhija",
    grandTotal = null,
    grandTotalLabel = "UKUPNO",
  } = options;

  // Split multi-level headers if separated by "→" or "->"
  let levelHeaders = [];
  if (Array.isArray(rowHeaderTitle)) {
    levelHeaders = rowHeaderTitle;
  } else if (typeof rowHeaderTitle === "string" && (rowHeaderTitle.includes("→") || rowHeaderTitle.includes("->"))) {
    levelHeaders = rowHeaderTitle.split(/→|->/).map((s) => s.trim()).filter(Boolean);
  } else {
    levelHeaders = [String(rowHeaderTitle || "Stavka")];
  }

  const exportRows = [];
  const rowMeta = [];

  flattenHierarchyNodes(treeData, columns, levelHeaders, 0, exportRows, rowMeta, []);

  // Add Grand Total row if provided
  if (grandTotal) {
    const totalRow = {};
    levelHeaders.forEach((header, idx) => {
      totalRow[header] = idx === 0 ? grandTotalLabel : "-";
    });

    columns.forEach((col) => {
      const colKey = col.key || col.accessor || col.id;
      const colLabel = col.label || col.header || colKey;
      const val = grandTotal[colKey];
      totalRow[colLabel] = typeof val === "number" ? val : Number(val) || 0;
    });
    exportRows.push(totalRow);
    rowMeta.push({ level: 0, isParent: false });
  }

  const worksheet = XLSX.utils.json_to_sheet(exportRows);
  formatWorksheetCells(worksheet, columns);

  // Configure Excel Outline Levels for row grouping (row 0 is header, rows 1..N are data)
  const rowsConfig = [{ level: 0, hpt: 24 }]; // Header row
  rowMeta.forEach((meta) => {
    rowsConfig.push({
      level: meta.level,
      hidden: false,
    });
  });

  worksheet["!rows"] = rowsConfig;
  worksheet["!outline"] = {
    above: true,
    summaryBelow: false,
  };

  // Auto-fit column widths with ample space for hierarchy columns
  const colWidths = autoFitColumns(exportRows, 14, 75);
  levelHeaders.forEach((_, idx) => {
    if (colWidths[idx]) {
      colWidths[idx].wch = Math.max(colWidths[idx].wch, 32);
    }
  });
  worksheet["!cols"] = colWidths;

  return worksheet;
}

/**
 * Export flat tabular data array to an Excel file (.xlsx)
 * Podržava više načina poziva radi potpune fleksibilnosti i unificiranosti:
 *   1. exportToExcel(data, fileName, sheetName)
 *   2. exportToExcel(data, { fileName, sheetName, columns, appendDate })
 *   3. exportToExcel(data, columns, fileName, sheetName)
 *
 * @param {Array<Object>} data - Array of row objects to export
 * @param {string|Object|Array} [arg2] - File name, options object, or columns array
 * @param {string|Object} [arg3] - Sheet name, options object, or file name
 */
export function exportToExcel(data, arg2 = "Logistika_Izvjestaj", arg3 = "Podaci") {
  if (!data || !data.length) {
    toast.warning("Nema podataka za izvoz u Excel.");
    return;
  }

  let fileName = "Logistika_Izvjestaj";
  let sheetName = "Podaci";
  let columns = null;
  let appendDate = false;

  if (Array.isArray(arg2)) {
    // Poziv: exportToExcel(data, columns, fileName/options, sheetName)
    columns = arg2;
    if (typeof arg3 === "object" && arg3 !== null) {
      fileName = arg3.fileName || arg3.filename || fileName;
      sheetName = arg3.sheetName || arg3.sheetname || sheetName;
      if (arg3.appendDate !== undefined) appendDate = arg3.appendDate;
    } else if (typeof arg3 === "string") {
      fileName = arg3;
    }
  } else if (typeof arg2 === "object" && arg2 !== null) {
    // Poziv: exportToExcel(data, { fileName, sheetName, columns, appendDate })
    fileName = arg2.fileName || arg2.filename || fileName;
    sheetName = arg2.sheetName || arg2.sheetname || sheetName;
    columns = arg2.columns || null;
    if (arg2.appendDate !== undefined) appendDate = arg2.appendDate;
  } else if (typeof arg2 === "string") {
    // Poziv: exportToExcel(data, fileName, sheetName)
    fileName = arg2;
    if (typeof arg3 === "string") {
      sheetName = arg3;
    } else if (typeof arg3 === "object" && arg3 !== null) {
      sheetName = arg3.sheetName || arg3.sheetname || sheetName;
      columns = arg3.columns || null;
      if (arg3.appendDate !== undefined) appendDate = arg3.appendDate;
    }
  }

  // Ako su definisane specifične vidljive kolone, mapiramo podatke sa jasnim čitljivim nazivima kolona
  let exportRows = data;
  if (columns && Array.isArray(columns) && columns.length > 0) {
    const firstRow = data[0] || {};
    const sampleCol = columns[0] || {};
    const sampleLabel = sampleCol.label || sampleCol.header || sampleCol.title || sampleCol.key || sampleCol.id;
    const isAlreadyMapped = sampleLabel && Object.prototype.hasOwnProperty.call(firstRow, sampleLabel);

    if (!isAlreadyMapped) {
      exportRows = data.map((row) => {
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

  const worksheet = createFlatWorksheet(exportRows, columns);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, String(sheetName || "Podaci").slice(0, 31));

  saveWorkbookAsFile(workbook, fileName, appendDate);
}

/**
 * Export hierarchical matrix data with collapsible grouping rows and separate level columns into Excel (.xlsx)
 *
 * @param {Array<Object>} treeData - Hierarchical data array
 * @param {Object} options
 * @param {string} options.fileName - File name without extension
 * @param {string} options.sheetName - Sheet name
 * @param {Array<Object>} options.columns - Visible columns definitions
 * @param {string|Array<string>} options.rowHeaderTitle - Title for hierarchy column or levels
 * @param {Object} options.grandTotal - Total row object
 * @param {string} options.grandTotalLabel - Label for grand total
 */
export function exportHierarchyToExcel(treeData, options = {}) {
  const {
    fileName = "Logistika_Matrica",
    sheetName = "Matrica",
    columns = [],
    rowHeaderTitle = "Stavka / Hijerarhija",
    grandTotal = null,
    grandTotalLabel = "UKUPNO",
  } = options;

  if (!treeData || !treeData.length) {
    toast.warning("Nema podataka za izvoz u Excel.");
    return;
  }

  const worksheet = createHierarchyWorksheet(treeData, {
    columns,
    rowHeaderTitle,
    grandTotal,
    grandTotalLabel,
  });

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, String(sheetName || "Matrica").slice(0, 31));

  saveWorkbookAsFile(workbook, fileName);
}

/**
 * Exports multiple sheets (both flat and hierarchical) into a single Excel workbook (.xlsx)
 *
 * @param {Array<Object>} sheets - Array of sheet specs [{ name, worksheet }]
 * @param {string} fileName - Base file name
 */
export function exportMultiSheetWorkbook(sheets = [], fileName = "Logistika_Kompletan_Izvjestaj") {
  if (!sheets || !sheets.length) {
    toast.warning("Nema listova za izvoz.");
    return;
  }

  const workbook = XLSX.utils.book_new();

  sheets.forEach((s) => {
    if (s && s.worksheet) {
      const cleanName = (s.name || "List").slice(0, 31);
      XLSX.utils.book_append_sheet(workbook, s.worksheet, cleanName);
    }
  });

  saveWorkbookAsFile(workbook, fileName);
}

/**
 * Univerzalni helper za izvoz podataka DataTable komponente u Excel (.xlsx)
 * Usklađen sa strogim standardom imenovanja iz .agents/AGENTS.md:
 * Format: [ModuleName] ([Period ili AktivniFilteri]).xlsx
 *
 * @param {Object} options
 * @param {Array<Object>} options.data - Niz redova za izvoz
 * @param {Array<Object>} options.columns - Definicije kolona iz tableConfig-a
 * @param {string} [options.moduleName='Izvjestaj'] - Naziv modula (npr. 'CD-Artikli', 'CDIS')
 * @param {string} [options.period=''] - Vremenski period ili filter (npr. '01.10.2025 - 30.09.2026')
 * @param {Set|Array} [options.hiddenKeys=null] - Skup skrivenih kolona koje treba preskočiti
 * @param {string} [options.sheetName='Podaci'] - Naziv radnog lista
 */
export function exportTableToExcel({
  data = [],
  columns = [],
  moduleName = "Izvještaj",
  period = "",
  hiddenKeys = null,
  sheetName = "Podaci",
}) {
  if (!data || !data.length) {
    toast.warning("Nema podataka za izvoz u Excel.");
    return false;
  }

  try {
    const hiddenSet = hiddenKeys instanceof Set ? hiddenKeys : new Set(hiddenKeys || []);
    
    // Filtriraj samo aktivne i vidljive kolone
    const visibleCols = (columns || []).filter((col) => {
      const key = col.key || col.id || col.accessor;
      if (!key) return false;
      if (hiddenSet.has(key)) return false;
      // Preskoči čisto interaktivne kolone poput akcija ili selektora
      if (key === "actions" || key === "select" || key === "_select") return false;
      return true;
    });

    const exportRows = data.map((row) => {
      const item = {};
      visibleCols.forEach((col) => {
        const key = col.key || col.id || col.accessor;
        const header = col.header || col.label || col.title || key;
        let val = typeof col.accessor === "function" ? col.accessor(row) : row[key];
        if (val === undefined || val === null) {
          val = "";
        }
        item[header] = val;
      });
      return item;
    });

    const worksheet = createFlatWorksheet(exportRows, visibleCols);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, String(sheetName || "Podaci").slice(0, 31));

    // Obavezno pravilo formata: [ImeModula] ([Period]).xlsx
    const cleanPeriod = period ? ` (${period})` : "";
    const fileName = `${moduleName}${cleanPeriod}.xlsx`;

    XLSX.writeFile(workbook, fileName);

    toast.success("Izvoz u Excel završen", {
      description: `Uspješno izvezeno ${data.length.toLocaleString("bs-BA")} redova u "${fileName}".`,
    });
    return true;
  } catch (err) {
    console.error("Greška pri izvozu tabele u Excel:", err);
    toast.error("Greška pri izvozu u Excel", {
      description: err.message || "Došlo je do neočekivane greške.",
    });
    return false;
  }
}

