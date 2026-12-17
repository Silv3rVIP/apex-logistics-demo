/**
 * Konfiguracija kolona i grupisanih zaglavlja za modul VIP KO
 */
export const DEFAULT_COLUMNS_VIP_KO = [
  { key: "VisakKg", label: "Višak (kg)", format: "weight", align: "right", width: "w-28", highlightPositive: true },
  { key: "ManjakKg", label: "Manjak (kg)", format: "weight", align: "right", width: "w-28", highlightNegative: true },
  { key: "KoKg", label: "KO (kg)", format: "weight", align: "right", width: "w-28" },
  { key: "VisakManjakKM", label: "Višak+Manjak (NV)", format: "currency", align: "right", width: "w-36" },
  { key: "KreiranKO", label: "Kreiran KO (NV)", format: "currency", align: "right", width: "w-32" },
  { key: "UplacenoKM", label: "Uplaćeno (KM)", format: "currency", align: "right", width: "w-32" },
  { key: "RazlikaKM", label: "Razlika (KM)", format: "currency", align: "right", width: "w-32", highlightNegative: true, highlightPositive: true },
];

export const EXTRA_COLUMNS_VIP_KO = [
  { key: "Broj KALK", label: "Broj KALK", format: "string", align: "center", width: "w-28", defaultVisible: false },
  { key: "Datum KALK", label: "Datum KALK", format: "date", align: "center", width: "w-28", defaultVisible: false },
  { key: "Tip KALK", label: "Tip KALK", format: "string", align: "center", width: "w-28", defaultVisible: false },
  { key: "Konto KALK", label: "Konto KALK", format: "string", align: "center", width: "w-24", defaultVisible: false },
  { key: "VPJ", label: "VPJ", format: "string", align: "center", width: "w-20", defaultVisible: false },
  { key: "Šifra - Naziv VPJ", label: "Šifra - Naziv VPJ", format: "string", align: "left", width: "w-44", defaultVisible: false },
  { key: "DobavljačID", label: "Dobavljač ID", format: "string", align: "center", width: "w-24", defaultVisible: false },
  { key: "Šifra - Naziv Dobavljača", label: "Dobavljač", format: "string", align: "left", width: "w-56", defaultVisible: false },
  { key: "Stavka", label: "Stavka", format: "integer", align: "right", width: "w-20", defaultVisible: false },
  { key: "Artikal", label: "Šifra Artikla", format: "string", align: "center", width: "w-24", defaultVisible: false },
  { key: "Šifra - Naziv Artikla", label: "Naziv Artikla", format: "string", align: "left", width: "w-64", defaultVisible: false },
  { key: "GrupaID", label: "Grupa", format: "string", align: "center", width: "w-20", defaultVisible: false },
  { key: "Status KO", label: "Status KO", format: "string", align: "center", width: "w-28", defaultVisible: false },
  { key: "Količina KALK", label: "Količina KALK", format: "weight", align: "right", width: "w-28", defaultVisible: false },
  { key: "Fakt. cijena KALK", label: "Fakt. cijena (KM)", format: "currency", align: "right", width: "w-28", defaultVisible: false },
  { key: "Količina+ KALK", label: "Količina + (kg)", format: "weight", align: "right", width: "w-28", defaultVisible: false },
  { key: "Iznos+ KALK", label: "Iznos + (KM)", format: "currency", align: "right", width: "w-28", defaultVisible: false },
  { key: "Napomena KALK", label: "Napomena", format: "string", align: "left", width: "w-48", defaultVisible: false },
  { key: "Broj KO", label: "Broj KO", format: "string", align: "center", width: "w-28", defaultVisible: false },
  { key: "Datum KO", label: "Datum KO", format: "date", align: "center", width: "w-28", defaultVisible: false },
  { key: "Tip KO", label: "Tip KO", format: "string", align: "center", width: "w-24", defaultVisible: false },
  { key: "Opis KO", label: "Opis KO", format: "string", align: "left", width: "w-48", defaultVisible: false },
  { key: "Konto KO", label: "Konto KO", format: "string", align: "center", width: "w-24", defaultVisible: false },
  { key: "Cijena KO", label: "Cijena KO (KM)", format: "currency", align: "right", width: "w-28", defaultVisible: false },
  { key: "Razlika Traženo-Uplaćeno (KM)", label: "Razlika Traženo-Uplaćeno (KM)", format: "currency", align: "right", width: "w-36", defaultVisible: false },
];

export const COLUMNS_VIP_KO = [
  ...DEFAULT_COLUMNS_VIP_KO,
  ...EXTRA_COLUMNS_VIP_KO,
];

export const DEFAULT_HIDDEN_COLUMN_KEYS_VIP_KO = EXTRA_COLUMNS_VIP_KO.map(
  (c) => c.key || c.id
);

export const VIP_KO_HEADER_GROUPS = [
  { label: "Količinska Odstupanja (Masa)", colSpan: 3 },
  { label: "Finansijska Vrijednost & Poravnanje (NV & KM)", colSpan: 4 },
];
