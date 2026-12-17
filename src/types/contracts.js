/**
 * Centralni ugovori o podacima i JSDoc tipovi za SQL-Logistika aplikaciju
 * 
 * Ovaj fajl služi kao "Source of Truth" za strukture podataka, objekte tabela,
 * API odgovore i filtere. Omogućava AI asistentima i razvojnom okruženju
 * 100% preciznost bez uvođenja TypeScript zavisnosti ili hibridnih konfiguracija.
 */

// ============================================================================
// 1. API I MREŽNI UGOVORI (NETWORK & API ENVELOPES)
// ============================================================================

/**
 * Standardni odgovor analitičkog API endpointa u punom JSON formatu
 * @typedef {Object} ApiResponse
 * @property {boolean} success - Status uspješnosti obrade
 * @property {Array<Object>} [data] - Niz entiteta / redova
 * @property {number} [total] - Ukupan broj redova na serveru (prije paginacije)
 * @property {Object} [summary] - Agregirani KPI pokazatelji na dataset nivou
 * @property {string} [error] - Opis greške u slučaju neuspjeha
 * @property {number} [cachedAt] - Timestamp keširanja (ms)
 */

/**
 * Optimizovani kolonski format (Sub-2MB SLA putem tabular-pack.js)
 * @typedef {Object} TabularPackedResponse
 * @property {string[]} columns - Nazivi kolona [col1, col2, ...]
 * @property {Array<Array<any>>} rows - Vrijednosti po redovima [[val1, val2], ...]
 * @property {number} totalCount - Ukupan broj redova
 * @property {Object} [meta] - Dodatni metapodaci i agregacije
 */

// ============================================================================
// 2. KONFIGURACIJA TABELA (TABLE COLUMN DEFINITION CONTRACT)
// ============================================================================

/**
 * Definicija jedne kolone u DataTable komponenti (web/src/config/tables/)
 * @typedef {Object} TableColumnConfig
 * @property {string} id - Jedinstveni identifikator kolone
 * @property {string} key - Ključ polja u objektu reda (accessor)
 * @property {string} header - Puni tekst zaglavlja kolone
 * @property {string} [label] - Alternativni naziv za meni izbora kolona
 * @property {string} [shortLabel] - Skraćeni naziv za mobilni prikaz
 * @property {string} [group] - ID super-header grupe kojoj kolona pripada
 * @property {number} [width] - Preporučena širina u pikselima
 * @property {number} [minWidth] - Minimalna širina u pikselima
 * @property {"left" | "center" | "right"} [align] - Horizontalno poravnanje ćelije
 * @property {boolean} [sortable] - Da li je kolona sortirajuća
 * @property {boolean} [defaultVisible] - Da li je kolona vidljiva pri inicijalnom učitavanju
 * @property {function(Object): React.ReactNode} [render] - Prilagođena render funkcija ćelije
 * @property {function(Object[]): React.ReactNode} [summaryRenderer] - Render funkcija za footer / total
 */

/**
 * Super-header grupa za dvonivojska zaglavlja
 * @typedef {Object} TableHeaderGroup
 * @property {string} id - Jedinstveni identifikator grupe
 * @property {string} label - Tekst prikaza super-zaglavlja
 * @property {number} colSpan - Broj pod-kolona koje grupa obuhvata
 * @property {string} [className] - Tailwind CSS klase za stilizaciju zaglavlja
 */

// ============================================================================
// 3. LOGISTIČKI DOMENSKI ENTITETI (CORE LOGISTICS DATA ROWS)
// ============================================================================

/**
 * Red u matrici CD-Artikala (/cd-artikli)
 * @typedef {Object} CdArtikalRow
 * @property {string} ArtikalSifra - Šifra artikla
 * @property {string} ArtikalNaziv - Puni naziv artikla
 * @property {string} [Barkod] - EAN barkod artikla
 * @property {string} [DobavljacSifra] - Šifra dobavljača (npr. '433000049')
 * @property {string} [DobavljacNaziv] - Puni naziv dobavljača
 * @property {string} [WmsZona] - Logistička zona skladišta (A, B, C, N, H...)
 * @property {number} [KOL_TP] - Količina u transportnom paketu
 * @property {number} [KOL_PAL] - Količina na paleti
 * @property {number} [ZalihaCD] - Trenutna zaliha u centralnom distributivnom centru
 * @property {number} [Izlaz365d] - Puni 365-dnevni izlaz sa CD-a
 * @property {number} [MPC] - Maloprodajna cijena (sa PDV-om)
 * @property {number} [VPC] - Veleprodajna cijena
 * @property {number} [PrKol] - Predložena količina za narudžbu (zaokruženo)
 * @property {number} [PrPak] - Predloženi transportni paketi (PrKol / KOL_TP, zaokruženo)
 */

/**
 * Red u Cross-Docking / CDIS analitici (/cdis)
 * @typedef {Object} CdisRow
 * @property {string} BrojNaloga - Broj logističkog naloga / otpremnice
 * @property {string} SifraPartnera - Šifra dobavljača ili kupca
 * @property {string} NazivPartnera - Naziv poslovnog partnera
 * @property {string} DatumNaloga - Datum kreiranja (YYYY-MM-DD)
 * @property {string} StatusNaloga - Status (npr. 'Aktivno', 'Isporučeno', 'U pripremi')
 * @property {number} NabavnaVrijednost - Nabavna vrijednost u KM
 * @property {number} ProdajnaVrijednost - Prodajna vrijednost u KM
 * @property {number} BrojStavki - Broj artikala na nalogu
 * @property {number} TezinaKg - Ukupna težina pošiljke
 * @property {number} ZapreminaM3 - Ukupna zapremina pošiljke
 */

/**
 * Red u praćenju otprema i ruta (/otp)
 * @typedef {Object} OtpRow
 * @property {string} BrojTure - Broj otpremne ture / naloga
 * @property {string} RegistracijaVozila - Registarska oznaka kamiona
 * @property {string} VozacIme - Ime i prezime vozača
 * @property {number} StatusVozila - Status šifra (npr. 80 = aktivno/isporučeno)
 * @property {string} PocetakDostave - Datum/vrijeme polaska
 * @property {string} Destinacija - Odredišna poslovnica / grad
 * @property {number} BrojPaleta - Ukupan broj paleta
 * @property {number} ProcenatIskoristenosti - Procenat popunjenosti tovarnog prostora
 */

// ============================================================================
// 4. STANJE FILTERA I DIJELJENJE URL-A (SHAREABLE FILTER STATE)
// ============================================================================

/**
 * Standardno stanje filtera na analitičkim stranicama
 * @typedef {Object} FilterState
 * @property {string} dateFrom - Početni datum formata YYYY-MM-DD (12 mjeseci unazad)
 * @property {string} dateTo - Krajnji datum formata YYYY-MM-DD
 * @property {string} searchQuery - Tekstualni upit pretrage (min 250ms debounce)
 * @property {string} [activeTab] - Aktivni tab pregleda (npr. 'aktivno', 'arhiva')
 * @property {string[]} [selectedZones] - Izabrane logističke zone (npr. ['B', 'C'])
 * @property {string[]} [excludedZones] - Isključene zone (po defaultu: ['A', 'N', 'OB', 'OTP-T'])
 * @property {"NV" | "Kol"} [valueMode] - Prikaz u nabavnoj vrijednosti (NV) ili količinama (Kol)
 */

export const CONTRACTS_VERSION = "1.0.0";
