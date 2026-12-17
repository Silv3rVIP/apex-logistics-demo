import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatNumberEU } from "@/lib/utils";
import { saveWorkbookAsFile, autoFitColumns, cleanPdfText, formatWorksheetCells } from "@/lib/export-core";

export { cleanPdfText };

function formatRowForExcel(r, prefix = "") {
  return {
    Stavka: prefix + (r.label || ""),
    Paleta: r.Paleta ?? 0,
    Stavki: r.Stavki ?? 0,
    Paketa: r.Paketa ?? 0,
    "Komada (Kol)": r.Komada ?? 0,
    "Br.Masa": r.BrMasa ?? 0,
    "NV (KM)": r.NV ?? 0,
  };
}

/**
 * Exports all 4 VP>MP tables into a single Excel (.xlsx) workbook with 4 separate sheets.
 */
export function exportVpMpMultiSheetExcel({
  vpj = [],
  mpj = [],
  year = [],
  art = [],
  total = null,
  source = "PL",
}) {
  const workbook = XLSX.utils.book_new();

  // 1. Sheet: 1. Izlazna skladišta (VPJ)
  const vpjRows = vpj.map((r) => formatRowForExcel(r));
  if (total) vpjRows.push(formatRowForExcel(total, "UKUPNO "));
  const wsVpj = XLSX.utils.json_to_sheet(vpjRows);
  formatWorksheetCells(wsVpj);
  wsVpj["!cols"] = autoFitColumns(vpjRows);
  XLSX.utils.book_append_sheet(workbook, wsVpj, "1. Skladista (VPJ)");

  // 2. Sheet: 2. Maloprodajni objekti (MPJ) (sa collapsible nivoima)
  const mpjRows = [];
  const mpjRowLevels = [{ level: 0, hpt: 24 }];
  mpj.forEach((p) => {
    mpjRows.push(formatRowForExcel(p));
    mpjRowLevels.push({ level: 0, hidden: false });
    if (p.children && p.children.length > 0) {
      p.children.forEach((c) => {
        mpjRows.push(formatRowForExcel(c, "    ↳ "));
        mpjRowLevels.push({ level: 1, hidden: false });
      });
    }
  });
  if (total) {
    mpjRows.push(formatRowForExcel(total, "UKUPNO "));
    mpjRowLevels.push({ level: 0, hidden: false });
  }
  const wsMpj = XLSX.utils.json_to_sheet(mpjRows);
  formatWorksheetCells(wsMpj);
  wsMpj["!rows"] = mpjRowLevels;
  wsMpj["!outline"] = { above: true, summaryBelow: false };
  wsMpj["!cols"] = autoFitColumns(mpjRows, 14, 55);
  XLSX.utils.book_append_sheet(workbook, wsMpj, "2. Maloprodaja (MPJ)");

  // 3. Sheet: 3. Godina x Mjesec (sa collapsible nivoima)
  const yearRows = [];
  const yearRowLevels = [{ level: 0, hpt: 24 }];
  year.forEach((y) => {
    yearRows.push(formatRowForExcel(y));
    yearRowLevels.push({ level: 0, hidden: false });
    if (y.children && y.children.length > 0) {
      y.children.forEach((m) => {
        yearRows.push(formatRowForExcel(m, "    ↳ "));
        yearRowLevels.push({ level: 1, hidden: false });
      });
    }
  });
  if (total) {
    yearRows.push(formatRowForExcel(total, "UKUPNO "));
    yearRowLevels.push({ level: 0, hidden: false });
  }
  const wsYear = XLSX.utils.json_to_sheet(yearRows);
  formatWorksheetCells(wsYear);
  wsYear["!rows"] = yearRowLevels;
  wsYear["!outline"] = { above: true, summaryBelow: false };
  wsYear["!cols"] = autoFitColumns(yearRows, 14, 55);
  XLSX.utils.book_append_sheet(workbook, wsYear, "3. Godina x Mjesec");

  // 4. Sheet: 4. Robne grupe x Artikli (sa collapsible nivoima)
  const artRows = [];
  const artRowLevels = [{ level: 0, hpt: 24 }];
  art.forEach((g) => {
    artRows.push(formatRowForExcel(g));
    artRowLevels.push({ level: 0, hidden: false });
    if (g.children && g.children.length > 0) {
      g.children.forEach((a) => {
        artRows.push(formatRowForExcel(a, "    ↳ "));
        artRowLevels.push({ level: 1, hidden: false });
      });
    }
  });
  if (total) {
    artRows.push(formatRowForExcel(total, "UKUPNO "));
    artRowLevels.push({ level: 0, hidden: false });
  }
  const wsArt = XLSX.utils.json_to_sheet(artRows);
  formatWorksheetCells(wsArt);
  wsArt["!rows"] = artRowLevels;
  wsArt["!outline"] = { above: true, summaryBelow: false };
  wsArt["!cols"] = autoFitColumns(artRows, 14, 55);
  XLSX.utils.book_append_sheet(workbook, wsArt, "4. Grupe x Artikli");

  saveWorkbookAsFile(workbook, `VP_MP_Logisticki_Tokovi_${source}`);
}

/**
 * Builds table headers and body for jsPDF AutoTable.
 */
function buildAutoTableConfig(rows, title, total = null) {
  const head = [
    [
      { content: cleanPdfText(title), styles: { halign: "left", fontStyle: "bold", fillColor: [240, 243, 246], textColor: [15, 23, 42] } },
      "Paleta",
      "Stavki",
      "Paketa",
      "Komada",
      "Br.Masa",
      "NV (KM)",
    ],
  ];

  const body = [];
  const addRow = (r, prefix = "") => {
    const cleanLabel = cleanPdfText(prefix + (r.label || ""));
    body.push([
      cleanLabel,
      formatNumberEU(r.Paleta),
      formatNumberEU(r.Stavki),
      formatNumberEU(r.Paketa),
      formatNumberEU(r.Komada),
      formatNumberEU(r.BrMasa),
      formatNumberEU(r.NV),
    ]);
  };

  rows.forEach((r) => {
    addRow(r);
    if (r.children && r.children.length > 0) {
      r.children.forEach((c) => addRow(c, "    - "));
    }
  });

  if (total) {
    addRow(total, "UKUPNO ");
  }

  return {
    head,
    body,
  };
}

/**
 * Exports all 4 VP>MP tables into a 4-page Landscape PDF document with clean diacritics.
 */
export function exportVpMpLandscapePdf({
  vpj = [],
  mpj = [],
  year = [],
  art = [],
  total = null,
  source = "PL",
}) {
  const doc = new jsPDF("l", "mm", "a4"); // Landscape A4: 297mm x 210mm
  const now = new Date().toLocaleDateString("bs-BA");
  const sourceLabel = source === "KALK" ? "ULAZ U MPJ (KALK)" : "IZLAZ IZ VPJ (PL)";

  const tables = [
    { title: "1. Izlazna skladišta (VPJ)", rows: vpj },
    { title: "2. Maloprodajni objekti (MPJ) po regijama", rows: mpj },
    { title: "3. Godina x Mjesec logistički tokovi", rows: year },
    { title: "4. Robne grupe (G7) x Artikli", rows: art },
  ];

  tables.forEach((t, idx) => {
    if (idx > 0) {
      doc.addPage();
    }

    // Title & Header Banner
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(10, 10, 277, 14, "F");

    doc.setFontSize(11);
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.text(`VP > MP LOGISTICKI TOKOVI - ${sourceLabel}`, 14, 19);

    doc.setFontSize(8.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(203, 213, 225);
    doc.text(`Tabela ${idx + 1}/4 | Datum: ${now} | Izvor: Azure Fabric Semantic Model`, 282, 19, { align: "right" });

    // Render Table using AutoTable
    const { head, body } = buildAutoTableConfig(t.rows, t.title, total);

    autoTable(doc, {
      startY: 28,
      head,
      body,
      theme: "grid",
      styles: {
        fontSize: 7.5,
        cellPadding: 1.2,
        overflow: "linebreak",
        halign: "right",
        textColor: [30, 41, 59],
        lineColor: [226, 232, 240],
        lineWidth: 0.15,
      },
      headStyles: {
        fontSize: 8,
        fontStyle: "bold",
        halign: "right",
        fillColor: [241, 245, 249],
        textColor: [15, 23, 42],
      },
      columnStyles: {
        0: { halign: "left", cellWidth: 70, fontStyle: "bold" },
        6: { fontStyle: "bold", textColor: [4, 120, 87] }, // emerald-700
      },
      margin: { left: 10, right: 10, bottom: 10 },
      didDrawPage: () => {
        doc.setFontSize(7);
        doc.setTextColor(150);
        doc.text(
          "Apex Retail d.o.o. Export Analitika - Generisano automatski iz Azure Fabric Semantic Modela",
          14,
          205
        );
      },
    });
  });

  const fileDate = new Date().toISOString().split("T")[0];
  doc.save(`VP_MP_Logisticki_Tokovi_${source}_${fileDate}.pdf`);
}
