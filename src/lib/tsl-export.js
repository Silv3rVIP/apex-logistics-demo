import * as XLSX from "xlsx";
import { autoFitColumns, saveWorkbookAsFile } from "./export-core";

/**
 * Eksportuje TSL podatke u strukturirani Excel sa više sheetova
 */
export function exportTslToExcel({ summary, drivers, vehicles, deliveries, dateFrom, dateTo }) {
  const wb = XLSX.utils.book_new();

  // 1. Sheet: Rezime (KPI)
  if (summary) {
    const summaryRows = [
      { Metrika: "Ukupno Tovarnih Naloga (TL)", Vrijednost: summary.ukupnoTovarnih },
      { Metrika: "Ukupno Isporuka (PL)", Vrijednost: summary.ukupnoIsporuka },
      { Metrika: "Isporučeno Paleta", Vrijednost: summary.isporucenoPaleta },
      { Metrika: "Pređeni Kilometri", Vrijednost: summary.predeniKm },
      { Metrika: "Raspoloživi Kapacitet (Palete)", Vrijednost: summary.raspoloziviKapacitet },
      { Metrika: "Iskorištenost Tovarnog Prostora (Load %)", Vrijednost: `${summary.loadCapacityPercent}%` },
      { Metrika: "Utrošeno Goriva (Litara)", Vrijednost: summary.utrosenoGoriva },
      { Metrika: "Troškovi Prevoza (KM)", Vrijednost: summary.troskoviPrevoza },
      { Metrika: "Troškovi Vozača (KM)", Vrijednost: summary.troskoviVozaca },
      { Metrika: "Aktivna Vozila", Vrijednost: summary.aktivnaVozila },
      { Metrika: "Aktivni Vozači", Vrijednost: summary.aktivniVozaci },
      { Metrika: "Aktivni Prevoznici", Vrijednost: summary.aktivniPrevoznici },
      { Metrika: "Prosječno Čekanje Transporta (min)", Vrijednost: summary.avgCekanjeMin },
      { Metrika: "Prosječno Trajanje Utovara (min)", Vrijednost: summary.avgUtovarMin },
      { Metrika: "Prosječno Trajanje Dostave (min)", Vrijednost: summary.avgDostavaMin },
    ];
    const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
    wsSummary["!cols"] = autoFitColumns(summaryRows);
    XLSX.utils.book_append_sheet(wb, wsSummary, "Rezime KPI");
  }

  // 2. Sheet: Vozači i Prevoznici
  if (drivers && drivers.length) {
    const driverRows = drivers.map((d) => ({
      "Ime Vozača": d.imeVozaca,
      "Prevoznik": d.prevoznik,
      "Broj TL": d.brojTl,
      "Ukupno Isporuka": d.ukupnoIsporuka,
      "Isporučeno Paleta": d.totalP,
      "Load Capacity %": `${d.loadCapacityPercent}%`,
      "Pređeni km": d.predeniKm,
    }));
    const wsDrivers = XLSX.utils.json_to_sheet(driverRows);
    wsDrivers["!cols"] = autoFitColumns(driverRows);
    XLSX.utils.book_append_sheet(wb, wsDrivers, "Vozači i Prevoznici");
  }

  // 3. Sheet: Vozila
  if (vehicles && vehicles.length) {
    const vehicleRows = vehicles.map((v) => ({
      "Registracija": v.vozilo,
      "Tip Vozila": v.tipVozila,
      "Tovarni Prostor": v.tovarniProstor,
      "Broj TL": v.brojTl,
      "Pređeni km": v.predeniKm,
      "Load Capacity %": `${v.loadCapacityPercent}%`,
      "Isporučeno Paleta": v.totalP,
    }));
    const wsVehicles = XLSX.utils.json_to_sheet(vehicleRows);
    wsVehicles["!cols"] = autoFitColumns(vehicleRows);
    XLSX.utils.book_append_sheet(wb, wsVehicles, "Vozila");
  }

  // 4. Sheet: Tovarni Listovi (TL Ture)
  if (deliveries && deliveries.length) {
    const deliveryRows = deliveries.map((r) => ({
      "Broj TL (Tura)": r.brojTl,
      "Datum TL": r.datumTl,
      "Status Ture": r.statusIsporuke,
      "Vozač": r.vozac,
      "Prevoznik": r.prevoznik,
      "Vozilo / Prikolica": r.voziloPrikolica,
      "Dispečer": r.dispecer,
      "Polazno Skladište (VPJ)": r.vpj,
      "Broj Odredišta (MPJ)": r.brojMpj || 1,
      "Broj PL (Prijemnih listova)": r.brojPl || r.stavkePL?.length || 1,
      "Ukupno Paleta (TotalP)": r.totalP,
      "Kapacitet Kamiona": r.kapacitetVP,
      "Popunjenost %": `${r.loadCapacityPercent}%`,
      "Pređeni km": r.predeniKm ?? "-",
      "Utrošeno Goriva (L)": r.utrosenoGoriva ?? "-",
      "Troškovi Vozača (KM)": r.troskoviVozaca ?? "-",
      "Čekanje na rampi (min)": r.cekanjeMin ?? "-",
      "Trajanje utovara (min)": r.utovarMin ?? "-",
      "Trajanje dostave (min)": r.dostavaMin ?? "-",
    }));
    const wsDeliveries = XLSX.utils.json_to_sheet(deliveryRows);
    wsDeliveries["!cols"] = autoFitColumns(deliveryRows);
    XLSX.utils.book_append_sheet(wb, wsDeliveries, "Tovarni Listovi (TL)");

    // 5. Sheet: Prijemni Listovi (PL) u turama
    const allPlRows = [];
    deliveries.forEach((tl) => {
      (tl.stavkePL || []).forEach((pl, idx) => {
        allPlRows.push({
          "Broj TL": tl.brojTl,
          "Datum TL": tl.datumTl,
          "Vozač": tl.vozac,
          "Vozilo": tl.regVozila || tl.voziloPrikolica,
          "Stavka #": idx + 1,
          "Broj PL (Prijemni list)": pl.brojPl,
          "Temeljnica PL": pl.temeljnicaPl || "-",
          "Odredišna PJ (MPJ)": pl.mpj,
          "Polazno Skladište (VPJ)": pl.vpj,
          "Palete (TotalP)": pl.totalP,
          "Status PL": pl.status,
        });
      });
    });

    if (allPlRows.length > 0) {
      const wsPl = XLSX.utils.json_to_sheet(allPlRows);
      wsPl["!cols"] = autoFitColumns(allPlRows);
      XLSX.utils.book_append_sheet(wb, wsPl, "Prijemni Listovi (PL)");
    }
  }

  const fileName = `TSL (${dateFrom || "2026"} - ${dateTo || "Danas"}).xlsx`;
  saveWorkbookAsFile(wb, fileName);
}
