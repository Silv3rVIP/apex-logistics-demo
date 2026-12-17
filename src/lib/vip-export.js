import * as XLSX from "xlsx";
import ExcelJS from "exceljs/dist/exceljs.min.js";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatNumberEU, formatPercentEU } from "@/lib/utils";
import { saveWorkbookAsFile, saveBlobAsFile, autoFitColumns, cleanPdfText, formatWorksheetCells } from "@/lib/export-core";

const saveAs = saveBlobAsFile;

export { cleanPdfText };

function formatRowForExcel(r, isKO, baseYear, targetYear, prefix = "", hideKO = false) {
  const b = r.yBase || r.y2025 || {};
  const t = r.yTarget || r.y2026 || {};

  if (!isKO) {
    return {
      Stavka: prefix + (r.label || ""),
      [`${baseYear} Ulaz`]: b.Ulaz ?? 0,
      [`${baseYear} Otpis`]: b.Otpis ?? 0,
      [`${baseYear} O/U%`]: formatPercentEU(b.OU_Pct),
      [`${baseYear} Povrat`]: b.Povrat ?? 0,
      [`${baseYear} P/U%`]: formatPercentEU(b.PU_Pct),
      [`${baseYear} P+O`]: b.POSum ?? 0,
      [`${baseYear} PO/U%`]: formatPercentEU(b.POU_Pct),
      [`${targetYear} Ulaz`]: t.Ulaz ?? 0,
      [`${targetYear} Otpis`]: t.Otpis ?? 0,
      [`${targetYear} O/U%`]: formatPercentEU(t.OU_Pct),
      [`${targetYear} Povrat`]: t.Povrat ?? 0,
      [`${targetYear} P/U%`]: formatPercentEU(t.PU_Pct),
      [`${targetYear} P+O`]: t.POSum ?? 0,
      [`${targetYear} PO/U%`]: formatPercentEU(t.POU_Pct),
    };
  }

  const row = {
    Stavka: prefix + (r.label || ""),
    [`${baseYear} Ulaz`]: b.Ulaz ?? 0,
    [`${baseYear} Otpis`]: b.Otpis ?? 0,
    [`${baseYear} Povrat`]: b.Povrat ?? 0,
    [`${baseYear} P+O`]: b.POSum ?? 0,
    [`${baseYear} PO/U`]: formatPercentEU(b.POU_Pct),
  };
  if (!hideKO) row[`${baseYear} KO`] = Math.round(Number(b.KO ?? 0));
  row[`${baseYear} PO-KO`] = b.PO_KO ?? 0;
  row[`${baseYear} (PO-KO)/U`] = formatPercentEU(b.PO_KO_U_Pct);

  row[`${targetYear} Ulaz`] = t.Ulaz ?? 0;
  row[`${targetYear} Otpis`] = t.Otpis ?? 0;
  row[`${targetYear} Povrat`] = t.Povrat ?? 0;
  row[`${targetYear} P+O`] = t.POSum ?? 0;
  row[`${targetYear} PO/U`] = formatPercentEU(t.POU_Pct);
  if (!hideKO) row[`${targetYear} KO`] = Math.round(Number(t.KO ?? 0));
  row[`${targetYear} PO-KO`] = t.PO_KO ?? 0;
  row[`${targetYear} (PO-KO)/U`] = formatPercentEU(t.PO_KO_U_Pct);

  return row;
}

/**
 * Exports all 4 ViP-402 tables into a single Excel (.xlsx) workbook with 4 separate sheets.
 */
export function exportVip402MultiSheetExcel({
  cdVip = [],
  monthCd = [],
  mpj = [],
  artikli = [],
  total = null,
  bookmark = "402",
  nvKol = "Kol",
  baseYear = 2025,
  targetYear = 2026,
}) {
  const isKO = bookmark === "KO";
  const workbook = XLSX.utils.book_new();

  // 1. Sheet: Mjesec x CD-ViP (sa collapsible nivoima)
  const monthRows = [];
  const monthRowLevels = [{ level: 0, hpt: 24 }];
  monthCd.forEach((m) => {
    monthRows.push(formatRowForExcel(m, isKO, baseYear, targetYear));
    monthRowLevels.push({ level: 0, hidden: false });
    if (m.children && m.children.length > 0) {
      m.children.forEach((c) => {
        monthRows.push(formatRowForExcel(c, isKO, baseYear, targetYear, "    ↳ "));
        monthRowLevels.push({ level: 1, hidden: false });
      });
    }
  });
  if (total) {
    monthRows.push(formatRowForExcel(total, isKO, baseYear, targetYear, "UKUPNO "));
    monthRowLevels.push({ level: 0, hidden: false });
  }
  const wsMonth = XLSX.utils.json_to_sheet(monthRows);
  formatWorksheetCells(wsMonth);
  wsMonth["!rows"] = monthRowLevels;
  wsMonth["!outline"] = { above: true, summaryBelow: false };
  wsMonth["!cols"] = autoFitColumns(monthRows, 14, 50);
  XLSX.utils.book_append_sheet(workbook, wsMonth, "1. Mjesec x CD");

  // 2. Sheet: Šifra - Naziv Artikla I
  const artRows = artikli.map((r) => formatRowForExcel(r, isKO, baseYear, targetYear));
  if (total) artRows.push(formatRowForExcel(total, isKO, baseYear, targetYear, "UKUPNO "));
  const wsArt = XLSX.utils.json_to_sheet(artRows);
  formatWorksheetCells(wsArt);
  wsArt["!cols"] = autoFitColumns(artRows);
  XLSX.utils.book_append_sheet(workbook, wsArt, "2. Artikli VIP");

  // 3. Sheet: CD-ViP
  const cdRows = cdVip.map((r) => formatRowForExcel(r, isKO, baseYear, targetYear));
  if (total) cdRows.push(formatRowForExcel(total, isKO, baseYear, targetYear, "UKUPNO "));
  const wsCd = XLSX.utils.json_to_sheet(cdRows);
  formatWorksheetCells(wsCd);
  wsCd["!cols"] = autoFitColumns(cdRows);
  XLSX.utils.book_append_sheet(workbook, wsCd, "3. CD-ViP");

  // 4. Sheet: Šifra - Naziv PJ (MPJ) - KO kolona je skrivena na MPJ nivou
  const mpjRows = mpj.map((r) => formatRowForExcel(r, isKO, baseYear, targetYear, "", true));
  if (total) mpjRows.push(formatRowForExcel(total, isKO, baseYear, targetYear, "UKUPNO ", true));
  const wsMpj = XLSX.utils.json_to_sheet(mpjRows);
  formatWorksheetCells(wsMpj);
  wsMpj["!cols"] = autoFitColumns(mpjRows);
  XLSX.utils.book_append_sheet(workbook, wsMpj, "4. Maloprodaja (PJ)");

  saveWorkbookAsFile(workbook, `ViP_Kontrola_402_Kompletan_Izvjestaj_${bookmark}_${nvKol}`);
}

/**
 * Builds table headers and body for jsPDF AutoTable with diacritic sanitization.
 */
function buildAutoTableConfig(rows, title, isKO, baseYear, targetYear, total = null, hideKO = false) {
  const colCount = isKO ? (hideKO ? 7 : 8) : 7;

  const headTier1 = [
    { content: cleanPdfText(title), rowSpan: 2, styles: { halign: "left", valign: "middle", fontStyle: "bold", fillColor: [240, 243, 246], textColor: [15, 23, 42] } },
    { content: String(baseYear), colSpan: colCount, styles: { halign: "center", fontStyle: "bold", fillColor: [226, 232, 240], textColor: [15, 23, 42] } },
    { content: String(targetYear), colSpan: colCount, styles: { halign: "center", fontStyle: "bold", fillColor: [219, 234, 254], textColor: [30, 58, 138] } },
  ];

  const koSubCols = hideKO
    ? ["Ulaz", "Otpis", "Povrat", "P+O", "PO/U%", "PO-KO", "(PO-KO)/U"]
    : ["Ulaz", "Otpis", "Povrat", "P+O", "PO/U%", "KO", "PO-KO", "(PO-KO)/U"];

  const subColsBase = !isKO
    ? ["Ulaz", "Otpis", "O/U%", "Povrat", "P/U%", "P+O", "PO/U%"]
    : koSubCols;

  const subColsTarget = !isKO
    ? ["Ulaz", "Otpis", "O/U%", "Povrat", "P/U%", "P+O", "PO/U%"]
    : koSubCols;

  const headTier2 = [...subColsBase, ...subColsTarget];

  const formatKoMetrics = (y) => {
    const arr = [
      formatNumberEU(y.Ulaz),
      formatNumberEU(y.Otpis),
      formatNumberEU(y.Povrat),
      formatNumberEU(y.POSum),
      formatPercentEU(y.POU_Pct),
    ];
    if (!hideKO) arr.push(formatNumberEU(y.KO));
    arr.push(formatNumberEU(y.PO_KO), formatPercentEU(y.PO_KO_U_Pct));
    return arr;
  };

  const body = [];
  const addRow = (r, prefix = "") => {
    const b = r.yBase || r.y2025 || {};
    const t = r.yTarget || r.y2026 || {};

    const baseMetrics = !isKO
      ? [
          formatNumberEU(b.Ulaz),
          formatNumberEU(b.Otpis),
          formatPercentEU(b.OU_Pct),
          formatNumberEU(b.Povrat),
          formatPercentEU(b.PU_Pct),
          formatNumberEU(b.POSum),
          formatPercentEU(b.POU_Pct),
        ]
      : formatKoMetrics(b);

    const targetMetrics = !isKO
      ? [
          formatNumberEU(t.Ulaz),
          formatNumberEU(t.Otpis),
          formatPercentEU(t.OU_Pct),
          formatNumberEU(t.Povrat),
          formatPercentEU(t.PU_Pct),
          formatNumberEU(t.POSum),
          formatPercentEU(t.POU_Pct),
        ]
      : formatKoMetrics(t);

    const cleanLabel = cleanPdfText(prefix + (r.label || ""));
    body.push([cleanLabel, ...baseMetrics, ...targetMetrics]);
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
    head: [headTier1, headTier2],
    body,
  };
}

/**
 * Exports all 4 ViP-402 tables into a 4-page Landscape PDF document with clean diacritics.
 */
export function exportVip402LandscapePdf({
  cdVip = [],
  monthCd = [],
  mpj = [],
  artikli = [],
  total = null,
  bookmark = "402",
  nvKol = "Kol",
  baseYear = 2025,
  targetYear = 2026,
}) {
  const isKO = bookmark === "KO";
  const doc = new jsPDF("l", "mm", "a4"); // Landscape A4: 297mm x 210mm
  const unitLabel = nvKol === "NV" ? "KM" : "Kol";
  const now = new Date().toLocaleDateString("bs-BA");

  const tables = [
    { title: "1. Mjesec x Distributivni Centar (Mjesec x CD-ViP)", rows: monthCd },
    { title: "2. Artikli ViP Asortiman", rows: artikli },
    { title: "3. Distributivni Centri (CD-ViP)", rows: cdVip },
    { title: "4. Maloprodajni Objekti (PJ)", rows: mpj, hideKO: true },
  ];

  tables.forEach((t, idx) => {
    if (idx > 0) {
      doc.addPage("a4", "l");
    }

    // Header title and metadata on top of each page
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text(cleanPdfText(`ViP-Kontrola 402 - ${t.title}`), 14, 12);

    doc.setFontSize(8.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100);
    doc.text(
      cleanPdfText(`Prikaz: ${unitLabel} | Mod: ${bookmark === "KO" ? "402 + KO" : "ViP 402"} | Poredjenje: ${baseYear} vs ${targetYear} | Datum: ${now} | Stranica ${idx + 1} od 4`),
      14,
      17
    );
    doc.setTextColor(0);

    const cfg = buildAutoTableConfig(t.rows, t.title, isKO, baseYear, targetYear, total, Boolean(t.hideKO));

    autoTable(doc, {
      startY: 20,
      head: cfg.head,
      body: cfg.body,
      theme: "grid",
      styles: {
        fontSize: 7.5,
        cellPadding: 1.2,
        halign: "right",
        font: "helvetica",
        textColor: [30, 41, 59],
        lineColor: [226, 232, 240],
        lineWidth: 0.15,
      },
      headStyles: {
        fontSize: 7.5,
        fontStyle: "bold",
        halign: "right",
        fillColor: [241, 245, 249],
        textColor: [15, 23, 42],
      },
      columnStyles: {
        0: { halign: "left", cellWidth: 55, fontStyle: "bold" },
      },
      margin: { left: 10, right: 10, bottom: 10 },
      didDrawPage: (data) => {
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
  doc.save(`ViP_Kontrola_402_Kompletan_Izvjestaj_${bookmark}_${nvKol}_${fileDate}.pdf`);
}

/**
 * Helper to format date display for KK_KO export
 */
function formatDateForExport(val) {
  if (!val) return "";
  if (typeof val === "number" || /^\d{5}$/.test(String(val).trim())) {
    const serial = Number(val);
    const utcDays = serial - 25569;
    const date = new Date(utcDays * 86400 * 1000);
    const d = String(date.getUTCDate()).padStart(2, "0");
    const m = String(date.getUTCMonth() + 1).padStart(2, "0");
    const y = date.getUTCFullYear();
    return `${d}.${m}.${y}`;
  }
  const str = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    const [y, m, d] = str.slice(0, 10).split("-");
    return `${d}.${m}.${y}`;
  }
  return str;
}

/**
 * Exports KK_KO (Kontrola Kvaliteta vs KO) multi-tab view into a multi-sheet Excel (.xlsx) workbook.
 */
export function exportVipKontrolaKoExcel({ kkKoData = {}, nvKol = "Kol" }) {
  const isNV = nvKol === "NV";
  const unit = isNV ? "KM" : "kg";
  const workbook = XLSX.utils.book_new();

  const dobavljaci = kkKoData.dobavljaci || [];
  const artikli = kkKoData.artikli || [];
  const trend = kkKoData.trend || [];
  const records = kkKoData.records || [];
  const summary = kkKoData.summary || {};

  // 1. Sheet: Po Dobavljačima
  const dobRows = dobavljaci.map((d) => ({
    Dobavljač: d.dob || "",
    "Broj Prijema": d.count || 0,
    [`Ulaz (${unit})`]: isNV ? d.ulazNv : d.ulaz,
    [`Procjena Tehnologa (${unit})`]: isNV ? d.procNv : d.procKg,
    "Proc. %": formatPercentEU(((isNV ? d.procNvPct : d.procPct) || 0) / 100),
    [`Zapisnik (${unit})`]: isNV ? d.zapNv : d.zapKg,
    "Zap. %": formatPercentEU(((isNV ? d.zapNvPct : d.zapPct) || 0) / 100),
    [`Devijacija (Zap-Proc) ${unit}`]: isNV ? d.devZapProcNv : d.devZapProcKg,
    [`Kreirani KO (${unit})`]: isNV ? d.koNv : d.koKg,
    "KO / Zap. %": formatPercentEU(((isNV ? d.realizacijaKoNvPct : d.realizacijaKoPct) || 0) / 100),
    [`Razlika (Zap-KO) ${unit}`]: isNV ? d.devZapKoNv : d.devZapKoKg,
  }));

  if (summary && Object.keys(summary).length > 0) {
    dobRows.push({
      Dobavljač: "UKUPNO",
      "Broj Prijema": summary.totalPrijema || 0,
      [`Ulaz (${unit})`]: isNV ? summary.totalUlazNv : summary.totalUlaz,
      [`Procjena Tehnologa (${unit})`]: isNV ? summary.totalProcNv : summary.totalProcKg,
      "Proc. %": formatPercentEU(((isNV ? summary.totalProcNvPct : summary.totalProcPct) || 0) / 100),
      [`Zapisnik (${unit})`]: isNV ? summary.totalZapNv : summary.totalZapKg,
      "Zap. %": formatPercentEU(((isNV ? summary.totalZapNvPct : summary.totalZapPct) || 0) / 100),
      [`Devijacija (Zap-Proc) ${unit}`]: isNV ? summary.totalDevZapProcNv : summary.totalDevZapProcKg,
      [`Kreirani KO (${unit})`]: isNV ? summary.totalKoNv : summary.totalKoKg,
      "KO / Zap. %": formatPercentEU(((isNV ? summary.totalRealizacijaKoNvPct : summary.totalRealizacijaKoPct) || 0) / 100),
      [`Razlika (Zap-KO) ${unit}`]: isNV ? summary.totalDevZapKoNv : summary.totalDevZapKoKg,
    });
  }

  const wsDob = XLSX.utils.json_to_sheet(dobRows);
  formatWorksheetCells(wsDob);
  wsDob["!cols"] = autoFitColumns(dobRows, 12, 45);
  XLSX.utils.book_append_sheet(workbook, wsDob, "1. Po Dobavljačima");

  // 2. Sheet: Po Artiklima
  const artRows = artikli.map((a) => ({
    "Šifra artikla": a.sifra || "",
    "Šifra - Naziv Artikla": a.sifra && a.artikal && !a.artikal.startsWith(a.sifra) ? `${a.sifra} - ${a.artikal}` : (a.artikal || a.sifra || ""),
    "NC (KM/kg)": a.nc ?? 0,
    "Broj Prijema": a.count || 0,
    [`Ulaz (${unit})`]: isNV ? a.ulazNv : a.ulaz,
    [`Stanje VP (${unit})`]: isNV ? a.stanjeVpNv : a.stanjeVpKg,
    "VP %": formatPercentEU(((isNV ? a.stanjeVpNvPct : a.stanjeVpPct) || 0) / 100),
    [`Prodaja MP (${unit})`]: isNV ? a.prodatoNv : a.prodatoKg,
    "Prodaja MP %": formatPercentEU(((isNV ? a.prodatoNvPct : a.prodatoPct) || 0) / 100),
    [`Povrat + Otpis MP (${unit})`]: isNV ? a.poNv : a.poKg,
    "P+O MP %": formatPercentEU(((isNV ? a.poNvPct : a.poPct) || 0) / 100),
    [`Procjena Tehnologa (${unit})`]: isNV ? a.procNv : a.procKg,
    "Proc. %": formatPercentEU(((isNV ? a.procNvPct : a.procPct) || 0) / 100),
    [`Zapisnik (${unit})`]: isNV ? a.zapNv : a.zapKg,
    "Zap. %": formatPercentEU(((isNV ? a.zapNvPct : a.zapPct) || 0) / 100),
    [`Devijacija (Zap-Proc) ${unit}`]: isNV ? a.devZapProcNv : a.devZapProcKg,
    [`Kreirani KO (${unit})`]: isNV ? a.koNv : a.koKg,
    "Realizacija KO %": formatPercentEU(((isNV ? a.realizacijaKoNvPct : a.realizacijaKoPct) || 0) / 100),
  }));

  if (summary && Object.keys(summary).length > 0) {
    artRows.push({
      Šifra: "",
      "Naziv Artikla": "UKUPNO",
      "NC (KM/kg)": 0,
      "Broj Prijema": summary.totalPrijema || 0,
      [`Ulaz (${unit})`]: isNV ? summary.totalUlazNv : summary.totalUlaz,
      [`Stanje VP (${unit})`]: isNV ? summary.totalStanjeVpNv : summary.totalStanjeVpKg,
      "VP %": formatPercentEU(((isNV ? summary.totalStanjeVpNvPct : summary.totalStanjeVpPct) || 0) / 100),
      [`Prodaja MP (${unit})`]: isNV ? summary.totalProdatoNv : summary.totalProdatoKg,
      "Prodaja MP %": formatPercentEU(((isNV ? summary.totalProdatoNvPct : summary.totalProdatoPct) || 0) / 100),
      [`Povrat + Otpis MP (${unit})`]: isNV ? summary.totalPoNv : summary.totalPoKg,
      "P+O MP %": formatPercentEU(((isNV ? summary.totalPoNvPct : summary.totalPoPct) || 0) / 100),
      [`Procjena Tehnologa (${unit})`]: isNV ? summary.totalProcNv : summary.totalProcKg,
      "Proc. %": formatPercentEU(((isNV ? summary.totalProcNvPct : summary.totalProcPct) || 0) / 100),
      [`Zapisnik (${unit})`]: isNV ? summary.totalZapNv : summary.totalZapKg,
      "Zap. %": formatPercentEU(((isNV ? summary.totalZapNvPct : summary.totalZapPct) || 0) / 100),
      [`Devijacija (Zap-Proc) ${unit}`]: isNV ? summary.totalDevZapProcNv : summary.totalDevZapProcKg,
      [`Kreirani KO (${unit})`]: isNV ? summary.totalKoNv : summary.totalKoKg,
      "Realizacija KO %": formatPercentEU(((isNV ? summary.totalRealizacijaKoNvPct : summary.totalRealizacijaKoPct) || 0) / 100),
    });
  }

  const wsArt = XLSX.utils.json_to_sheet(artRows);
  formatWorksheetCells(wsArt);
  wsArt["!cols"] = autoFitColumns(artRows, 12, 45);
  XLSX.utils.book_append_sheet(workbook, wsArt, "2. Po Artiklima");

  // 3. Sheet: Mjesečni Trend
  const trendRows = trend.map((t) => ({
    Mjesec: t.naziv || "",
    "Broj Prijema": t.count || 0,
    [`Ulaz (${unit})`]: isNV ? t.ulazNv : t.ulaz,
    [`Stanje VP (${unit})`]: isNV ? t.stanjeVpNv : t.stanjeVpKg,
    "VP %": formatPercentEU(((isNV ? t.stanjeVpNvPct : t.stanjeVpPct) || 0) / 100),
    [`Prodaja MP (${unit})`]: isNV ? t.prodatoNv : t.prodatoKg,
    "Prodaja MP %": formatPercentEU(((isNV ? t.prodatoNvPct : t.prodatoPct) || 0) / 100),
    [`Povrat + Otpis MP (${unit})`]: isNV ? t.poNv : t.poKg,
    "P+O MP %": formatPercentEU(((isNV ? t.poNvPct : t.poPct) || 0) / 100),
    [`Procjena Tehnologa (${unit})`]: isNV ? t.procNv : t.procKg,
    "Proc. %": formatPercentEU(((isNV ? t.procNvPct : t.procPct) || 0) / 100),
    [`Zapisnik (${unit})`]: isNV ? t.zapNv : t.zapKg,
    "Zap. %": formatPercentEU(((isNV ? t.zapNvPct : t.zapPct) || 0) / 100),
    [`Devijacija (Zap-Proc) ${unit}`]: isNV ? t.devZapProcNv : t.devZapProcKg,
    [`Kreirani KO (${unit})`]: isNV ? t.koNv : t.koKg,
    "Realizacija KO %": formatPercentEU(((isNV ? t.realizacijaKoNvPct : t.realizacijaKoPct) || 0) / 100),
  }));

  const wsTrend = XLSX.utils.json_to_sheet(trendRows);
  formatWorksheetCells(wsTrend);
  wsTrend["!cols"] = autoFitColumns(trendRows, 12, 40);
  XLSX.utils.book_append_sheet(workbook, wsTrend, "3. Mjesečni Trend");

  // 4. Sheet: Prijemi & Zapisnici (pojedinačni zapisi)
  const recRows = records.map((r) => ({
    "ID Prijema": r.id || "",
    Datum: formatDateForExport(r.datum),
    Smjena: r.smjena || 1,
    Račun: r.racun || "",
    Kalkulacija: r.kalk || "",
    "Status": r.uslovno || "Redovno",
    "Detekcija": r.hasDetekcija ? "DA" : "NE",
    Dobavljač: r.dob || "",
    "Šifra artikla": r.sifra || "",
    "Šifra - Naziv Artikla": r.sifra && r.artikal && !r.artikal.startsWith(r.sifra) ? `${r.sifra} - ${r.artikal}` : (r.artikal || r.sifra || ""),
    "NC (KM)": r.nc ?? 0,
    [`Ulaz (${unit})`]: isNV ? r.ulazNv : r.ulaz,
    [`Stanje VP (${unit})`]: isNV ? r.stanjeVpNv : r.stanjeVpKg,
    [`Prodaja MP (${unit})`]: isNV ? r.prodatoNv : r.prodatoKg,
    [`P+O MP (${unit})`]: isNV ? r.poNv : r.poKg,
    [`Procjena Tehnologa (${unit})`]: isNV ? r.procNv : r.procKg,
    "Proc. %": formatPercentEU((r.procPct || 0) / 100),
    [`Zapisnik (${unit})`]: isNV ? r.zapNv : r.zapKg,
    "Zap. %": formatPercentEU((r.zapPct || 0) / 100),
    [`Devijacija (${unit})`]: isNV ? r.devZapProcNv : r.devZapProcKg,
    [`KO (${unit})`]: isNV ? r.koNv : r.koKg,
    "Karakteristike Neuslovnosti": r.karakteristike || "",
    "Odluka Tradinga": r.odlukaTrading || "",
  }));

  const wsRec = XLSX.utils.json_to_sheet(recRows);
  formatWorksheetCells(wsRec);
  wsRec["!cols"] = autoFitColumns(recRows, 10, 45);
  XLSX.utils.book_append_sheet(workbook, wsRec, "4. Prijemi & Zapisnici");

  const now = new Date().toISOString().split("T")[0];
  const whSlug = summary.warehouse === "all" ? "LDC_Sve" : summary.warehouse === "sarajevo" ? "LDC_Sarajevo" : "LDC_Tuzla";
  saveWorkbookAsFile(workbook, `ViP_Kontrola_Kvaliteta_i_KO_${whSlug}_${nvKol}_${now}`);
}

/**
 * Exports KK_KO view into a formatted Landscape A4 PDF document.
 */
export function exportVipKontrolaKoPdf({ kkKoData = {}, nvKol = "Kol" }) {
  const isNV = nvKol === "NV";
  const unit = isNV ? "KM" : "kg";
  const doc = new jsPDF("l", "mm", "a4"); // 297mm x 210mm
  const now = new Date().toLocaleDateString("bs-BA");
  const summary = kkKoData.summary || {};
  const whTitle = summary.warehouseName || (summary.warehouse === "all" ? "LDC Tuzla + Sarajevo" : summary.warehouse === "sarajevo" ? "LDC Sarajevo (VP 1013)" : "LDC Tuzla (VP 1004)");
  const whSlug = summary.warehouse === "all" ? "LDC_Sve" : summary.warehouse === "sarajevo" ? "LDC_Sarajevo" : "LDC_Tuzla";
  const dobavljaci = kkKoData.dobavljaci || [];
  const artikli = kkKoData.artikli || [];
  const trend = kkKoData.trend || [];

  // Helper for KPI summary banner on top
  const drawHeaderAndKpis = (doc, pageTitle, pageNum, totalPages) => {
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text(cleanPdfText(`ViP Kontrola Kvaliteta i KO (${whTitle}) - ${pageTitle}`), 14, 11);

    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100);
    doc.text(
      cleanPdfText(`Prikaz: ${unit} | Generisano: ${now} | Stranica ${pageNum} od ${totalPages}`),
      14,
      16
    );
    doc.setTextColor(0);

    // KPI Cards Block
    const kpiBoxes = [
      { label: "Total Ulaz", val: `${formatNumberEU(isNV ? summary.totalUlazNv : summary.totalUlaz)} ${unit}` },
      { label: summary.warehouse === "all" ? "Stanje VP (Sve)" : summary.warehouse === "sarajevo" ? "Stanje VP 1013" : "Stanje VP 1004", val: `${formatNumberEU(isNV ? summary.totalStanjeVpNv : summary.totalStanjeVpKg)} ${unit} (${formatPercentEU(((isNV ? summary.totalStanjeVpNvPct : summary.totalStanjeVpPct) || 0) / 100)})` },
      { label: "Prodaja MP", val: `${formatNumberEU(isNV ? summary.totalProdatoNv : summary.totalProdatoKg)} ${unit} (${formatPercentEU(((isNV ? summary.totalProdatoNvPct : summary.totalProdatoPct) || 0) / 100)})` },
      { label: "Povrat + Otpis MP", val: `${formatNumberEU(isNV ? summary.totalPoNv : summary.totalPoKg)} ${unit} (${formatPercentEU(((isNV ? summary.totalPoNvPct : summary.totalPoPct) || 0) / 100)})` },
      { label: "Proc. Tehnologa", val: `${formatNumberEU(isNV ? summary.totalProcNv : summary.totalProcKg)} ${unit} (${formatPercentEU(((isNV ? summary.totalProcNvPct : summary.totalProcPct) || 0) / 100)})` },
      { label: "Zapisnik", val: `${formatNumberEU(isNV ? summary.totalZapNv : summary.totalZapKg)} ${unit} (${formatPercentEU(((isNV ? summary.totalZapNvPct : summary.totalZapPct) || 0) / 100)})` },
      { label: "Kreirani KO", val: `${formatNumberEU(isNV ? summary.totalKoNv : summary.totalKoKg)} ${unit} (Real. ${formatPercentEU(((isNV ? summary.totalRealizacijaKoNvPct : summary.totalRealizacijaKoPct) || 0) / 100)})` },
    ];

    const startX = 14;
    const boxW = 36.5;
    const boxH = 9;
    const yPos = 18;

    kpiBoxes.forEach((b, i) => {
      const bx = startX + i * (boxW + 2);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(bx, yPos, boxW, boxH, 1, 1, "FD");

      doc.setFontSize(6.5);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(71, 85, 105);
      doc.text(cleanPdfText(b.label.toUpperCase()), bx + 2, yPos + 3.2);

      doc.setFontSize(7.5);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(15, 23, 42);
      doc.text(cleanPdfText(b.val), bx + 2, yPos + 7.2);
    });
    doc.setTextColor(0);
  };

  // Page 1: Po Dobavljačima
  drawHeaderAndKpis(doc, "1. Po Dobavljačima", 1, 3);
  const dobHead = [
    [
      cleanPdfText("Dobavljač"),
      cleanPdfText("Prijema"),
      cleanPdfText(`Ulaz (${unit})`),
      cleanPdfText(`Proc. Tehnologa (${unit})`),
      cleanPdfText("Proc %"),
      cleanPdfText(`Zapisnik (${unit})`),
      cleanPdfText("Zap %"),
      cleanPdfText("Devijacija"),
      cleanPdfText(`KO (${unit})`),
      cleanPdfText("KO/Zap%"),
    ],
  ];

  const dobBody = dobavljaci.map((d) => [
    cleanPdfText(d.dob || ""),
    d.count || 0,
    formatNumberEU(isNV ? d.ulazNv : d.ulaz),
    formatNumberEU(isNV ? d.procNv : d.procKg),
    formatPercentEU(((isNV ? d.procNvPct : d.procPct) || 0) / 100),
    formatNumberEU(isNV ? d.zapNv : d.zapKg),
    formatPercentEU(((isNV ? d.zapNvPct : d.zapPct) || 0) / 100),
    formatNumberEU(isNV ? d.devZapProcNv : d.devZapProcKg),
    formatNumberEU(isNV ? d.koNv : d.koKg),
    formatPercentEU(((isNV ? d.realizacijaKoNvPct : d.realizacijaKoPct) || 0) / 100),
  ]);

  if (summary && Object.keys(summary).length > 0) {
    dobBody.push([
      "UKUPNO",
      summary.totalPrijema || 0,
      formatNumberEU(isNV ? summary.totalUlazNv : summary.totalUlaz),
      formatNumberEU(isNV ? summary.totalProcNv : summary.totalProcKg),
      formatPercentEU(((isNV ? summary.totalProcNvPct : summary.totalProcPct) || 0) / 100),
      formatNumberEU(isNV ? summary.totalZapNv : summary.totalZapKg),
      formatPercentEU(((isNV ? summary.totalZapNvPct : summary.totalZapPct) || 0) / 100),
      formatNumberEU(isNV ? summary.totalDevZapProcNv : summary.totalDevZapProcKg),
      formatNumberEU(isNV ? summary.totalKoNv : summary.totalKoKg),
      formatPercentEU(((isNV ? summary.totalRealizacijaKoNvPct : summary.totalRealizacijaKoPct) || 0) / 100),
    ]);
  }

  autoTable(doc, {
    startY: 29,
    head: dobHead,
    body: dobBody,
    theme: "grid",
    styles: {
      fontSize: 7,
      cellPadding: 1.1,
      halign: "right",
      font: "helvetica",
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.15,
    },
    headStyles: {
      fontSize: 7,
      fontStyle: "bold",
      halign: "right",
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
    },
    columnStyles: {
      0: { halign: "left", cellWidth: 50, fontStyle: "bold" },
      1: { halign: "center", cellWidth: 15 },
    },
    margin: { left: 10, right: 10, bottom: 8 },
  });

  // Page 2: Po Artiklima
  doc.addPage("a4", "l");
  drawHeaderAndKpis(doc, "2. Po Artiklima (ViP Proizvodi)", 2, 3);

  const artHead = [
    [
      cleanPdfText("Šifra"),
      cleanPdfText("Šifra - Naziv Artikla"),
      cleanPdfText("NC"),
      cleanPdfText("Prijema"),
      cleanPdfText(`Ulaz (${unit})`),
      cleanPdfText("Stanje VP"),
      cleanPdfText("VP %"),
      cleanPdfText(`Prodaja MP (${unit})`),
      cleanPdfText("Prodaja%"),
      cleanPdfText("Povrat+Otpis MP"),
      cleanPdfText("P+O %"),
      cleanPdfText(`Proc. Tehnologa (${unit})`),
      cleanPdfText("Proc %"),
      cleanPdfText(`Zapisnik (${unit})`),
      cleanPdfText("Zap %"),
      cleanPdfText("Devijacija"),
      cleanPdfText(`KO (${unit})`),
      cleanPdfText("Real. %"),
    ],
  ];

  const artBody = artikli.map((a) => [
    cleanPdfText(a.sifra || ""),
    cleanPdfText(a.sifra && a.artikal && !a.artikal.startsWith(a.sifra) ? `${a.sifra} - ${a.artikal}` : (a.artikal || a.sifra || "")),
    formatNumberEU(a.nc || 0, 2),
    a.count || 0,
    formatNumberEU(isNV ? a.ulazNv : a.ulaz),
    formatNumberEU(isNV ? a.stanjeVpNv : a.stanjeVpKg),
    formatPercentEU(((isNV ? a.stanjeVpNvPct : a.stanjeVpPct) || 0) / 100),
    formatNumberEU(isNV ? a.prodatoNv : a.prodatoKg),
    formatPercentEU(((isNV ? a.prodatoNvPct : a.prodatoPct) || 0) / 100),
    formatNumberEU(isNV ? a.poNv : a.poKg),
    formatPercentEU(((isNV ? a.poNvPct : a.poPct) || 0) / 100),
    formatNumberEU(isNV ? a.procNv : a.procKg),
    formatPercentEU(((isNV ? a.procNvPct : a.procPct) || 0) / 100),
    formatNumberEU(isNV ? a.zapNv : a.zapKg),
    formatPercentEU(((isNV ? a.zapNvPct : a.zapPct) || 0) / 100),
    formatNumberEU(isNV ? a.devZapProcNv : a.devZapProcKg),
    formatNumberEU(isNV ? a.koNv : a.koKg),
    formatPercentEU(((isNV ? a.realizacijaKoNvPct : a.realizacijaKoPct) || 0) / 100),
  ]);

  autoTable(doc, {
    startY: 29,
    head: artHead,
    body: artBody,
    theme: "grid",
    styles: {
      fontSize: 6.8,
      cellPadding: 1,
      halign: "right",
      font: "helvetica",
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.15,
    },
    headStyles: {
      fontSize: 6.8,
      fontStyle: "bold",
      halign: "right",
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
    },
    columnStyles: {
      0: { halign: "left", cellWidth: 16, fontStyle: "bold" },
      1: { halign: "left", cellWidth: 46, fontStyle: "bold" },
      3: { halign: "center", cellWidth: 14 },
    },
    margin: { left: 10, right: 10, bottom: 8 },
  });

  // Page 3: Mjesečni Trend
  doc.addPage("a4", "l");
  drawHeaderAndKpis(doc, "3. Mjesečni Trend 2026", 3, 3);

  const trendHead = [
    [
      cleanPdfText("Mjesec"),
      cleanPdfText("Prijema"),
      cleanPdfText(`Ulaz (${unit})`),
      cleanPdfText("Stanje VP"),
      cleanPdfText("VP %"),
      cleanPdfText(`Prodaja MP (${unit})`),
      cleanPdfText("Prodaja%"),
      cleanPdfText("Povrat+Otpis MP"),
      cleanPdfText("P+O %"),
      cleanPdfText(`Proc. Tehnologa (${unit})`),
      cleanPdfText("Proc %"),
      cleanPdfText(`Zapisnik (${unit})`),
      cleanPdfText("Zap %"),
      cleanPdfText("Devijacija"),
      cleanPdfText(`KO (${unit})`),
      cleanPdfText("Realizacija%"),
    ],
  ];

  const trendBody = trend.map((t) => [
    cleanPdfText(t.naziv || ""),
    t.count || 0,
    formatNumberEU(isNV ? t.ulazNv : t.ulaz),
    formatNumberEU(isNV ? t.stanjeVpNv : t.stanjeVpKg),
    formatPercentEU(((isNV ? t.stanjeVpNvPct : t.stanjeVpPct) || 0) / 100),
    formatNumberEU(isNV ? t.prodatoNv : t.prodatoKg),
    formatPercentEU(((isNV ? t.prodatoNvPct : t.prodatoPct) || 0) / 100),
    formatNumberEU(isNV ? t.poNv : t.poKg),
    formatPercentEU(((isNV ? t.poNvPct : t.poPct) || 0) / 100),
    formatNumberEU(isNV ? t.procNv : t.procKg),
    formatPercentEU(((isNV ? t.procNvPct : t.procPct) || 0) / 100),
    formatNumberEU(isNV ? t.zapNv : t.zapKg),
    formatPercentEU(((isNV ? t.zapNvPct : t.zapPct) || 0) / 100),
    formatNumberEU(isNV ? t.devZapProcNv : t.devZapProcKg),
    formatNumberEU(isNV ? t.koNv : t.koKg),
    formatPercentEU(((isNV ? t.realizacijaKoNvPct : t.realizacijaKoPct) || 0) / 100),
  ]);

  autoTable(doc, {
    startY: 29,
    head: trendHead,
    body: trendBody,
    theme: "grid",
    styles: {
      fontSize: 7.2,
      cellPadding: 1.4,
      halign: "right",
      font: "helvetica",
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.15,
    },
    headStyles: {
      fontSize: 7.2,
      fontStyle: "bold",
      halign: "right",
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
    },
    columnStyles: {
      0: { halign: "left", cellWidth: 35, fontStyle: "bold" },
      1: { halign: "center", cellWidth: 15 },
    },
    margin: { left: 10, right: 10, bottom: 8 },
  });

  const fileDate = new Date().toISOString().split("T")[0];
  doc.save(`ViP_Kontrola_Kvaliteta_i_KO_${whSlug}_${nvKol}_${fileDate}.pdf`);
}

/**
 * Exports Kontrola vs Zapisnik (skraćeni pregled) with formatted Excel tables
 * matching reference file: Kontrola_vs_Zapisnik_LDC_Sarajevo_&_LDC_Tuzla_YYYY-MM-DD.xlsx
 */
export async function exportVipKontrolaShortExcel({
  kkKoData = {},
  nvKol = "Kol",
  records = null,
  warehouse = null,
}) {
  const summary = kkKoData.summary || {};
  const wh = (warehouse || summary.warehouse || kkKoData.warehouse || "all").toLowerCase();
  const isAll = wh === "all" || wh === "sve";
  const isSarajevo = wh === "sarajevo";
  const isTuzla = wh === "tuzla";

  let allRecords = records || kkKoData.records || [];

  // Fallback: If records are not provided or empty (e.g. only summary loaded), attempt to fetch from API
  if ((!allRecords || allRecords.length === 0) && typeof window !== "undefined") {
    try {
      const resp = await fetch("/api/matrix/vip/kontrola-ko", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ warehouse: wh || "all", pageSize: 10000 })
      });
      if (resp.ok) {
        const json = await resp.json();
        allRecords = json.records || [];
      }
    } catch (e) {
      console.warn("Nije moguće dohvatiti zapise sa API-ja za excel export:", e);
    }
  }

  // Filter records with deviation > 10 KM (exact reference match)
  const devRecords = allRecords.filter((r) => Math.abs(r.devZapProcNv || 0) > 10);

  // Separate Sarajevo and Tuzla records
  const isSarajevoRecord = (r) =>
    (r.warehouse && String(r.warehouse).toLowerCase().includes("sarajevo")) ||
    (r.id && String(r.id).startsWith("SA-"));

  const sarajevoRecords = devRecords
    .filter(isSarajevoRecord)
    .sort((a, b) => String(b.datum || "").localeCompare(String(a.datum || "")) || String(b.id || "").localeCompare(String(a.id || "")));

  const tuzlaRecords = devRecords
    .filter((r) => !isSarajevoRecord(r))
    .sort((a, b) => String(b.datum || "").localeCompare(String(a.datum || "")) || String(b.id || "").localeCompare(String(a.id || "")));

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Apex Retail d.o.o. - Logistika";
  workbook.lastModifiedBy = "Apex Retail d.o.o. - Logistika";
  workbook.created = new Date();
  workbook.modified = new Date();

  // Helper to parse dates reliably
  const parseDateCell = (d) => {
    if (!d) return null;
    if (d instanceof Date) return d;
    const s = String(d).split("T")[0];
    const parts = s.split("-");
    if (parts.length === 3) {
      return new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])));
    }
    return new Date(d);
  };

  // Helper to format a single record row
  const mapRecordToRow = (r, includeLdc = false) => {
    const ldc = isSarajevoRecord(r) ? "LDC-Sarajevo" : "LDC-Tuzla";
    const id = r.id || "";
    const datum = parseDateCell(r.datum);
    const dob = r.dob || "";
    const sifra = r.sifra || "";
    const sifraNaziv = sifra && r.artikal && !r.artikal.startsWith(sifra)
      ? `${sifra} - ${r.artikal}`
      : (r.artikal || sifra || "");
    const nbc = typeof r.nc === "number" ? r.nc : Number(r.nc) || 0;
    const kol = typeof r.ulaz === "number" ? r.ulaz : Number(r.ulaz) || 0;
    const procPct = (Number(r.procPct) || 0) / 100;
    const procKg = typeof r.procKg === "number" ? r.procKg : Number(r.procKg) || 0;
    const procNv = typeof r.procNv === "number" ? r.procNv : Number(r.procNv) || 0;
    const zapPct = (Number(r.zapPct) || 0) / 100;
    const zapKg = typeof r.zapKg === "number" ? r.zapKg : Number(r.zapKg) || 0;
    const zapNv = typeof r.zapNv === "number" ? r.zapNv : Number(r.zapNv) || 0;
    const devKg = typeof r.devZapProcKg === "number" ? r.devZapProcKg : Number(r.devZapProcKg) || 0;
    const devNv = typeof r.devZapProcNv === "number" ? r.devZapProcNv : Number(r.devZapProcNv) || 0;

    if (includeLdc) {
      return [ldc, id, datum, dob, sifra, sifraNaziv, nbc, kol, procPct, procKg, procNv, zapPct, zapKg, zapNv, devKg, devNv];
    }
    return [id, datum, dob, sifra, sifraNaziv, nbc, kol, procPct, procKg, procNv, zapPct, zapKg, zapNv, devKg, devNv];
  };

  // Helper to style a worksheet table
  const applySheetFormatting = (ws, numFmts, widths) => {
    ws.getRow(1).height = 45;
    for (let c = 1; c <= widths.length; c++) {
      if (widths[c - 1]) {
        ws.getColumn(c).width = widths[c - 1];
      }
      ws.getRow(1).getCell(c).alignment = {
        vertical: "top",
        horizontal: "center",
        wrapText: true,
      };
      const fmt = numFmts[c - 1];
      if (fmt) {
        for (let r = 2; r <= ws.rowCount; r++) {
          ws.getRow(r).getCell(c).numFmt = fmt;
        }
      }
    }
  };

  const TOTAL_WIDTHS = [12.88, 12.88, 10.0, 47.38, 7.5, 38.38, 9.63, 8.0, 11.63, 12.0, 12.75, 7.63, 10.13, 9.88, 8.88, 11.0];
  const TOTAL_NUM_FMTS = [
    null, null, "yyyy-mm-dd", null, null, null,
    '#,##0.0000 "KM"', '#,##0', "0.0%", '_-* #,##0.00_-;\\-* #,##0.00_-;_-* "-"??_-;_-@_-',
    '#,##0 "KM"', "0.00%", '_-* #,##0.00_-;\\-* #,##0.00_-;_-* "-"??_-;_-@_-',
    '#,##0 "KM"', '#,##0_ ;\\-#,##0\\ ', '#,##0 "KM"',
  ];
  const TOTAL_TABLE_COLUMNS = [
    { name: "LDC", totalsRowLabel: "Total", filterButton: true },
    { name: "ID Prijema", filterButton: true },
    { name: "Datum", filterButton: true },
    { name: "Dobavljač", filterButton: true },
    { name: "Artikal", filterButton: true },
    { name: "Šifra - Naziv Artikla", totalsRowFunction: "count", filterButton: true },
    { name: "NbC (KM)", totalsRowFunction: "average", filterButton: true },
    { name: "Količina (kg)", totalsRowFunction: "sum", filterButton: true },
    { name: "Procjena tehnologa %", totalsRowFunction: "average", filterButton: true },
    { name: "Procjena tehnologa (kg)", totalsRowFunction: "sum", filterButton: true },
    { name: "Procjena tehnologa NV (KM)", totalsRowFunction: "sum", filterButton: true },
    { name: "Zapisnik %", totalsRowFunction: "average", filterButton: true },
    { name: "Zapisnik (kg)", totalsRowFunction: "sum", filterButton: true },
    { name: "Zapisnik NV (KM)", totalsRowFunction: "sum", filterButton: true },
    { name: "Devijacija (kg)", totalsRowFunction: "sum", filterButton: true },
    { name: "Neto Devijacija (KM)", totalsRowFunction: "sum", filterButton: true },
  ];

  const SINGLE_TABLE_COLUMNS = [
    { name: "ID Prijema", totalsRowLabel: "Total", filterButton: true },
    { name: "Datum", filterButton: true },
    { name: "Dobavljač", filterButton: true },
    { name: "Artikal", filterButton: true },
    { name: "Šifra - Naziv Artikla", totalsRowFunction: "count", filterButton: true },
    { name: "NbC (KM)", totalsRowFunction: "average", filterButton: true },
    { name: "Količina (kg)", totalsRowFunction: "sum", filterButton: true },
    { name: "Procjena tehnologa %", totalsRowFunction: "average", filterButton: true },
    { name: "Procjena tehnologa (kg)", totalsRowFunction: "sum", filterButton: true },
    { name: "Procjena tehnologa NV (KM)", totalsRowFunction: "sum", filterButton: true },
    { name: "Zapisnik %", totalsRowFunction: "average", filterButton: true },
    { name: "Zapisnik (kg)", totalsRowFunction: "sum", filterButton: true },
    { name: "Zapisnik NV (KM)", totalsRowFunction: "sum", filterButton: true },
    { name: "Devijacija (kg)", totalsRowFunction: "sum", filterButton: true },
    { name: "Neto Devijacija (KM)", totalsRowFunction: "sum", filterButton: true },
  ];
  const SINGLE_NUM_FMTS = [
    null, "yyyy-mm-dd", null, null, null,
    '#,##0.0000 "KM"', '#,##0', "0.0%", '_-* #,##0.00_-;\\-* #,##0.00_-;_-* "-"??_-;_-@_-',
    '#,##0 "KM"', "0.00%", '_-* #,##0.00_-;\\-* #,##0.00_-;_-* "-"??_-;_-@_-',
    '#,##0 "KM"', '#,##0_ ;\\-#,##0\\ ', '#,##0 "KM"',
  ];

  const SARAJEVO_WIDTHS = [12.88, 10.0, 34.63, 10.0, 31.75, 12.38, 14.38, 14.5, 16.13, 11.63, 13.0, 11.63, 11.5, 12.38, 12.38];
  const TUZLA_WIDTHS = [12.88, 10.0, 48.75, 6.75, 38.38, 9.63, 8.0, 11.63, 12.0, 12.75, 7.63, 10.13, 9.88, 8.88, 11.0];

  // 1. TOTAL sheet (when warehouse === 'all')
  if (isAll) {
    const wsTotal = workbook.addWorksheet("TOTAL");
    const totalRows = [
      ...sarajevoRecords.map((r) => mapRecordToRow(r, true)),
      ...tuzlaRecords.map((r) => mapRecordToRow(r, true)),
    ];

    wsTotal.addTable({
      name: "Table1243",
      ref: "A1",
      headerRow: true,
      totalsRow: true,
      style: {
        theme: "TableStyleLight1",
        showRowStripes: true,
      },
      columns: TOTAL_TABLE_COLUMNS,
      rows: totalRows,
    });

    applySheetFormatting(wsTotal, TOTAL_NUM_FMTS, TOTAL_WIDTHS);
  }

  // 2. LDC Sarajevo sheet (when warehouse is 'all' or 'sarajevo')
  if (isAll || isSarajevo) {
    const wsSarajevo = workbook.addWorksheet("LDC Sarajevo");
    const sarajevoRows = sarajevoRecords.map((r) => mapRecordToRow(r, false));

    wsSarajevo.addTable({
      name: "Table124",
      ref: "A1",
      headerRow: true,
      totalsRow: true,
      style: {
        theme: "TableStyleLight1",
        showRowStripes: true,
      },
      columns: SINGLE_TABLE_COLUMNS,
      rows: sarajevoRows,
    });

    applySheetFormatting(wsSarajevo, SINGLE_NUM_FMTS, SARAJEVO_WIDTHS);
  }

  // 3. LDC Tuzla sheet (when warehouse is 'all' or 'tuzla')
  if (isAll || isTuzla) {
    const wsTuzla = workbook.addWorksheet("LDC Tuzla");
    const tuzlaRows = tuzlaRecords.map((r) => mapRecordToRow(r, false));

    wsTuzla.addTable({
      name: "Table12",
      ref: "A1",
      headerRow: true,
      totalsRow: true,
      style: {
        theme: "TableStyleLight1",
        showRowStripes: true,
      },
      columns: SINGLE_TABLE_COLUMNS,
      rows: tuzlaRows,
    });

    applySheetFormatting(wsTuzla, SINGLE_NUM_FMTS, TUZLA_WIDTHS);
  }

  const fileDate = new Date().toISOString().split("T")[0];
  let fileName = `Kontrola_vs_Zapisnik_LDC_Sarajevo_&_LDC_Tuzla_${fileDate}.xlsx`;
  if (isSarajevo) {
    fileName = `Kontrola_vs_Zapisnik_LDC_Sarajevo_${fileDate}.xlsx`;
  } else if (isTuzla) {
    fileName = `Kontrola_vs_Zapisnik_LDC_Tuzla_${fileDate}.xlsx`;
  }

  const buffer = await workbook.xlsx.writeBuffer();
  if (typeof window !== "undefined") {
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, fileName);
  }

  return { workbook, buffer, fileName };
}

/**
 * Exports Kontrola vs Zapisnik (skraćeni pregled) with only deviation records to PDF.
 */
export function exportVipKontrolaShortPdf({ kkKoData = {}, nvKol = "Kol", records = null }) {
  const allRecords = records || kkKoData.records || [];
  const devRecords = allRecords.filter((r) => Math.abs(r.devZapProcNv || 0) > 10);
  const summary = kkKoData.summary || {};
  const whTitle = summary.warehouseName || (summary.warehouse === "all" ? "LDC Tuzla + Sarajevo" : summary.warehouse === "sarajevo" ? "LDC Sarajevo (VP 1013)" : "LDC Tuzla (VP 1004)");
  const whSlug = summary.warehouse === "all" ? "LDC_Sve" : summary.warehouse === "sarajevo" ? "LDC_Sarajevo" : "LDC_Tuzla";

  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const fileDate = new Date().toISOString().split("T")[0];

  // Header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text(`KONTROLA KVALITETA VS ZAPISNIK (${cleanPdfText(whTitle).toUpperCase()}) - SKRAĆENI PREGLED DEVIJACIJA`, 10, 12);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`Prijemi sa materijalnim odstupanjem (|Neto Devijacija| > 10 KM) (2026) | Generisano: ${fileDate} | Ukupno: ${devRecords.length} prijema`, 10, 18);

  const head = [
    [
      cleanPdfText("ID Prijema"),
      cleanPdfText("Datum"),
      cleanPdfText("Dobavljač"),
      cleanPdfText("Šifra"),
      cleanPdfText("Šifra - Naziv"),
      cleanPdfText("NbC"),
      cleanPdfText("Količina (kg)"),
      cleanPdfText("Proc. tehnologa %"),
      cleanPdfText("Proc. tehnologa (kg)"),
      cleanPdfText("Proc. tehnologa NV"),
      cleanPdfText("Zap. %"),
      cleanPdfText("Zap. (kg)"),
      cleanPdfText("Zap. NV"),
      cleanPdfText("Dev. (kg)"),
      cleanPdfText("Neto Dev. (KM)"),
    ],
  ];

  const body = devRecords.map((r) => [
    cleanPdfText(r.id || ""),
    cleanPdfText(formatDateForExport(r.datum)),
    cleanPdfText(r.dob || ""),
    cleanPdfText(r.sifra || ""),
    cleanPdfText(r.sifra && r.artikal && !r.artikal.startsWith(r.sifra) ? `${r.sifra} - ${r.artikal}` : (r.artikal || r.sifra || "")),
    formatNumberEU(r.nc ?? 0, 2),
    formatNumberEU(r.ulaz ?? 0, 0),
    formatPercentEU((r.procPct || 0) / 100),
    formatNumberEU(r.procKg ?? 0, 0),
    formatNumberEU(r.procNv ?? 0, 2),
    formatPercentEU((r.zapPct || 0) / 100),
    formatNumberEU(r.zapKg ?? 0, 0),
    formatNumberEU(r.zapNv ?? 0, 2),
    formatNumberEU(r.devZapProcKg ?? 0, 0),
    formatNumberEU(r.devZapProcNv ?? 0, 2),
  ]);

  autoTable(doc, {
    startY: 23,
    head: head,
    body: body,
    theme: "grid",
    styles: {
      fontSize: 6.8,
      cellPadding: 1.2,
      halign: "right",
      font: "helvetica",
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.15,
    },
    headStyles: {
      fontSize: 6.8,
      fontStyle: "bold",
      halign: "right",
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
    },
    columnStyles: {
      0: { halign: "center", cellWidth: 16 },
      1: { halign: "center", cellWidth: 15 },
      2: { halign: "left", cellWidth: 38 },
      3: { halign: "center", cellWidth: 14 },
      4: { halign: "left", cellWidth: 42 },
      5: { halign: "right", cellWidth: 13 },
      6: { halign: "right", cellWidth: 16 },
      7: { halign: "right", cellWidth: 13 },
      8: { halign: "right", cellWidth: 15 },
      9: { halign: "right", cellWidth: 16 },
      10: { halign: "right", cellWidth: 13 },
      11: { halign: "right", cellWidth: 15 },
      12: { halign: "right", cellWidth: 16 },
      13: { halign: "right", cellWidth: 15 },
      14: { halign: "right", cellWidth: 18 },
    },
    margin: { left: 8, right: 8, bottom: 8 },
  });

  doc.save(`Kontrola_vs_Zapisnik_Skraceno_${whSlug}_${fileDate}.pdf`);
}
