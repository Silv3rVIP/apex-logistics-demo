import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { cleanPdfText, formatNumberEU, formatPercentEU } from "./utils.js";

/**
 * Standardne težine kolona za proporcionalno skaliranje na A4 Landscape stranici (281mm raspoložive širine)
 */
const COLUMN_WEIGHTS = {
  ArtikalNaziv: 3.5,
  DobavljacNaziv: 2.8,
  PodkategorijaNaziv: 2.4,
  PrincipalNaziv: 2.4,
  ArtikalSifra: 1.2,
  DobavljacSifra: 1.2,
  PodkategorijaSifra: 1.2,
  PrincipalSifra: 1.2,
  DominantniFormat: 1.5,
  PreporuceniRezim: 1.3,
  CargoProfile: 1.3,
  PalletSlotting: 1.3,
  RifuzAlarm: 1.3,
  StatusLogistike: 1.3,
  RezimTransporta: 1.1,
  WMSZona: 0.8,
  ArAKT: 0.7,
  ArWMS: 0.7,
  BrojMjeseci: 0.8,
  // Numeričke kolone (cijene, količine, formati)
  KolTP: 1.0,
  TezinaTP: 1.0,
  TpNaPal: 1.0,
  TezinaPal: 1.0,
  PrKol: 1.1,
  PrNbI: 1.2,
  PrPak: 1.1,
  UdioPrNbI: 1.0,
  BrojPaleta: 1.0,
  BrojPaketa: 1.0,
  BrojRifuzno: 1.0,
  IzlazPaletno: 1.0,
  IzlazPaketno: 1.0,
  IzlazRifuzno: 1.0,
  NbC: 1.0,
  VpC: 1.0,
  MpC: 1.0,
  Marza: 1.0,
  NCizNV: 1.0,
};

/**
 * Formatira vrijednost ćelije za prikaz u PDF tabeli
 */
function formatCellValue(key, val, row) {
  if (val === null || val === undefined) return "-";

  // Boolean zastavice
  if (
    key === "ArAKT" ||
    key === "ArWMS" ||
    key === "HasLogisticsAnomaly" ||
    key === "HasMissingData" ||
    key === "IsHeavyPackage" ||
    key === "IsOverweightPallet" ||
    key === "IsWeightMismatch" ||
    key === "IsRatioAnomaly" ||
    key === "HasRifuzAlarm" ||
    key === "IsCriticalRifuz"
  ) {
    return val ? "DA" : "NE";
  }

  // Procenti (0..1)
  if (["IzlazPaletno", "IzlazPaketno", "IzlazRifuzno", "Marza"].includes(key)) {
    const num = Number(val);
    if (isNaN(num)) return "-";
    return formatPercentEU(num);
  }

  // Cijene, marže, iznosi i težine (2 decimale)
  if (["NbC", "VpC", "MpC", "NCizNV", "TezinaTP", "TezinaPal", "NV", "CostSavedKM"].includes(key)) {
    const num = Number(val);
    if (isNaN(num)) return "-";
    return formatNumberEU(num, 2);
  }

  // UdioPrNbI u Totalu PrNbI (2 decimale)
  if (key === "UdioPrNbI") {
    const num = Number(val);
    if (isNaN(num)) return "-";
    return num < 0.01 && num > 0 ? "<0,01%" : `${formatNumberEU(num, 2)}%`;
  }

  // PrPak (Izlaz u transportnim paketima - 0 decimala)
  if (key === "PrPak") {
    const num = Number(val !== undefined ? val : (row?.KolTP > 0 ? (row.PrKol / row.KolTP) : null));
    if (num === null || isNaN(num)) return "-";
    return formatNumberEU(Math.round(num), 0);
  }

  // Decimalne količine (1 decimala)
  if (["KolPaletno", "KolPaketno", "KolRifuzno", "HoursSavedAnnual"].includes(key)) {
    const num = Number(val);
    if (isNaN(num)) return "-";
    return formatNumberEU(num, 1);
  }

  // Količine, vrijednosti izlaza i cjelobrojni brojači (0 decimala)
  if (["KolTP", "TpNaPal", "PrKol", "PrNbI", "BrojPaleta", "BrojPaketa", "BrojRifuzno", "BrojMjeseci", "PalQty", "BrojPL", "PL_Paletno", "PL_Paketno", "PL_Rifuzno"].includes(key)) {
    const num = Number(val);
    if (isNaN(num)) return "-";
    return formatNumberEU(Math.round(num), 0);
  }

  // Status logistike (kontrola matičnih podataka)
  if (key === "StatusLogistike") {
    const c = row?.logisticsConsistency;
    if (c ? c.isMissingData : row?.hasLogisticsAnomaly) return "Nepotpuno";
    if (c?.isWeightMismatch) return "Neslaganje mase";
    if (c?.isRatioAnomaly) return "Sumnjiv unos";
    return "Uredno";
  }

  if (key === "CargoProfile") {
    return row?.cargoProfile?.shortLabel || row?.cargoProfile?.label || "-";
  }

  if (key === "PalletSlotting") {
    const cap = row?.palletCapacity;
    if (!cap) return "-";
    return cap.rackLevelCode === "L0" ? "Nivo 0 (Tunel)" : cap.rackLevelCode === "L3_5" ? "Nivo 3-5 (Tampon)" : "Nivo 1-2 (Regal)";
  }

  if (key === "RifuzAlarm") {
    const rif = row?.rifuzAnalytics;
    if (!rif || !rif.hasRifuzAlarm) return "Uredno";
    return rif.isCriticalRifuz ? "Kritican" : "Preporucen MOQ";
  }

  if (key === "PreporuceniRezim") {
    return row?.storageRecommendation?.code === "CROSS_DOCK" ? "Cross-Dock" : row?.storageRecommendation?.code === "SHELF_PICK" ? "Policni" : row?.storageRecommendation?.code === "SLOW" ? "Tampon" : "Regalni";
  }

  return cleanPdfText(String(val));
}

/**
 * Određuje horizontalno poravnanje za kolonu
 */
function getColumnAlignment(key, col) {
  if (col?.align) return col.align;
  if ([
    "ArtikalSifra",
    "DobavljacSifra",
    "PodkategorijaSifra",
    "PrincipalSifra",
    "WMSZona",
    "RezimTransporta",
    "StatusLogistike",
    "DominantniFormat",
    "PreporuceniRezim",
    "CargoProfile",
    "PalletSlotting",
    "RifuzAlarm",
    "ArAKT",
    "ArWMS",
  ].includes(key)) {
    return "center";
  }
  if ([
    "ArtikalNaziv",
    "DobavljacNaziv",
    "PodkategorijaNaziv",
    "PrincipalNaziv",
  ].includes(key)) {
    return "left";
  }
  return "right";
}

/**
 * Izvoz CD Artikli matrice u profesionalni horizontalni (Landscape) PDF dokument
 *
 * @param {Object} options
 * @param {Array} options.items - Filtrirani artikli za izvoz
 * @param {Array} options.visibleColumns - Aktivno odabrane kolone
 * @param {Object} options.summary - KPI sažetak (opciono)
 * @param {string} options.dateFrom - Početni datum perioda (YYYY-MM-DD)
 * @param {string} options.dateTo - Krajnji datum perioda (YYYY-MM-DD)
 * @param {Array} options.activeZones - Aktivne WMS zone
 * @param {Array} options.activeRegimes - Aktivni režimi transporta
 * @param {string} options.fileName - Naziv izlaznog PDF fajla
 */
export function exportCdArtikliLandscapePdf({
  items = [],
  visibleColumns = [],
  summary = null,
  dateFrom = "",
  dateTo = "",
  activeZones = [],
  activeRegimes = [],
  fileName = "CD-Artikli",
}) {
  if (!items || !items.length) {
    throw new Error("Nema podataka za izvoz u PDF.");
  }

  // 1. Inicijalizacija A4 Landscape dokumenta (297mm x 210mm)
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 297mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 210mm
  const marginLeft = 8;
  const marginRight = 8;
  const printableWidth = pageWidth - marginLeft - marginRight; // 281mm

  // 2. Odabir i filtriranje kolona
  const cols = visibleColumns && visibleColumns.length > 0 ? visibleColumns : [];
  if (!cols.length) {
    throw new Error("Nema definisanih kolona za izvoz.");
  }

  const colCount = cols.length;

  // 3. Dinamičko podešavanje fonta i paddinga na osnovu broja kolona (kako bi sve stalo)
  let fontSize = 7.5;
  let cellPadding = 1.0;
  if (colCount > 22) {
    fontSize = 5.2;
    cellPadding = 0.5;
  } else if (colCount > 16) {
    fontSize = 5.8;
    cellPadding = 0.6;
  } else if (colCount > 10) {
    fontSize = 6.5;
    cellPadding = 0.8;
  }

  // 4. Izračun tačnih širina kolona na osnovu težina (ukupna suma širina = tačno 281mm)
  let totalWeight = 0;
  const colWeights = cols.map((c) => {
    const key = c.key || c.id || c.accessor;
    const w = COLUMN_WEIGHTS[key] || 1.0;
    totalWeight += w;
    return { key, col: c, weight: w };
  });

  const columnStyles = {};
  colWeights.forEach((item, idx) => {
    const proportionalWidth = (item.weight / totalWeight) * printableWidth;
    columnStyles[idx] = {
      cellWidth: proportionalWidth,
      halign: getColumnAlignment(item.key, item.col),
    };
  });

  // 5. Zaglavlja tabele (preferiramo shortLabel za kompaktnost)
  const headRow = cols.map((c) => cleanPdfText(c.shortLabel || c.header || c.label || c.title || c.id));

  // 6. Ograničenje za PDF (do 1.000 artikala radi performansi i stabilnosti preglednika)
  const maxPdfRows = 1000;
  const displayItems = items.slice(0, maxPdfRows);

  // 7. Priprema redova
  const bodyRows = displayItems.map((row) =>
    cols.map((c) => {
      const key = c.key || c.id || c.accessor;
      return formatCellValue(key, row[key], row);
    })
  );

  // 8. Dodavanje zbirnog reda (UKUPNO) ako postoje numeričke sume
  if (displayItems.length > 1) {
    let sumPrKol = 0;
    let sumPrNbI = 0;
    let sumPrPak = 0;
    let sumPal = 0;
    let sumPak = 0;
    let sumRif = 0;

    displayItems.forEach((r) => {
      const prKol = Number(r.PrKol || 0);
      const kolTp = Number(r.KolTP || 0);
      sumPrKol += prKol;
      sumPrNbI += Number(r.PrNbI || 0);
      sumPrPak += Number(r.PrPak !== undefined ? r.PrPak : (kolTp > 0 ? prKol / kolTp : 0));
      sumPal += Number(r.BrojPaleta || 0);
      sumPak += Number(r.BrojPaketa || 0);
      sumRif += Number(r.BrojRifuzno || 0);
    });

    const totalUnits = sumPal + sumPak + sumRif;
    const pctPal = totalUnits > 0 ? sumPal / totalUnits : 0;
    const pctPak = totalUnits > 0 ? sumPak / totalUnits : 0;
    const pctRif = totalUnits > 0 ? sumRif / totalUnits : 0;

    const summaryCells = cols.map((c, idx) => {
      const key = c.key || c.id || c.accessor;
      if (idx === 0) {
        return {
          content: cleanPdfText(`UKUPNO (${displayItems.length})`),
          styles: { fontStyle: "bold", halign: "left", fillColor: [241, 245, 249] },
        };
      }
            if (key === "KolTP") {
        const avg = summary?.kolTpStats?.avg;
        return { content: avg ? formatNumberEU(avg, 1) : "-", styles: { fontStyle: "bold", fillColor: [241, 245, 249], halign: "right" } };
      }
      if (key === "TezinaTP") {
        const avg = summary?.tezinaTpStats?.avg;
        return { content: avg ? `${formatNumberEU(avg, 1)} kg` : "-", styles: { fontStyle: "bold", fillColor: [241, 245, 249], halign: "right" } };
      }
      if (key === "TpNaPal") {
        const avg = summary?.tpNaPalStats?.avg;
        return { content: avg ? formatNumberEU(avg, 1) : "-", styles: { fontStyle: "bold", fillColor: [241, 245, 249], halign: "right" } };
      }
      if (key === "TezinaPal") {
        const avg = summary?.tezinaPalStats?.avg;
        return { content: avg ? `${formatNumberEU(avg, 1)} kg` : "-", styles: { fontStyle: "bold", fillColor: [241, 245, 249], halign: "right" } };
      }
      if (key === "UdioPrNbI") {
        const totalUdio = summary?.totalUdioPrNbI ?? (summary?.totalArticles ? 100 : 0);
        return { content: `${formatNumberEU(totalUdio, 1)}%`, styles: { fontStyle: "bold", fillColor: [241, 245, 249], halign: "right" } };
      }
      if (key === "PrKol") {
        return { content: formatNumberEU(sumPrKol, 0), styles: { fontStyle: "bold", fillColor: [241, 245, 249] } };
      }
      if (key === "PrNbI") {
        return { content: formatNumberEU(Math.round(sumPrNbI), 0), styles: { fontStyle: "bold", fillColor: [241, 245, 249] } };
      }
      if (key === "PrPak") {
        return { content: formatNumberEU(sumPrPak, 0), styles: { fontStyle: "bold", fillColor: [241, 245, 249] } };
      }
      if (key === "BrojPaleta") {
        return { content: formatNumberEU(sumPal, 0), styles: { fontStyle: "bold", fillColor: [241, 245, 249] } };
      }
      if (key === "BrojPaketa") {
        return { content: formatNumberEU(sumPak, 0), styles: { fontStyle: "bold", fillColor: [241, 245, 249] } };
      }
      if (key === "BrojRifuzno") {
        return { content: formatNumberEU(sumRif, 0), styles: { fontStyle: "bold", fillColor: [241, 245, 249] } };
      }
      if (key === "IzlazPaletno") {
        return { content: formatPercentEU(pctPal), styles: { fontStyle: "bold", fillColor: [241, 245, 249] } };
      }
      if (key === "IzlazPaketno") {
        return { content: formatPercentEU(pctPak), styles: { fontStyle: "bold", fillColor: [241, 245, 249] } };
      }
      if (key === "IzlazRifuzno") {
        return { content: formatPercentEU(pctRif), styles: { fontStyle: "bold", fillColor: [241, 245, 249] } };
      }
      return { content: "-", styles: { fontStyle: "bold", fillColor: [241, 245, 249], halign: "center" } };
    });

    bodyRows.push(summaryCells);
  }

  // 9. Formatiranje metapodataka za zaglavlje
  const formatShortDate = (iso) => {
    if (!iso) return "";
    const p = iso.split("-");
    return p.length === 3 ? `${p[2]}.${p[1]}.${p[0]}` : iso;
  };

  const periodStr = dateFrom && dateTo ? `${formatShortDate(dateFrom)} - ${formatShortDate(dateTo)}` : "Zadnjih 365 dana";
  const zonesStr = activeZones && activeZones.length > 0 ? activeZones.join(", ") : "Sve";
  const regimeStr = activeRegimes && activeRegimes.length > 0 ? activeRegimes.join(", ") : "Svi";
  const nowStr = new Date().toLocaleString("bs-BA");
  const displayCountStr = items.length > maxPdfRows ? `${maxPdfRows} od ${items.length}` : `${items.length}`;

  // 10. Renderovanje gornjeg bannera (Tamno plavi / Slate-900)
  doc.setFillColor(15, 23, 42);
  doc.rect(marginLeft, 7, printableWidth, 14, "F");

  // Naslov na lijevoj strani
  doc.setFontSize(10.5);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.text("APEX d.o.o. — CENTRALNA DISTRIBUCIJA (CD ARTIKLI)", marginLeft + 4, 13);

  doc.setFontSize(7);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(148, 163, 184);
  doc.text(
    cleanPdfText("Logistička matrica, formati isporuke, režimi transporta i cjenovnici"),
    marginLeft + 4,
    18
  );

  // Filteri na desnoj strani
  doc.setFontSize(7.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(203, 213, 225);
  doc.text(
    cleanPdfText(`Period: ${periodStr} | Zone: ${zonesStr} | Režim: ${regimeStr}`),
    pageWidth - marginRight - 4,
    12.5,
    { align: "right" }
  );

  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(
    cleanPdfText(`Artikala: ${displayCountStr} | Generisano: ${nowStr}`),
    pageWidth - marginRight - 4,
    17.5,
    { align: "right" }
  );

  // 11. Opcioni KPI sažetak okvir
  let startTableY = 24;
  if (summary) {
    const kpiY = 23;
    const kpiHeight = 9.5;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(marginLeft, kpiY, printableWidth, kpiHeight, 1.2, 1.2, "FD");

    doc.setFontSize(7.2);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(51, 65, 85);

    const totalCountVal = summary.totalArticles || items.length;
    const totalPrNbIVal = summary.totalPrNbI || 0;
    const totalPrKolVal = summary.totalPrKol || 0;
    const avgMarzaVal = summary.avgMarza || 0;

    const kpiItems = [
      `1. Filtrirano Artikala: ${formatNumberEU(totalCountVal, 0)}`,
      `2. Ukupni Izlaz: ${formatNumberEU(Math.round(totalPrNbIVal), 0)} KM`,
      `3. Količina Izlaza: ${formatNumberEU(totalPrKolVal, 0)}`,
      `4. Prosječna Marža: ${formatPercentEU(avgMarzaVal)}`,
    ];

    const stepX = printableWidth / kpiItems.length;
    kpiItems.forEach((text, i) => {
      doc.text(cleanPdfText(text), marginLeft + 4 + i * stepX, kpiY + 6);
    });

    startTableY = 35;
  }

  // 12. Renderovanje AutoTable
  autoTable(doc, {
    startY: startTableY,
    head: [headRow],
    body: bodyRows,
    theme: "grid",
    styles: {
      fontSize,
      cellPadding,
      overflow: "linebreak",
      valign: "middle",
      lineColor: [226, 232, 240],
      lineWidth: 0.1,
      textColor: [30, 41, 59],
    },
    headStyles: {
      fontSize: fontSize + 0.5,
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      halign: "center",
      valign: "middle",
      lineWidth: 0.15,
      lineColor: [203, 213, 225],
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles,
    margin: { left: marginLeft, right: marginRight, top: 8, bottom: 10 },
    pageBreak: "auto",
    showHead: "everyPage",
  });

  // 13. Numeracija stranica na dnu svake stranice
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(148, 163, 184);
    doc.text(
      cleanPdfText(`Stranica ${i} od ${totalPages} | APEX d.o.o. — CD Artikli | ${nowStr}`),
      pageWidth / 2,
      pageHeight - 4.5,
      { align: "center" }
    );
  }

  // 14. Preuzimanje dokumenta
  let cleanName = (fileName || "CD-Artikli").replace(/[^\w\s-().]/gi, "_").trim();
  if (!cleanName.toLowerCase().endsWith(".pdf")) {
    cleanName += ".pdf";
  }

  doc.save(cleanName);
}
