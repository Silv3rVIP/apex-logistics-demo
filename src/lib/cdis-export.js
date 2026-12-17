import { toast } from "sonner";
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatNumberEU, formatPercentEU } from "@/lib/utils";
import { saveWorkbookAsFile, autoFitColumns, cleanPdfText, formatWorksheetCells } from "@/lib/export-core";

export { cleanPdfText };

/**
 * Export CD'is matrix data (both suppliers and articles) into a multi-sheet Excel file (.xlsx)
 * Dobavljač is in Column 1 (Parent), Artikal is in Column 2 (Child) with native collapsible grouping rows.
 * 
 * @param {Object} options
 * @param {Array} options.suppliers - Filtered supplier rows
 * @param {Array} options.articles - Filtered article rows
 * @param {Object} options.total - Dynamic total summary row
 * @param {string} options.fileName - Base file name
 */
function isColHidden(hiddenColumnKeys, key) {
  if (!hiddenColumnKeys) return false;
  if (hiddenColumnKeys instanceof Set) return hiddenColumnKeys.has(key);
  if (Array.isArray(hiddenColumnKeys)) return hiddenColumnKeys.includes(key);
  return false;
}

export function exportCdisToExcel({
  suppliers = [],
  articles = [],
  total = null,
  hiddenColumnKeys = null,
  fileName = "CD_IS_Analiza",
}) {
  if ((!suppliers || !suppliers.length) && (!articles || !articles.length)) {
    toast.warning("Nema podataka za izvoz u Excel.");
    return;
  }

  const showCdMpi = !isColHidden(hiddenColumnKeys, "MpI_CD");
  const showAmbMpi = !isColHidden(hiddenColumnKeys, "MpI_Amb");
  const showTotalMpi = !isColHidden(hiddenColumnKeys, "Total_MpI");

  const workbook = XLSX.utils.book_new();

  // =========================================================================
  // 1. Sheet 1: Dobavljači i Artikli (Hijerarhijski prikaz sa 2 odvojene kolone)
  // =========================================================================
  if (suppliers && suppliers.length > 0) {
    const suppExportData = [];
    const rowLevels = [{ level: 0, hpt: 24 }]; // Row 0 is the header
    const grandTotalNv = total ? Number(total.Total_NV || (Number(total.NV_CD || 0) + Number(total.NV_Amb || 0))) : 0;

    suppliers.forEach((s) => {
      const suppName = s.label || s.Dobavljac || s.id || "";
      const cdNv = Number(s.NV_CD || 0);
      const ambNv = Number(s.NV_Amb || 0);
      const totalNv = cdNv + ambNv;
      const cdMpi = Number(s.MpI_CD || 0);
      const ambMpi = Number(s.MpI_Amb || 0);
      const totalMpi = Number(s.Total_MpI ?? (cdMpi + ambMpi)) || 0;
      const cdPct = totalNv > 0 ? (cdNv / totalNv) * 100 : 0;
      const ambPct = totalNv > 0 ? (ambNv / totalNv) * 100 : 0;
      const totalPct = grandTotalNv > 0 ? (totalNv / grandTotalNv) * 100 : (s.Total_Pct ? s.Total_Pct * 100 : 0);

      // Parent Supplier Row (Level 0: Dobavljač u Koloni 1, Artikal = [Zbirno])
      const parentRow = {
        "Dobavljač": suppName,
        "Artikal": `[Zbirno - ${s.Total_Art || 0} art.]`,
        "CD Art": s.CD_Art || 0,
        "CD NV (KM)": cdNv,
        ...(showCdMpi ? { "CD MpI (KM)": cdMpi } : {}),
        "CD %": Number(cdPct.toFixed(2)),
        "Amb Art": s.Amb_Art || 0,
        "Amb NV (KM)": ambNv,
        ...(showAmbMpi ? { "Amb MpI (KM)": ambMpi } : {}),
        "Amb %": Number(ambPct.toFixed(2)),
        "Total Art": s.Total_Art || 0,
        "Total NV (KM)": totalNv,
        ...(showTotalMpi ? { "Total MpI (KM)": totalMpi } : {}),
        "Total %": Number(totalPct.toFixed(2)),
      };
      suppExportData.push(parentRow);
      rowLevels.push({ level: 0, hidden: false });

      // Child Articles (Level 1: Dobavljač u Koloni 1, Artikal u Koloni 2)
      // Collapsible u Excelu pod roditeljem
      if (s.children && s.children.length > 0) {
        s.children.forEach((c) => {
          const artName = c.label || c.Artikal || c.id || "";
          const cCdNv = Number(c.NV_CD || 0);
          const cAmbNv = Number(c.NV_Amb || 0);
          const cTotalNv = cCdNv + cAmbNv;
          const cCdMpi = Number(c.MpI_CD || 0);
          const cAmbMpi = Number(c.MpI_Amb || 0);
          const cTotalMpi = Number(c.Total_MpI ?? (cCdMpi + cAmbMpi)) || 0;
          const cCdPct = cdNv > 0 ? (cCdNv / cdNv) * 100 : 0;
          const cAmbPct = ambNv > 0 ? (cAmbNv / ambNv) * 100 : 0;
          const cTotalPct = totalNv > 0 ? (cTotalNv / totalNv) * 100 : 0;

          suppExportData.push({
            "Dobavljač": suppName,
            "Artikal": artName,
            "CD Art": c.CD_Art || (cCdNv > 0 ? 1 : 0),
            "CD NV (KM)": cCdNv,
            ...(showCdMpi ? { "CD MpI (KM)": cCdMpi } : {}),
            "CD %": Number(cCdPct.toFixed(2)),
            "Amb Art": c.Amb_Art || (cAmbNv > 0 ? 1 : 0),
            "Amb NV (KM)": cAmbNv,
            ...(showAmbMpi ? { "Amb MpI (KM)": cAmbMpi } : {}),
            "Amb %": Number(cAmbPct.toFixed(2)),
            "Total Art": c.Total_Art || 1,
            "Total NV (KM)": cTotalNv,
            ...(showTotalMpi ? { "Total MpI (KM)": cTotalMpi } : {}),
            "Total %": Number(cTotalPct.toFixed(2)),
          });
          rowLevels.push({ level: 1, hidden: false });
        });
      }
    });

    // UKUPNO Summary Row
    if (total) {
      const totCdNv = Number(total.NV_CD || 0);
      const totAmbNv = Number(total.NV_Amb || 0);
      const totTotalNv = totCdNv + totAmbNv;
      const totCdMpi = Number(total.MpI_CD || 0);
      const totAmbMpi = Number(total.MpI_Amb || 0);
      const totTotalMpi = Number(total.Total_MpI ?? (totCdMpi + totAmbMpi)) || 0;
      const totCdPct = totTotalNv > 0 ? (totCdNv / totTotalNv) * 100 : 0;
      const totAmbPct = totTotalNv > 0 ? (totAmbNv / totTotalNv) * 100 : 0;

      suppExportData.push({
        "Dobavljač": "UKUPNO (FILTRIRANO)",
        "Artikal": "-",
        "CD Art": total.CD_Art || 0,
        "CD NV (KM)": totCdNv,
        ...(showCdMpi ? { "CD MpI (KM)": totCdMpi } : {}),
        "CD %": Number(totCdPct.toFixed(2)),
        "Amb Art": total.Amb_Art || 0,
        "Amb NV (KM)": totAmbNv,
        ...(showAmbMpi ? { "Amb MpI (KM)": totAmbMpi } : {}),
        "Amb %": Number(totAmbPct.toFixed(2)),
        "Total Art": total.Total_Art || 0,
        "Total NV (KM)": totTotalNv,
        ...(showTotalMpi ? { "Total MpI (KM)": totTotalMpi } : {}),
        "Total %": 100.0,
      });
      rowLevels.push({ level: 0, hidden: false });
    }

    const suppWorksheet = XLSX.utils.json_to_sheet(suppExportData);
    formatWorksheetCells(suppWorksheet);
    suppWorksheet["!rows"] = rowLevels;
    suppWorksheet["!outline"] = { above: true, summaryBelow: false };
    const cols = autoFitColumns(suppExportData, 12, 65);
    if (cols.length > 0) cols[0].wch = Math.max(cols[0].wch, 38); // Dobavljač
    if (cols.length > 1) cols[1].wch = Math.max(cols[1].wch, 42); // Artikal
    suppWorksheet["!cols"] = cols;
    XLSX.utils.book_append_sheet(workbook, suppWorksheet, "1. Dobavljaci x Artikli");
  }

  // =========================================================================
  // 2. Sheet 2: Artikli (SKU Analiza sa odvojenim Dobavljačem i Artikalom)
  // =========================================================================
  if (articles && articles.length > 0) {
    const grandTotalNv = total ? Number(total.Total_NV || (Number(total.NV_CD || 0) + Number(total.NV_Amb || 0))) : 0;

    const artExportData = articles.map((a) => {
      const aCdNv = Number(a.NV_CD || 0);
      const aAmbNv = Number(a.NV_Amb || 0);
      const aTotalNv = aCdNv + aAmbNv;
      const aCdMpi = Number(a.MpI_CD || 0);
      const aAmbMpi = Number(a.MpI_Amb || 0);
      const aTotalMpi = Number(a.Total_MpI ?? (aCdMpi + aAmbMpi)) || 0;
      const aCdPct = aTotalNv > 0 ? (aCdNv / aTotalNv) * 100 : 0;
      const aAmbPct = aTotalNv > 0 ? (aAmbNv / aTotalNv) * 100 : 0;
      const aTotalPct = grandTotalNv > 0 ? (aTotalNv / grandTotalNv) * 100 : (a.Total_Pct ? a.Total_Pct * 100 : 0);

      return {
        "Dobavljač": a.Dobavljac || "",
        "Šifra - Naziv Artikla": a.label || a.Artikal,
        "CD NV (KM)": aCdNv,
        ...(showCdMpi ? { "CD MpI (KM)": aCdMpi } : {}),
        "CD %": Number(aCdPct.toFixed(2)),
        "Amb NV (KM)": aAmbNv,
        ...(showAmbMpi ? { "Amb MpI (KM)": aAmbMpi } : {}),
        "Amb %": Number(aAmbPct.toFixed(2)),
        "Total NV (KM)": aTotalNv,
        ...(showTotalMpi ? { "Total MpI (KM)": aTotalMpi } : {}),
        "Total %": Number(aTotalPct.toFixed(2)),
      };
    });

    if (total) {
      const totCdNv = Number(total.NV_CD || 0);
      const totAmbNv = Number(total.NV_Amb || 0);
      const totTotalNv = totCdNv + totAmbNv;
      const totCdMpi = Number(total.MpI_CD || 0);
      const totAmbMpi = Number(total.MpI_Amb || 0);
      const totTotalMpi = Number(total.Total_MpI ?? (totCdMpi + totAmbMpi)) || 0;
      const totCdPct = totTotalNv > 0 ? (totCdNv / totTotalNv) * 100 : 0;
      const totAmbPct = totTotalNv > 0 ? (totAmbNv / totTotalNv) * 100 : 0;

      artExportData.push({
        "Dobavljač": "UKUPNO (FILTRIRANO)",
        "Šifra - Naziv Artikla": "-",
        "CD NV (KM)": totCdNv,
        ...(showCdMpi ? { "CD MpI (KM)": totCdMpi } : {}),
        "CD %": Number(totCdPct.toFixed(2)),
        "Amb NV (KM)": totAmbNv,
        ...(showAmbMpi ? { "Amb MpI (KM)": totAmbMpi } : {}),
        "Amb %": Number(totAmbPct.toFixed(2)),
        "Total NV (KM)": totTotalNv,
        ...(showTotalMpi ? { "Total MpI (KM)": totTotalMpi } : {}),
        "Total %": 100.0,
      });
    }

    const artWorksheet = XLSX.utils.json_to_sheet(artExportData);
    formatWorksheetCells(artWorksheet);
    const artCols = autoFitColumns(artExportData, 12, 65);
    if (artCols.length > 0) artCols[0].wch = Math.max(artCols[0].wch, 38);
    if (artCols.length > 1) artCols[1].wch = Math.max(artCols[1].wch, 42);
    artWorksheet["!cols"] = artCols;
    XLSX.utils.book_append_sheet(workbook, artWorksheet, "2. Artikli (SKU)");
  }

  saveWorkbookAsFile(workbook, fileName || "CD_IS_Analiza");
}

/**
 * Export CD'is matrix data into a high-quality, formatted Landscape PDF document (.pdf)
 */
export function exportCdisLandscapePdf({
  suppliers = [],
  articles = [],
  total = null,
  activePreset = "2026",
  dateFrom = "",
  dateTo = "",
  selectedSuppliers = [],
  hiddenColumnKeys = null,
  fileName = "CD_IS_Analiza_Distribucije",
}) {
  if ((!suppliers || !suppliers.length) && (!articles || !articles.length)) {
    toast.warning("Nema podataka za izvoz u PDF.");
    return;
  }

  const showCdMpi = !isColHidden(hiddenColumnKeys, "MpI_CD");
  const showAmbMpi = !isColHidden(hiddenColumnKeys, "MpI_Amb");
  const showTotalMpi = !isColHidden(hiddenColumnKeys, "Total_MpI");
  const anyMpi = showCdMpi || showAmbMpi || showTotalMpi;

  const doc = new jsPDF("l", "mm", "a4"); // Landscape A4: 297mm x 210mm
  const now = new Date().toLocaleDateString("bs-BA");
  const periodLabel = dateFrom && dateTo ? `Period: ${dateFrom} do ${dateTo}` : `Period: ${activePreset}`;
  const filterLabel =
    selectedSuppliers && selectedSuppliers.length > 0
      ? `Filter: ${selectedSuppliers.length} odabrana dobavljača`
      : "Filter: Svi dobavljači";

  // PAGE 1: 1. Dobavljači → Artikli
  if (suppliers && suppliers.length > 0) {
    doc.setFillColor(15, 23, 42);
    doc.rect(10, 10, 277, 14, "F");

    doc.setFontSize(10.5);
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.text("CD'IS ANALIZA DISTRIBUCIJE — CENTRALNA (CD) VS AMBULANTNA (AMB)", 14, 18.5);

    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(203, 213, 225);
    doc.text(
      `1. Dobavljaci -> Artikli | ${cleanPdfText(periodLabel)} | ${cleanPdfText(filterLabel)} | Datum: ${now}`,
      282,
      18.5,
      { align: "right" }
    );

    const head1 = [
      [
        {
          content: "Šifra - Naziv Dobavljača / Artikla",
          rowSpan: 2,
          styles: { halign: "left", valign: "middle", fontStyle: "bold", fillColor: [241, 245, 249], textColor: [15, 23, 42] },
        },
        {
          content: "Centralna Distribucija (CD)",
          colSpan: 3 + (showCdMpi ? 1 : 0),
          styles: { halign: "center", fontStyle: "bold", fillColor: [209, 250, 229], textColor: [6, 78, 59] },
        },
        {
          content: "Ambulantna Distribucija (Amb)",
          colSpan: 3 + (showAmbMpi ? 1 : 0),
          styles: { halign: "center", fontStyle: "bold", fillColor: [254, 243, 199], textColor: [120, 53, 15] },
        },
        {
          content: "Ukupno (CD + Amb)",
          colSpan: 3 + (showTotalMpi ? 1 : 0),
          styles: { halign: "center", fontStyle: "bold", fillColor: [219, 234, 254], textColor: [30, 58, 138] },
        },
      ],
      [
        { content: "ART", styles: { halign: "right", fillColor: [236, 253, 245], textColor: [6, 95, 70] } },
        { content: "NV (KM)", styles: { halign: "right", fillColor: [236, 253, 245], textColor: [6, 95, 70] } },
        ...(showCdMpi ? [{ content: "MpI (KM)", styles: { halign: "right", fillColor: [238, 242, 255], textColor: [55, 48, 163] } }] : []),
        { content: "%", styles: { halign: "right", fillColor: [236, 253, 245], textColor: [6, 95, 70], fontStyle: "bold" } },
        { content: "ART", styles: { halign: "right", fillColor: [254, 249, 195], textColor: [133, 77, 14] } },
        { content: "NV (KM)", styles: { halign: "right", fillColor: [254, 249, 195], textColor: [133, 77, 14] } },
        ...(showAmbMpi ? [{ content: "MpI (KM)", styles: { halign: "right", fillColor: [238, 242, 255], textColor: [55, 48, 163] } }] : []),
        { content: "%", styles: { halign: "right", fillColor: [254, 249, 195], textColor: [133, 77, 14], fontStyle: "bold" } },
        { content: "ART", styles: { halign: "right", fillColor: [239, 246, 255], textColor: [29, 78, 216] } },
        { content: "NV (KM)", styles: { halign: "right", fillColor: [239, 246, 255], textColor: [29, 78, 216] } },
        ...(showTotalMpi ? [{ content: "MpI (KM)", styles: { halign: "right", fillColor: [238, 242, 255], textColor: [55, 48, 163] } }] : []),
        { content: "%", styles: { halign: "right", fillColor: [239, 246, 255], textColor: [29, 78, 216], fontStyle: "bold" } },
      ],
    ];

    const grandTotalNv = total ? Number(total.Total_NV || (Number(total.NV_CD || 0) + Number(total.NV_Amb || 0))) : 0;

    const body1 = [];
    suppliers.forEach((s) => {
      const cdNv = Number(s.NV_CD || 0);
      const ambNv = Number(s.NV_Amb || 0);
      const totalNv = cdNv + ambNv;
      const cdMpi = Number(s.MpI_CD || 0);
      const ambMpi = Number(s.MpI_Amb || 0);
      const totalMpi = Number(s.Total_MpI ?? (cdMpi + ambMpi)) || 0;
      const cdPct = totalNv > 0 ? cdNv / totalNv : 0;
      const ambPct = totalNv > 0 ? ambNv / totalNv : 0;
      const totalPct = grandTotalNv > 0 ? totalNv / grandTotalNv : (s.Total_Pct || 0);

      body1.push([
        { content: cleanPdfText(s.label || s.Dobavljac), styles: { fontStyle: "bold", halign: "left" } },
        s.CD_Art > 0 ? formatNumberEU(s.CD_Art, 0) : "-",
        cdNv > 0 ? formatNumberEU(cdNv, 0) : "-",
        ...(showCdMpi ? [cdMpi !== 0 ? formatNumberEU(cdMpi, 0) : "-"] : []),
        formatPercentEU(cdPct),
        s.Amb_Art > 0 ? formatNumberEU(s.Amb_Art, 0) : "-",
        ambNv > 0 ? formatNumberEU(ambNv, 0) : "-",
        ...(showAmbMpi ? [ambMpi !== 0 ? formatNumberEU(ambMpi, 0) : "-"] : []),
        formatPercentEU(ambPct),
        s.Total_Art > 0 ? formatNumberEU(s.Total_Art, 0) : "-",
        formatNumberEU(totalNv, 0),
        ...(showTotalMpi ? [totalMpi !== 0 ? formatNumberEU(totalMpi, 0) : "-"] : []),
        formatPercentEU(totalPct),
      ]);

      if (s.children && s.children.length > 0) {
        s.children.forEach((c) => {
          const cCdNv = Number(c.NV_CD || 0);
          const cAmbNv = Number(c.NV_Amb || 0);
          const cTotalNv = cCdNv + cAmbNv;
          const cCdMpi = Number(c.MpI_CD || 0);
          const cAmbMpi = Number(c.MpI_Amb || 0);
          const cTotalMpi = Number(c.Total_MpI ?? (cCdMpi + cAmbMpi)) || 0;
          const cCdPct = cdNv > 0 ? cCdNv / cdNv : 0;
          const cAmbPct = ambNv > 0 ? cAmbNv / ambNv : 0;
          const cTotalPct = totalNv > 0 ? cTotalNv / totalNv : 0;

          body1.push([
            { content: cleanPdfText(`    ↳ ${c.label || c.Artikal}`), styles: { fontStyle: "normal", halign: "left", textColor: [71, 85, 105] } },
            c.CD_Art > 0 ? formatNumberEU(c.CD_Art, 0) : "-",
            cCdNv > 0 ? formatNumberEU(cCdNv, 0) : "-",
            ...(showCdMpi ? [cCdMpi !== 0 ? formatNumberEU(cCdMpi, 0) : "-"] : []),
            formatPercentEU(cCdPct),
            c.Amb_Art > 0 ? formatNumberEU(c.Amb_Art, 0) : "-",
            cAmbNv > 0 ? formatNumberEU(cAmbNv, 0) : "-",
            ...(showAmbMpi ? [cAmbMpi !== 0 ? formatNumberEU(cAmbMpi, 0) : "-"] : []),
            formatPercentEU(cAmbPct),
            c.Total_Art > 0 ? formatNumberEU(c.Total_Art, 0) : "-",
            formatNumberEU(cTotalNv, 0),
            ...(showTotalMpi ? [cTotalMpi !== 0 ? formatNumberEU(cTotalMpi, 0) : "-"] : []),
            formatPercentEU(cTotalPct),
          ]);
        });
      }
    });

    if (total) {
      const totCdNv = Number(total.NV_CD || 0);
      const totAmbNv = Number(total.NV_Amb || 0);
      const totTotalNv = totCdNv + totAmbNv;
      const totCdMpi = Number(total.MpI_CD || 0);
      const totAmbMpi = Number(total.MpI_Amb || 0);
      const totTotalMpi = Number(total.Total_MpI ?? (totCdMpi + totAmbMpi)) || 0;
      const totCdPct = totTotalNv > 0 ? totCdNv / totTotalNv : 0;
      const totAmbPct = totTotalNv > 0 ? totAmbNv / totTotalNv : 0;

      body1.push([
        { content: "UKUPNO (FILTRIRANO)", styles: { fontStyle: "bold", fillColor: [241, 245, 249], textColor: [15, 23, 42], halign: "left" } },
        { content: formatNumberEU(total.CD_Art, 0), styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
        { content: formatNumberEU(totCdNv, 0), styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
        ...(showCdMpi ? [{ content: formatNumberEU(totCdMpi, 0), styles: { fontStyle: "bold", fillColor: [238, 242, 255] } }] : []),
        { content: formatPercentEU(totCdPct), styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
        { content: formatNumberEU(total.Amb_Art, 0), styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
        { content: formatNumberEU(totAmbNv, 0), styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
        ...(showAmbMpi ? [{ content: formatNumberEU(totAmbMpi, 0), styles: { fontStyle: "bold", fillColor: [238, 242, 255] } }] : []),
        { content: formatPercentEU(totAmbPct), styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
        { content: formatNumberEU(total.Total_Art, 0), styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
        { content: formatNumberEU(totTotalNv, 0), styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
        ...(showTotalMpi ? [{ content: formatNumberEU(totTotalMpi, 0), styles: { fontStyle: "bold", fillColor: [238, 242, 255] } }] : []),
        { content: "100,0%", styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
      ]);
    }

    autoTable(doc, {
      startY: 28,
      head: head1,
      body: body1,
      theme: "grid",
      styles: {
        fontSize: anyMpi ? 6.5 : 7,
        cellPadding: 1.0,
        overflow: "linebreak",
        halign: "right",
        textColor: [30, 41, 59],
        lineColor: [226, 232, 240],
        lineWidth: 0.15,
      },
      headStyles: {
        fontSize: anyMpi ? 7 : 7.5,
        lineWidth: 0.2,
        lineColor: [203, 213, 225],
      },
      columnStyles: {
        0: { cellWidth: anyMpi ? 52 : 70, halign: "left" },
      },
      margin: { left: 10, right: 10, bottom: 12 },
      pageBreak: "auto",
      showHead: "everyPage",
      didDrawPage: () => {
        doc.setFontSize(7.5);
        doc.setTextColor(148, 163, 184);
        doc.text(
          `Apex Retail d.o.o. Export Analitika | Strana ${doc.internal.getNumberOfPages()} | Generisano: ${now}`,
          10,
          204
        );
      },
    });
  }

  // PAGE 2: 2. Artikli (Top SKU)
  if (articles && articles.length > 0) {
    doc.addPage();
    doc.setFillColor(15, 23, 42);
    doc.rect(10, 10, 277, 14, "F");

    doc.setFontSize(10.5);
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.text("CD'IS ANALIZA DISTRIBUCIJE — ARTIKLI (SKU PREGLED)", 14, 18.5);

    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(203, 213, 225);
    doc.text(
      `2. Artikli (Top SKU) | ${cleanPdfText(periodLabel)} | ${cleanPdfText(filterLabel)} | Datum: ${now}`,
      282,
      18.5,
      { align: "right" }
    );

    const head2 = [
      [
        {
          content: "Šifra - Naziv Artikla",
          rowSpan: 2,
          styles: { halign: "left", valign: "middle", fontStyle: "bold", fillColor: [241, 245, 249], textColor: [15, 23, 42] },
        },
        {
          content: "Dobavljač",
          rowSpan: 2,
          styles: { halign: "left", valign: "middle", fontStyle: "bold", fillColor: [241, 245, 249], textColor: [15, 23, 42] },
        },
        {
          content: "Centralna (CD)",
          colSpan: 2 + (showCdMpi ? 1 : 0),
          styles: { halign: "center", fontStyle: "bold", fillColor: [209, 250, 229], textColor: [6, 78, 59] },
        },
        {
          content: "Ambulantna (Amb)",
          colSpan: 2 + (showAmbMpi ? 1 : 0),
          styles: { halign: "center", fontStyle: "bold", fillColor: [254, 243, 199], textColor: [120, 53, 15] },
        },
        {
          content: "Ukupno (CD + Amb)",
          colSpan: 2 + (showTotalMpi ? 1 : 0),
          styles: { halign: "center", fontStyle: "bold", fillColor: [219, 234, 254], textColor: [30, 58, 138] },
        },
      ],
      [
        { content: "NV (KM)", styles: { halign: "right", fillColor: [236, 253, 245], textColor: [6, 95, 70] } },
        ...(showCdMpi ? [{ content: "MpI (KM)", styles: { halign: "right", fillColor: [238, 242, 255], textColor: [55, 48, 163] } }] : []),
        { content: "%", styles: { halign: "right", fillColor: [236, 253, 245], textColor: [6, 95, 70], fontStyle: "bold" } },
        { content: "NV (KM)", styles: { halign: "right", fillColor: [254, 249, 195], textColor: [133, 77, 14] } },
        ...(showAmbMpi ? [{ content: "MpI (KM)", styles: { halign: "right", fillColor: [238, 242, 255], textColor: [55, 48, 163] } }] : []),
        { content: "%", styles: { halign: "right", fillColor: [254, 249, 195], textColor: [133, 77, 14], fontStyle: "bold" } },
        { content: "NV (KM)", styles: { halign: "right", fillColor: [239, 246, 255], textColor: [29, 78, 216] } },
        ...(showTotalMpi ? [{ content: "MpI (KM)", styles: { halign: "right", fillColor: [238, 242, 255], textColor: [55, 48, 163] } }] : []),
        { content: "%", styles: { halign: "right", fillColor: [239, 246, 255], textColor: [29, 78, 216], fontStyle: "bold" } },
      ],
    ];

    const grandTotalNv = total ? Number(total.Total_NV || (Number(total.NV_CD || 0) + Number(total.NV_Amb || 0))) : 0;

    const body2 = articles.map((a) => {
      const aCdNv = Number(a.NV_CD || 0);
      const aAmbNv = Number(a.NV_Amb || 0);
      const aTotalNv = aCdNv + aAmbNv;
      const aCdMpi = Number(a.MpI_CD || 0);
      const aAmbMpi = Number(a.MpI_Amb || 0);
      const aTotalMpi = Number(a.Total_MpI ?? (aCdMpi + aAmbMpi)) || 0;
      const aCdPct = aTotalNv > 0 ? aCdNv / aTotalNv : 0;
      const aAmbPct = aTotalNv > 0 ? aAmbNv / aTotalNv : 0;
      const aTotalPct = grandTotalNv > 0 ? aTotalNv / grandTotalNv : (a.Total_Pct || 0);

      return [
        { content: cleanPdfText(a.label || a.Artikal), styles: { fontStyle: "medium", halign: "left" } },
        { content: cleanPdfText(a.Dobavljac || "-"), styles: { fontStyle: "normal", halign: "left", textColor: [71, 85, 105] } },
        aCdNv > 0 ? formatNumberEU(aCdNv, 0) : "-",
        ...(showCdMpi ? [aCdMpi !== 0 ? formatNumberEU(aCdMpi, 0) : "-"] : []),
        formatPercentEU(aCdPct),
        aAmbNv > 0 ? formatNumberEU(aAmbNv, 0) : "-",
        ...(showAmbMpi ? [aAmbMpi !== 0 ? formatNumberEU(aAmbMpi, 0) : "-"] : []),
        formatPercentEU(aAmbPct),
        formatNumberEU(aTotalNv, 0),
        ...(showTotalMpi ? [aTotalMpi !== 0 ? formatNumberEU(aTotalMpi, 0) : "-"] : []),
        formatPercentEU(aTotalPct),
      ];
    });

    if (total) {
      const totCdNv = Number(total.NV_CD || 0);
      const totAmbNv = Number(total.NV_Amb || 0);
      const totTotalNv = totCdNv + totAmbNv;
      const totCdMpi = Number(total.MpI_CD || 0);
      const totAmbMpi = Number(total.MpI_Amb || 0);
      const totTotalMpi = Number(total.Total_MpI ?? (totCdMpi + totAmbMpi)) || 0;
      const totCdPct = totTotalNv > 0 ? totCdNv / totTotalNv : 0;
      const totAmbPct = totTotalNv > 0 ? totAmbNv / totTotalNv : 0;

      body2.push([
        { content: "UKUPNO (FILTRIRANO)", styles: { fontStyle: "bold", fillColor: [241, 245, 249], textColor: [15, 23, 42], halign: "left" } },
        { content: "-", styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
        { content: formatNumberEU(totCdNv, 0), styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
        ...(showCdMpi ? [{ content: formatNumberEU(totCdMpi, 0), styles: { fontStyle: "bold", fillColor: [238, 242, 255] } }] : []),
        { content: formatPercentEU(totCdPct), styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
        { content: formatNumberEU(totAmbNv, 0), styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
        ...(showAmbMpi ? [{ content: formatNumberEU(totAmbMpi, 0), styles: { fontStyle: "bold", fillColor: [238, 242, 255] } }] : []),
        { content: formatPercentEU(totAmbPct), styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
        { content: formatNumberEU(totTotalNv, 0), styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
        ...(showTotalMpi ? [{ content: formatNumberEU(totTotalMpi, 0), styles: { fontStyle: "bold", fillColor: [238, 242, 255] } }] : []),
        { content: "100,0%", styles: { fontStyle: "bold", fillColor: [241, 245, 249] } },
      ]);
    }

    autoTable(doc, {
      startY: 28,
      head: head2,
      body: body2,
      theme: "grid",
      styles: {
        fontSize: anyMpi ? 6.5 : 7,
        cellPadding: 1.0,
        overflow: "linebreak",
        halign: "right",
        textColor: [30, 41, 59],
        lineColor: [226, 232, 240],
        lineWidth: 0.15,
      },
      headStyles: {
        fontSize: anyMpi ? 7 : 7.5,
        lineWidth: 0.2,
        lineColor: [203, 213, 225],
      },
      columnStyles: {
        0: { cellWidth: anyMpi ? 54 : 72, halign: "left" },
        1: { cellWidth: anyMpi ? 42 : 55, halign: "left" },
      },
      margin: { left: 10, right: 10, bottom: 12 },
      pageBreak: "auto",
      showHead: "everyPage",
      didDrawPage: () => {
        doc.setFontSize(7.5);
        doc.setTextColor(148, 163, 184);
        doc.text(
          `Apex Retail d.o.o. Export Analitika | Strana ${doc.internal.getNumberOfPages()} | Generisano: ${now}`,
          10,
          204
        );
      },
    });
  }

  let cleanPdfName = (fileName || "CD_IS_Analiza_Distribucije").trim().replace(/[\\/:*?"<>|]/g, "_");
  if (cleanPdfName.toLowerCase().endsWith(".pdf")) {
    cleanPdfName = cleanPdfName.slice(0, -4);
  }
  const hasFilterOrDate = /\([^\)]+\)|\b\d{4}[-_]\d{2}[-_]\d{2}\b|\b\d{2}\.\d{2}\.\d{4}\b/.test(cleanPdfName);
  const dateStamp = new Date().toISOString().split("T")[0];
  const finalPdfName = hasFilterOrDate ? `${cleanPdfName}.pdf` : `${cleanPdfName}_${dateStamp}.pdf`;
  doc.save(finalPdfName);
}
