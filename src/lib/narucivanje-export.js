import { toast } from "sonner";
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { cleanPdfText, formatNumberEU, formatKM } from "@/lib/utils";
import { saveWorkbookAsFile, formatWorksheetCells } from "@/lib/export-core";

/**
 * Izvoz specifikacije narudžbe u formatirani Excel (.xlsx)
 */
export function exportPurchaseOrderToExcel({
  dobavljac,
  items = [],
  summary = null,
  horizont = 14,
  roundMode = "paket",
  fileName = "Narudzbenica_Specifikacija",
}) {
  if (!items || !items.length) {
    toast.warning("Nema stavki za izvoz u Excel.");
    return;
  }

  const workbook = XLSX.utils.book_new();

  // Filtriraj samo stavke koje se stvarno naručuju (količina > 0)
  const orderItems = items.filter((it) => (it.korigovanaKolicinaKom || 0) > 0);
  const itemsToExport = orderItems.length > 0 ? orderItems : items;

  // 1. Sheet sa stavkama narudžbenice
  const exportData = itemsToExport.map((item, idx) => ({
    "R.Br.": idx + 1,
    "Šifra": item.artikal,
    "Naziv Artikla": item.nazivArtikla,
    "Barkod": item.barCode || "",
    "Kom/Paket": item.komadaUPaketu || 1,
    "Kom/Paleta": item.komadaUPaleti || 1,
    "Zaliha LDC": Number(item.trenutnaZalihaLDC || 0),
    "Dnevna Prodaja": Number(item.prosjecnaDnevnaProdaja || 0),
    "DOS (Dani)": Number(item.dosTrenutni || 0),
    "Datum Deficita": item.predikcijaDeficitaDatum || "-",
    "Naručeno (Kom)": Number(item.korigovanaKolicinaKom || 0),
    "Broj Paketa": Number(item.brojPaketa || 0),
    "Broj Paleta": Number(item.brojPaleta || 0),
    "Bruto Težina (kg)": Number(item.brutoMasaKg || 0),
    "Nabavna Cijena (KM)": Number(item.nabavnaCijenaKM || 0),
    "Ukupan Iznos (KM)": Number(item.ukupnaVrijednostKM || 0),
    "Status Hitnosti": item.statusHitnosti || "POTREBNO",
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  formatWorksheetCells(worksheet);
  worksheet["!cols"] = [
    { wch: 6 },  // R.Br
    { wch: 10 }, // Šifra
    { wch: 38 }, // Naziv
    { wch: 15 }, // Barkod
    { wch: 12 }, // Kom/Pak
    { wch: 12 }, // Kom/Pal
    { wch: 14 }, // Zaliha
    { wch: 15 }, // Dnevna
    { wch: 12 }, // DOS
    { wch: 15 }, // Datum Deficita
    { wch: 16 }, // Naručeno Kom
    { wch: 14 }, // Broj Paketa
    { wch: 14 }, // Broj Paleta
    { wch: 16 }, // Bruto Tezina
    { wch: 18 }, // Nabavna Cijena
    { wch: 18 }, // Ukupan Iznos
    { wch: 16 }, // Status
  ];
  XLSX.utils.book_append_sheet(workbook, worksheet, "Stavke Narudžbenice");

  // 2. Sheet sa podacima o dobavljaču i parametrima narudžbe
  if (dobavljac || summary) {
    const infoData = [
      { "Parametar": "Dobavljač", "Vrijednost": dobavljac?.nazivDobavljaca || "N/A" },
      { "Parametar": "Šifra Dobavljača", "Vrijednost": dobavljac?.dobavljacID || "-" },
      { "Parametar": "Ugovoreni Lead Time", "Vrijednost": `${dobavljac?.ugovoreniLeadTimeDani || 3} dana` },
      { "Parametar": "Minimalni Iznos Narudžbe (MOQ)", "Vrijednost": formatKM(dobavljac?.minimalniIznosNarudzbeKM || 0) },
      { "Parametar": "Prag za Franko Dostavu", "Vrijednost": formatKM(dobavljac?.pragFrankoDostaveKM || 0) },
      { "Parametar": "Dani Isporuke u Sedmici", "Vrijednost": dobavljac?.daniIsporukeUSedmici?.join(", ") || "Svaki radni dan" },
      { "Parametar": "Horizont Pokrivenosti", "Vrijednost": `${horizont} dana` },
      { "Parametar": "Režim Zaokruživanja", "Vrijednost": roundMode.toUpperCase() },
      { "Parametar": "Ukupna Vrijednost Narudžbe", "Vrijednost": formatKM(summary?.ukupnaVrijednostKM || 0, 2) },
      { "Parametar": "Ukupno Euro-Paleta", "Vrijednost": `${summary?.ukupnoEuroPaleta || 0} pal.` },
      { "Parametar": "Ukupna Bruto Težina", "Vrijednost": `${summary?.ukupnaTezinaTona || 0} tona` },
      { "Parametar": "Popunjenost Šlepera (FTL %)", "Vrijednost": `${summary?.ftlPopunjenostPct || 0}%` },
    ];
    const infoSheet = XLSX.utils.json_to_sheet(infoData);
    infoSheet["!cols"] = [{ wch: 35 }, { wch: 35 }];
    XLSX.utils.book_append_sheet(workbook, infoSheet, "Pravila & KPI Sažetak");
  }

  saveWorkbookAsFile(workbook, fileName);
}

/**
 * Generisanje zvanične PDF narudžbenice za slanje dobavljaču
 */
export function exportPurchaseOrderPdf({
  orderNumber = "NAR-2026-10-0982",
  dobavljac,
  items = [],
  summary = null,
  horizont = 14,
  fileName = "Narudzbenica_APEX",
}) {
  const orderItems = items.filter((it) => (it.korigovanaKolicinaKom || 0) > 0);
  if (!orderItems || !orderItems.length) {
    toast.warning("Nema odabranih stavki za narudžbu (količina mora biti veća od 0).");
    return;
  }

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();

  // Zaglavlje Apex Retail d.o.o.
  doc.setFontSize(14);
  doc.setTextColor(30, 41, 59);
  doc.text(cleanPdfText("APEX d.o.o. TUZLA - NARUDŽBENICA ROBE"), 14, 15);

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(
    cleanPdfText(`Broj narudžbenice: ${orderNumber} | Datum: ${new Date().toLocaleDateString("bs-BA")}`),
    14,
    21
  );

  // Kartica kupac i dobavljač
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 25, pageWidth - 28, 26, 2, 2, "F");

  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);

  // Kupac (Lijevo)
  doc.text(cleanPdfText("Kupac: APEX d.o.o. Export-Import Tuzla"), 18, 31);
  doc.text(cleanPdfText("Adresa: Industrijska zona Sjever b.b., 75000 Tuzla"), 18, 36);
  doc.text(cleanPdfText("ID broj: 4209314440003 | PDV: 209314440003"), 18, 41);
  doc.text(cleanPdfText("Isporuka: Centralni LDC Tuzla (Skladište 1050)"), 18, 46);

  // Dobavljač (Desno)
  doc.text(cleanPdfText(`Dobavljač: ${dobavljac?.nazivDobavljaca || "N/A"}`), 110, 31);
  doc.text(cleanPdfText(`Šifra partnera: ${dobavljac?.dobavljacID || "-"}`), 110, 36);
  doc.text(cleanPdfText(`Ugovoreni rok isporuke: ${dobavljac?.ugovoreniLeadTimeDani || 3} dana`), 110, 41);
  doc.text(cleanPdfText(`Horizont pokrivenosti: ${horizont} dana`), 110, 46);

  // Tabela stavki
  const tableRows = orderItems.map((it, idx) => [
    idx + 1,
    it.artikal,
    cleanPdfText(it.nazivArtikla?.substring(0, 34) || ""),
    it.barCode || "-",
    `${it.komadaUPaketu || 1} kom`,
    formatNumberEU(it.korigovanaKolicinaKom),
    it.brojPaketa || 0,
    it.brojPaleta || 0,
    formatKM(it.nabavnaCijenaKM, 2),
    formatKM(it.ukupnaVrijednostKM, 2),
  ]);

  autoTable(doc, {
    startY: 55,
    head: [[
      "R.B",
      "Šifra",
      "Naziv Artikla",
      "Barkod",
      "Pakov.",
      "Količina",
      "Paketa",
      "Paleta",
      "Cijena",
      "Iznos (KM)",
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
      cellPadding: 1.8,
      valign: "middle",
    },
    columnStyles: {
      0: { halign: "center", cellWidth: 8 },
      1: { halign: "center", cellWidth: 14 },
      2: { halign: "left", cellWidth: 50 },
      3: { halign: "center", cellWidth: 22 },
      4: { halign: "center", cellWidth: 14 },
      5: { halign: "right", cellWidth: 18 },
      6: { halign: "right", cellWidth: 14 },
      7: { halign: "right", cellWidth: 14 },
      8: { halign: "right", cellWidth: 14 },
      9: { halign: "right", cellWidth: 20 },
    },
    margin: { left: 14, right: 14 },
  });

  // Rekapitulacija narudžbe
  const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 8 : 200;
  if (finalY < 250) {
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(pageWidth - 95, finalY, 81, 26, 2, 2, "F");

    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(cleanPdfText(`Ukupno stavki: ${orderItems.length} artikala`), pageWidth - 90, finalY + 6);
    doc.text(cleanPdfText(`Ukupno paleta: ${summary?.ukupnoEuroPaleta || 0} euro-paleta`), pageWidth - 90, finalY + 11);
    doc.text(cleanPdfText(`Bruto masa: ${summary?.ukupnaTezinaTona || 0} tona`), pageWidth - 90, finalY + 16);

    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    doc.setFont(undefined, "bold");
    doc.text(cleanPdfText(`ZA PLATITI: ${formatKM(summary?.ukupnaVrijednostKM || 0, 2)}`), pageWidth - 90, finalY + 22);

    // Potpisi
    doc.setFont(undefined, "normal");
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(cleanPdfText("Naručio (Nabavna služba): _____________________"), 18, finalY + 22);
  }

  doc.save(`${fileName}_${orderNumber}.pdf`);
}
