import { toast } from "sonner";
import * as XLSX from "xlsx";
import { saveWorkbookAsFile, formatWorksheetCells } from "./export-core";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { cleanPdfText, formatNumberEU, formatKM } from "@/lib/utils";

/**
 * Izvoz analize zaliha u formatirani Excel fajl (.xlsx)
 *
 * @param {Object} options
 * @param {Array} options.items - Filtrirani artikli
 * @param {Object} options.summary - Zbirni KPI podaci
 * @param {string} options.fileName - Naziv fajla
 */
export function exportZaliheToExcel({
  items = [],
  summary = null,
  fileName = "Zalihe_Analiza",
}) {
  if (!items || !items.length) {
    toast.warning("Nema podataka za izvoz u Excel.");
    return;
  }

  const workbook = XLSX.utils.book_new();

  // 1. Priprema podataka za tabelu artikala
  const exportData = items.map((item, idx) => ({
    "R.Br.": idx + 1,
    "Šifra": item.artikal,
    "Naziv Artikla": item.nazivArtikla,
    "Barkod": item.barkod || "",
    "Skladište": item.skladisteNaziv || item.skladisteID,
    "WMS Zona": item.wmsZona || "Ambijent",
    "ABC Klasa": item.abcKlasa || "B",
    "Fizičko Stanje": Number(item.stanjeKolicina || 0),
    "Rezervisano (WMS)": Number(item.rezervisanoKolicina || 0),
    "Raspoloživa Količina": Number(item.raspolozivoKolicina || 0),
    "Dnevna Prodaja (30d)": Number(item.dnevnaPotrosnja30d || 0),
    "Dani Pokrivenosti (DOS)": item.dos === 999 ? "Nema prodaje" : Number(item.dos || 0),
    "Sigurnosni Prag (SS)": Number(item.safetyStock || 0),
    "Tačka Naručivanja (ROP)": Number(item.reorderPoint || 0),
    "Nabavna Cijena (KM)": Number(item.nabavnaCijena || 0),
    "Nabavna Vrijednost (KM)": Number(item.nabavnaVrijednost || 0),
    "Status Zalihe": item.statusZalihe || "OPTIMALNO",
    "Najraniji Rok": item.najranijiRokTrajanja || "",
    "Dana do Isteka": item.daniDoIsteka ?? "",
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  formatWorksheetCells(worksheet);

  // Auto-fit širine kolona
  const colWidths = [
    { wch: 6 },  // R.Br
    { wch: 10 }, // Šifra
    { wch: 38 }, // Naziv Artikla
    { wch: 15 }, // Barkod
    { wch: 22 }, // Skladište
    { wch: 14 }, // WMS Zona
    { wch: 10 }, // ABC Klasa
    { wch: 14 }, // Fizičko Stanje
    { wch: 16 }, // Rezervisano
    { wch: 18 }, // Raspoloživo
    { wch: 18 }, // Dnevna Prodaja
    { wch: 20 }, // DOS
    { wch: 18 }, // SS
    { wch: 20 }, // ROP
    { wch: 16 }, // Nabavna Cijena
    { wch: 20 }, // Nabavna Vrijednost
    { wch: 16 }, // Status
    { wch: 14 }, // Najraniji Rok
    { wch: 14 }, // Dana do Isteka
  ];
  worksheet["!cols"] = colWidths;

  XLSX.utils.book_append_sheet(workbook, worksheet, "Zalihe & Sigurnosni Pragovi");

  // 2. Opcioni Summary Sheet sa KPI sažetkom
  if (summary) {
    const summaryData = [
      { "KPI Metrika": "Ukupna Nabavna Vrijednost (KM)", "Vrijednost": formatKM(summary.ukupnaNabavnaVrijednostKM, 2) },
      { "KPI Metrika": "Prosječni Dani Pokrivenosti (DOS)", "Vrijednost": `${summary.prosjecniDos} dana` },
      { "KPI Metrika": "Broj Artikala u Kritičnom Deficitu (DOS < 3)", "Vrijednost": summary.brojDeficitnihArtikala },
      { "KPI Metrika": "Vrijednost Mrtvih Zaliha (DOS > 60 dana)", "Vrijednost": formatKM(summary.vrijednostMrtvihZalihaKM, 2) },
      { "KPI Metrika": "Broj Artikala Pred Istek Roka (< 30 dana)", "Vrijednost": summary.brojArtikalaPredIstekRoka },
      { "KPI Metrika": "Zadnja Sinhronizacija Podataka", "Vrijednost": summary.zadnjaSinhronizacija || new Date().toLocaleString("bs-BA") },
    ];
    const summarySheet = XLSX.utils.json_to_sheet(summaryData);
    summarySheet["!cols"] = [{ wch: 42 }, { wch: 30 }];
    XLSX.utils.book_append_sheet(workbook, summarySheet, "KPI Sažetak");
  }

  saveWorkbookAsFile(workbook, fileName);
}

/**
 * Izvoz profesionalnog landscape PDF izvještaja za analizu zaliha
 */
export function exportZaliheLandscapePdf({
  items = [],
  summary = null,
  activeTab = "sve",
  skladiste = "all",
  fileName = "Zalihe_Izvjestaj",
}) {
  if (!items || !items.length) {
    toast.warning("Nema podataka za izvoz u PDF.");
    return;
  }

  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();

  // Naslov i zaglavlje dokumenta
  doc.setFontSize(16);
  doc.setTextColor(30, 41, 59); // slate-800
  doc.text(cleanPdfText("APEX d.o.o. - INTELIGENTNO UPRAVLJANJE ZALIHAMA & DOS"), 14, 15);

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139); // slate-500
  const dateStr = new Date().toLocaleString("bs-BA");
  doc.text(
    cleanPdfText(`Generisano: ${dateStr} | Režim: ${activeTab.toUpperCase()} | Skladište: ${skladiste.toUpperCase()}`),
    14,
    21
  );

  // KPI sažetak okvir
  if (summary) {
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(14, 25, pageWidth - 28, 14, 2, 2, "F");

    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    const kpiY = 32;
    doc.text(cleanPdfText(`Ukupna Zaliha: ${formatKM(summary.ukupnaNabavnaVrijednostKM, 0)}`), 18, kpiY);
    doc.text(cleanPdfText(`Prosječni DOS: ${summary.prosjecniDos} dana`), 75, kpiY);
    doc.text(cleanPdfText(`Kritični Deficit: ${summary.brojDeficitnihArtikala} SKU`), 135, kpiY);
    doc.text(cleanPdfText(`Mrtve Zalihe: ${formatKM(summary.vrijednostMrtvihZalihaKM, 0)}`), 190, kpiY);
    doc.text(cleanPdfText(`Pred Istek Roka: ${summary.brojArtikalaPredIstekRoka} SKU`), 245, kpiY);
  }

  // Tabela artikala (ograničeno na top 100 najkritičnijih ako je lista prevelika za PDF)
  const displayItems = items.slice(0, 100);

  const tableRows = displayItems.map((item) => [
    item.artikal,
    cleanPdfText(item.nazivArtikla?.substring(0, 32) || ""),
    cleanPdfText(item.skladisteNaziv?.replace(" - LDC", "") || String(item.skladisteID)),
    cleanPdfText(item.wmsZona || "Amb"),
    item.abcKlasa || "B",
    formatNumberEU(item.raspolozivoKolicina),
    formatNumberEU(item.dnevnaPotrosnja30d, 1),
    item.dos === 999 ? ">90d" : `${formatNumberEU(item.dos, 1)}d`,
    formatNumberEU(item.safetyStock),
    formatKM(item.nabavnaVrijednost, 0),
    cleanPdfText(item.statusZalihe || "OPTIMALNO"),
    item.najranijiRokTrajanja ? item.najranijiRokTrajanja.slice(0, 10) : "-",
  ]);

  autoTable(doc, {
    startY: summary ? 42 : 28,
    head: [[
      "Šifra",
      "Naziv Artikla",
      "Skladište",
      "Zona",
      "ABC",
      "Raspoloživo",
      "Dnevno",
      "DOS",
      "Sig.Prag",
      "Vrijednost",
      "Status",
      "Rok Trajanja",
    ]],
    body: tableRows,
    theme: "striped",
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontSize: 7.5,
      fontStyle: "bold",
      halign: "center",
    },
    styles: {
      fontSize: 7,
      cellPadding: 1.5,
      valign: "middle",
    },
    columnStyles: {
      0: { halign: "center", cellWidth: 16 },
      1: { halign: "left", cellWidth: 55 },
      2: { halign: "left", cellWidth: 32 },
      3: { halign: "center", cellWidth: 18 },
      4: { halign: "center", cellWidth: 12 },
      5: { halign: "right", cellWidth: 20 },
      6: { halign: "right", cellWidth: 18 },
      7: { halign: "right", cellWidth: 16 },
      8: { halign: "right", cellWidth: 18 },
      9: { halign: "right", cellWidth: 24 },
      10: { halign: "center", cellWidth: 22 },
      11: { halign: "center", cellWidth: 18 },
    },
    didParseCell: (data) => {
      if (data.section === "body" && data.column.index === 10) {
        const status = data.cell.raw;
        if (status === "DEFICIT") {
          data.cell.styles.textColor = [225, 29, 72]; // rose-600
          data.cell.styles.fontStyle = "bold";
        } else if (status === "UPOZORENJE") {
          data.cell.styles.textColor = [217, 119, 6]; // amber-600
          data.cell.styles.fontStyle = "bold";
        } else if (status === "VISAK") {
          data.cell.styles.textColor = [37, 99, 235]; // blue-600
        }
      }
    },
    margin: { left: 14, right: 14 },
  });

  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      cleanPdfText(`Stranica ${i} od ${pageCount} | Apex SQL-Logistika - Modul Zalihe`),
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 8,
      { align: "center" }
    );
  }

  doc.save(`${fileName}_${new Date().toISOString().slice(0, 10)}.pdf`);
}
