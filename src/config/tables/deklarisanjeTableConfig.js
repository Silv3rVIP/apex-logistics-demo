/**
 * Konfiguracija bookmarka i kolona za stranicu Deklarisanje
 */
export const DEKLARISANJE_BOOKMARKS = [
  { id: "uposlenik", label: "UPOSLENIK (DEKLARANT)" },
  { id: "grupovodja", label: "GRUPOVOĐA" },
  { id: "lokacija", label: "LOKACIJA DEKLARISANJA" },
  { id: "grupe", label: "GRUPE ARTIKALA (GR. 1-9)" },
  { id: "data", label: "DETALJNI DATA ZAPISI" },
];

export const DEFAULT_COLUMNS_DEKLARISANJE = [
  { key: "Frekvencija", label: "Frekvencija", format: "integer", align: "right", width: "w-24" },
  { key: "Kolicina", label: "Količina (kom)", format: "integer", align: "right", width: "w-28" },
  { key: "VrijemeMin", label: "Vrijeme (min)", format: "integer", align: "right", width: "w-28" },
  { key: "KomH", label: "kom/h", format: "integer", align: "right", width: "w-24" },
  { key: "Kompleksnost", label: "Kompleksnost", format: "integer", align: "right", width: "w-28" },
  { key: "Ucinak", label: "Učinak", format: "barPercent", align: "right", width: "w-24" },
  { key: "VrijednostPlus", label: "Vrijednost +", format: "currency", align: "right", width: "w-28" },
  { key: "VrijednostMinus", label: "Vrijednost -", format: "currency", align: "right", width: "w-28" },
  { key: "VrijednostTotal", label: "TOTAL (KM)", format: "currency", align: "right", width: "w-32" },
];

export const EXTRA_COLUMNS_DEKLARISANJE = [
  { key: "Datum", label: "Datum", format: "date", align: "center", width: "w-28", defaultVisible: false },
  { key: "Lokacija Deklarisanja", label: "Lokacija Deklarisanja", format: "string", align: "left", width: "w-36", defaultVisible: false },
  { key: "Grupovođa", label: "Grupovođa", format: "string", align: "left", width: "w-36", defaultVisible: false },
  { key: "Deklarant", label: "Deklarant", format: "string", align: "left", width: "w-36", defaultVisible: false },
  { key: "Angažman", label: "Angažman", format: "string", align: "center", width: "w-28", defaultVisible: false },
  { key: "Artikal", label: "Šifra Artikla", format: "string", align: "center", width: "w-24", defaultVisible: false },
  { key: "Šifra - Naziv Artikla", label: "Šifra - Naziv Artikla", format: "string", align: "left", width: "w-64", defaultVisible: false },
  { key: "Atribut 1", label: "Atribut 1", format: "string", align: "left", width: "w-28", defaultVisible: false },
  { key: "Atribut 2", label: "Atribut 2", format: "string", align: "left", width: "w-28", defaultVisible: false },
  { key: "Atribut 3", label: "Atribut 3", format: "string", align: "left", width: "w-28", defaultVisible: false },
  { key: "Vrijeme početka", label: "Vrijeme početka", format: "time", align: "center", width: "w-28", defaultVisible: false },
  { key: "Vrijeme završetka", label: "Vrijeme završetka", format: "time", align: "center", width: "w-28", defaultVisible: false },
  { key: "Utrošeno vrijeme (min)", label: "Utrošeno vrijeme (min)", format: "integer", align: "right", width: "w-28", defaultVisible: false },
  { key: "Očekivani kom/h", label: "Očekivani kom/h", format: "integer", align: "right", width: "w-28", defaultVisible: false },
  { key: "Šifra Grupe", label: "Šifra Grupe", format: "string", align: "center", width: "w-24", defaultVisible: false },
  { key: "Gr.1", label: "Gr. 1", format: "integer", align: "right", width: "w-20", defaultVisible: false },
  { key: "Gr.3", label: "Gr. 3", format: "integer", align: "right", width: "w-20", defaultVisible: false },
  { key: "Gr.5", label: "Gr. 5", format: "integer", align: "right", width: "w-20", defaultVisible: false },
  { key: "Gr.7", label: "Gr. 7", format: "integer", align: "right", width: "w-20", defaultVisible: false },
  { key: "Gr.9", label: "Gr. 9", format: "integer", align: "right", width: "w-20", defaultVisible: false },
  { key: "kom/h (Artikal)", label: "kom/h (Artikal)", format: "integer", align: "right", width: "w-28", defaultVisible: false },
  { key: "Freq (Artikal)", label: "Frekvencija Artikla", format: "integer", align: "right", width: "w-28", defaultVisible: false },
  { key: "Validate Data", label: "Validacija Podataka", format: "string", align: "center", width: "w-28", defaultVisible: false },
];

export const COLUMNS_DEKLARISANJE = [
  ...DEFAULT_COLUMNS_DEKLARISANJE,
  ...EXTRA_COLUMNS_DEKLARISANJE,
];

export const DEFAULT_HIDDEN_COLUMN_KEYS_DEKLARISANJE = EXTRA_COLUMNS_DEKLARISANJE.map(
  (c) => c.key || c.id
);
