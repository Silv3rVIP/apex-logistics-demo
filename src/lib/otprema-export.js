import { toast } from "sonner";
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { cleanPdfText, formatNumberEU, formatPercentEU } from "@/lib/utils";
import { saveWorkbookAsFile, formatWorksheetCells } from "@/lib/export-core";

/**
 * Izvoz dispečerskih tura i stavki u Excel (.xlsx)
 */
export function exportRoutesToExcel({
  routes = [],
  summary = null,
  fileName = "Otprema_Rute_Plan",
}) {
  if (!routes || !routes.length) {
    toast.warning("Nema podataka za izvoz u Excel.");
    return;
  }

  const workbook = XLSX.utils.book_new();

  // 1. Zbirni sheet sa zaglavljima tura
  const routesData = routes.map((r, idx) => ({
    "R.Br.": idx + 1,
    "Broj Ture": r.turaID,
    "Datum": r.datum,
    "Polazni LDC": r.polaznoSkladisteNaziv || r.polaznoSkladisteID,
    "Vozilo (Reg.)": r.voziloRegistracija,
    "Tip Vozila": r.voziloTip,
    "Vozač": r.vozacImePrezime,
    "Kontakt Vozača": r.vozacTelefon || "",
    "Dodijeljena Rampa": r.rampaBroj || "-",
    "Planirani Utovar": r.vrijemeUtovaraPlan || "",
    "Planirani Polazak": r.vrijemePolaskaPlan || "",
    "Kapacitet (Pal)": r.kapacitetPaleta,
    "Utovareno (Pal)": r.ukupnoPaleta,
    "Iskorištenost Paleta (%)": Number(r.iskoristivostPaletaPct.toFixed(1)),
    "Maksimalna Nosivost (kg)": r.maksimalnaNosivostKg,
    "Ukupna Težina (kg)": r.ukupnaTezinaKg,
    "Iskorištenost Težine (%)": Number(r.iskoristivostTezinePct.toFixed(1)),
    "Status Ture": r.statusTure,
    "Kašnjenje (min)": r.kasnjenjeMinuta || 0,
    "Broj Istovara": r.stavke ? r.stavke.length : 0,
  }));

  const routesSheet = XLSX.utils.json_to_sheet(routesData);
  formatWorksheetCells(routesSheet);
  routesSheet["!cols"] = [
    { wch: 6 },  // R.Br
    { wch: 22 }, // Broj Ture
    { wch: 12 }, // Datum
    { wch: 22 }, // Polazni LDC
    { wch: 15 }, // Registracija
    { wch: 12 }, // Tip
    { wch: 24 }, // Vozač
    { wch: 16 }, // Telefon
    { wch: 16 }, // Rampa
    { wch: 16 }, // Utovar
    { wch: 16 }, // Polazak
    { wch: 14 }, // Kap. Pal
    { wch: 14 }, // Utov. Pal
    { wch: 20 }, // Iskor. Pal %
    { wch: 20 }, // Max Nosivost
    { wch: 18 }, // Ukupna Tezina
    { wch: 20 }, // Iskor. Tezine %
    { wch: 16 }, // Status
    { wch: 14 }, // Kašnjenje
    { wch: 14 }, // Broj Istovara
  ];
  XLSX.utils.book_append_sheet(workbook, routesSheet, "Ture - Zbirno");

  // 2. Detaljni sheet sa svim pojedinačnim istovarima po prodavnicama
  const stopsData = [];
  routes.forEach((r) => {
    if (r.stavke && r.stavke.length > 0) {
      r.stavke.forEach((st) => {
        stopsData.push({
          "Broj Ture": r.turaID,
          "Sekvenca": st.redoslijedIstovara,
          "Šifra MPJ": st.mpjID,
          "Naziv Prodavnice": st.mpjNaziv,
          "Grad": st.grad,
          "Broj Prenosnice (PL)": st.prenosnicaBroj,
          "Broj Paleta": st.brojPaleta,
          "Težina (kg)": st.tezinaKg,
          "Planirano Vrijeme (ETA)": st.vrijemeDolaskaPlan,
          "Stvarno Vrijeme": st.vrijemeDolaskaStvarno || "-",
          "Status Istovara": st.statusIstovara,
          "Vraćeno Paleta (Ambalaža)": st.potvrdaPoslovodje?.ambalazaPreuzetoPaleta ?? 0,
        });
      });
    }
  });

  if (stopsData.length > 0) {
    const stopsSheet = XLSX.utils.json_to_sheet(stopsData);
    formatWorksheetCells(stopsSheet);
    stopsSheet["!cols"] = [
      { wch: 22 }, // Broj Ture
      { wch: 10 }, // Sekvenca
      { wch: 12 }, // MPJ ID
      { wch: 35 }, // Naziv Prodavnice
      { wch: 18 }, // Grad
      { wch: 22 }, // Prenosnica
      { wch: 14 }, // Palete
      { wch: 14 }, // Tezina
      { wch: 22 }, // ETA
      { wch: 18 }, // Stvarno
      { wch: 18 }, // Status
      { wch: 24 }, // Vraćeno paleta
    ];
    XLSX.utils.book_append_sheet(workbook, stopsSheet, "Sekvence Istovara (MPJ)");
  }

  // 3. KPI Sažetak sheet
  if (summary) {
    const summaryData = [
      { "KPI Metrika": "Ukupno Planiranih Tura", "Vrijednost": summary.ukupnoTura },
      { "KPI Metrika": "Aktivnih Vozila na Cesti", "Vrijednost": summary.aktivnihVozila },
      { "KPI Metrika": "Prosječna Popunjenost Zapremine (Palete)", "Vrijednost": `${summary.prosjecnaPopunjenostPaletaPct}%` },
      { "KPI Metrika": "Prosječna Popunjenost Nosivosti (Težina)", "Vrijednost": `${summary.prosjecnaPopunjenostTezinePct}%` },
      { "KPI Metrika": "OTIF Indeks Tačnosti Isporuke", "Vrijednost": `${summary.otifIndeksPct}%` },
      { "KPI Metrika": "Broj Tura sa Kašnjenjem (>20 min)", "Vrijednost": summary.brojTuraSaKasnjenjem },
      { "KPI Metrika": "Ukupno Isporuka (Euro-paleta)", "Vrijednost": summary.ukupnoIsporucenoPaleta },
    ];
    const summarySheet = XLSX.utils.json_to_sheet(summaryData);
    summarySheet["!cols"] = [{ wch: 44 }, { wch: 25 }];
    XLSX.utils.book_append_sheet(workbook, summarySheet, "KPI Dispečerski Sažetak");
  }

  saveWorkbookAsFile(workbook, fileName);
}

/**
 * Izvoz službenog Dispečerskog putnog naloga u PDF formatu (.pdf)
 */
export function exportDispatchManifestPdf({
  route,
  routes = [],
  summary = null,
  fileName = "Dispecerski_Putni_Nalog",
}) {
  const targetRoutes = route ? [route] : routes.slice(0, 5);
  if (!targetRoutes || !targetRoutes.length) {
    toast.warning("Nema podataka za štampu tovarnog lista.");
    return;
  }

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();

  targetRoutes.forEach((r, pageIdx) => {
    if (pageIdx > 0) doc.addPage();

    // Zaglavlje
    doc.setFontSize(14);
    doc.setTextColor(30, 41, 59);
    doc.text(cleanPdfText("APEX d.o.o. TUZLA - DISPEČERSKI PUTNI NALOG"), 14, 15);

    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(cleanPdfText(`Tura: ${r.turaID} | Datum: ${r.datum} | Polazište: ${r.polaznoSkladisteNaziv}`), 14, 21);

    // Info kartica ture
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(14, 25, pageWidth - 28, 24, 2, 2, "F");

    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);

    doc.text(cleanPdfText(`Vozilo: ${r.voziloRegistracija} (${r.voziloTip})`), 18, 31);
    doc.text(cleanPdfText(`Vozač: ${r.vozacImePrezime} (${r.vozacTelefon || "N/A"})`), 18, 37);
    doc.text(cleanPdfText(`Dodijeljena Rampa: ${r.rampaBroj || "-"} | Utovar: ${r.vrijemeUtovaraPlan}h`), 18, 43);

    doc.text(cleanPdfText(`Popunjenost Paleta: ${r.ukupnoPaleta}/${r.kapacitetPaleta} (${r.iskoristivostPaletaPct}%)`), 110, 31);
    doc.text(cleanPdfText(`Bruto Težina: ${formatNumberEU(r.ukupnaTezinaKg)} kg (${r.iskoristivostTezinePct}%)`), 110, 37);
    doc.text(cleanPdfText(`Planirani Polazak: ${r.vrijemePolaskaPlan}h | Status: ${r.statusTure}`), 110, 43);

    // Tabela istovara po prodavnicama
    const tableRows = (r.stavke || []).map((st) => [
      st.redoslijedIstovara,
      cleanPdfText(`PJ ${st.mpjID} - ${st.mpjNaziv}`),
      cleanPdfText(st.grad),
      st.prenosnicaBroj,
      st.brojPaleta,
      formatNumberEU(st.tezinaKg),
      st.vrijemeDolaskaPlan,
      cleanPdfText(st.statusIstovara),
      "________",
    ]);

    autoTable(doc, {
      startY: 53,
      head: [[
        "R.Br",
        "Prodajno Mjesto (MPJ)",
        "Grad",
        "Prenosnica (PL)",
        "Palete",
        "Težina (kg)",
        "ETA",
        "Status",
        "Potpis",
      ]],
      body: tableRows,
      theme: "striped",
      headStyles: {
        fillColor: [30, 41, 59],
        textColor: [255, 255, 255],
        fontSize: 8,
        fontStyle: "bold",
        halign: "center",
      },
      styles: {
        fontSize: 7.5,
        cellPadding: 2,
        valign: "middle",
      },
      columnStyles: {
        0: { halign: "center", cellWidth: 10 },
        1: { halign: "left", cellWidth: 48 },
        2: { halign: "left", cellWidth: 24 },
        3: { halign: "center", cellWidth: 28 },
        4: { halign: "right", cellWidth: 14 },
        5: { halign: "right", cellWidth: 18 },
        6: { halign: "center", cellWidth: 14 },
        7: { halign: "center", cellWidth: 18 },
        8: { halign: "center", cellWidth: 14 },
      },
      margin: { left: 14, right: 14 },
    });

    // Sekcija za potpis dispečera i vozača
    const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 15 : 180;
    if (finalY < 260) {
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text(cleanPdfText("Potpis Dispečera: _______________________"), 18, finalY);
      doc.text(cleanPdfText("Potpis Vozača: _______________________"), 115, finalY);
    }
  });

  doc.save(`${fileName}_${new Date().toISOString().slice(0, 10)}.pdf`);
}
