/**
 * Konfiguracija dobavljača i ugovorenih logističkih pravila za Pametno Naručivanje
 */
export const SUPPLIERS_CONFIG = [
  {
    dobavljacID: "10042",
    nazivDobavljaca: "Meggle BiH d.o.o. Bihać",
    kategorija: "Mliječni program",
    minimalniIznosNarudzbeKM: 12000,
    pragFrankoDostaveKM: 18000,
    ugovoreniLeadTimeDani: 2,
    daniIsporukeUSedmici: ["Ponedjeljak", "Srijeda", "Petak"],
  },
  {
    dobavljacID: "10105",
    nazivDobavljaca: "Violeta d.o.o. Grude",
    kategorija: "Higijena & Papir",
    minimalniIznosNarudzbeKM: 15000,
    pragFrankoDostaveKM: 25000,
    ugovoreniLeadTimeDani: 3,
    daniIsporukeUSedmici: ["Utorak", "Četvrtak"],
  },
  {
    dobavljacID: "10088",
    nazivDobavljaca: "Podravka d.o.o. Sarajevo",
    kategorija: "Prehrana & Delikates",
    minimalniIznosNarudzbeKM: 10000,
    pragFrankoDostaveKM: 16000,
    ugovoreniLeadTimeDani: 4,
    daniIsporukeUSedmici: ["Ponedjeljak", "Četvrtak"],
  },
  {
    dobavljacID: "10012",
    nazivDobavljaca: "Bimal d.d. Brčko",
    kategorija: "Ulje & Žitarice",
    minimalniIznosNarudzbeKM: 20000,
    pragFrankoDostaveKM: 30000,
    ugovoreniLeadTimeDani: 2,
    daniIsporukeUSedmici: ["Svaki radni dan"],
  },
  {
    dobavljacID: "10055",
    nazivDobavljaca: "Vispak d.d. Visoko",
    kategorija: "Kafa & Konditori",
    minimalniIznosNarudzbeKM: 8000,
    pragFrankoDostaveKM: 12000,
    ugovoreniLeadTimeDani: 3,
    daniIsporukeUSedmici: ["Utorak", "Petak"],
  },
];
