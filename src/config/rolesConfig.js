/**
 * Konfiguracija Uloga i Sistemskih Modula za RBAC Matricu Permisija
 */

export const AVAILABLE_ROLES = [
  {
    id: "superadmin",
    name: "Super Administrator",
    badgeColor: "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/30",
    description: "Puni pristup: Upravljanje korisnicima, ulogama, SQL sinhronizaciji, audit logovima i konfiguraciji.",
    isImmutable: true, // Superadmin uvijek ima sve permisije
  },
  {
    id: "admin",
    name: "Administrator",
    badgeColor: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30",
    description: "Administracija podataka, verifikacija izvještaja, slanje Teams obavijesti i nadzor tablica.",
  },
  {
    id: "voditelj",
    name: "Voditelj Skladišta",
    badgeColor: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    description: "Upravljanje zonama P/S/V/Z, rampama, rasporedom radnika i operativnim nalozima.",
  },
  {
    id: "dispecer",
    name: "Dispečer / Kontrolor",
    badgeColor: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30",
    description: "Evidencija prijema, VIP kontrola 402, obrada zapisnika i dodjela rampi.",
  },
  {
    id: "viewer",
    name: "Preglednik (Read-Only)",
    badgeColor: "bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/30",
    description: "Pregled KPI analitike, grafikona i mapa bez mogućnosti izmjene podataka.",
  },
];

export const SYSTEM_MODULES = [
  {
    id: "overview",
    name: "Executive Pregled",
    path: "/",
    category: "Analitika & KPI",
    description: "Glavna kontrolna tabla sa agregiranim prihodima, maržama i KPI metrikama.",
  },
  {
    id: "prodaja_pulse",
    name: "Dnevni Puls & OOS",
    path: "/prodaja-pulse",
    category: "Analitika & KPI",
    description: "Dnevni promet na kasama, detekcija praznih polica (2+ dana) i svježi program.",
  },
  {
    id: "wms",
    name: "WMS Operacije & Norme",
    path: "/wms",
    category: "Skladište & Zalihe",
    description: "4-kvadrantna analiza skladišnih tokova, komisioniranje, rute, rampe i norme.",
  },
  {
    id: "dead_stock",
    name: "Mrtve Zalihe (Dead Stock)",
    path: "/dead-stock",
    category: "Skladište & Zalihe",
    description: "Analiza zaliha bez kretanja (60+/90+ dana) i prijedlozi oslobađanja kapitala.",
  },
  {
    id: "tsl",
    name: "TSL Analitika",
    path: "/tsl",
    category: "Dostava & Transport",
    description: "Transport Service Level, tovarni nalozi, popunjenost kamiona i uska grla.",
  },
  {
    id: "cost_to_serve",
    name: "Cost-to-Serve (Trošak dostave)",
    path: "/cost-to-serve",
    category: "Dostava & Transport",
    description: "Trošak logistike i distribucije po maloprodajnom objektu i paleti.",
  },
  {
    id: "tv",
    name: "TV Komandni Centar",
    path: "/tv",
    category: "Analitika & KPI",
    description: "Fullscreen 55\" TV izvještajni ekran za direkciju logistike.",
  },
  {
    id: "vp_mp",
    name: "VP > MP Logistički Tokovi",
    path: "/vp-mp",
    category: "Logistički Tokovi",
    description: "Ulaz u maloprodajne objekte (KALK) i izlaz iz veleprodaje (PL).",
  },
  {
    id: "vip_kontrola_402",
    name: "ViP Kontrola 402",
    path: "/vip-kontrola-402",
    category: "Kontrola & Odstupanja",
    description: "Nadzor obračuna 402, analiza viškova, manjkova i operativnih odstupanja.",
  },
  {
    id: "vip_ko",
    name: "ViP-KO Komercijalna Odstupanja",
    path: "/vip-ko",
    category: "Kontrola & Odstupanja",
    description: "Praćenje komercijalnih reklamacija i finansijskih nepravilnosti.",
  },
  {
    id: "cdis",
    name: "CD'is Distribucija",
    path: "/cdis",
    category: "Distribucija",
    description: "Centralna distribucija vs. direktne i ambulantne isporuke sa analizom dobavljača.",
  },
  {
    id: "cd_artikli",
    name: "CD-Artikli (365d)",
    path: "/cd-artikli",
    category: "Distribucija",
    description: "Matični podaci artikala, teretni profili, WMS zone i težinska kontrola.",
  },
  {
    id: "zalihe",
    name: "Zalihe & Sigurnosni Pragovi",
    path: "/zalihe",
    category: "Skladište & Zalihe",
    description: "Days of Supply (DOS), out-of-stock alarmi, FEFO rokovi trajanja i obrt zaliha.",
  },
  {
    id: "zapisnici",
    name: "Zapisnici & Reklamacije",
    path: "/zapisnici",
    category: "Operativni Zapisnici",
    description: "Evidencija komisijskih zapisnika, reklamacija prijema i manjkova.",
  },
  {
    id: "deklarisanje",
    name: "Deklarisanje & Prepaka",
    path: "/deklarisanje",
    category: "Operativni Zapisnici",
    description: "Praćenje učinka deklarisanja, normi radnika i prepakivanja.",
  },
  {
    id: "mapa",
    name: "Skladišna Mapa",
    path: "/mapa",
    category: "Skladišni Layout",
    description: "Interaktivna 2D mapa skladišta sa popunjenošću lokacija.",
  },
  {
    id: "ldc_layout",
    name: "LDC Blueprint CAD",
    path: "/ldc-layout",
    category: "Skladišni Layout",
    description: "Sektorski nacrt LDC objekta, rampe i regalne pozicije.",
  },
  {
    id: "otp",
    name: "OTP - Kućna Dostava",
    path: "/otp",
    category: "Dostava & Transport",
    description: "Live praćenje dostave namještaja i tehnike, nalozi i statusi isporuke.",
  },
  {
    id: "otprema_rute",
    name: "Otprema & Rute",
    path: "/otprema-rute",
    category: "Dostava & Transport",
    description: "Dispečerska konsolidacija kamiona i praćenje OTIF parametara.",
  },
  {
    id: "pametno_narucivanje",
    name: "Pametno Naručivanje & FTL",
    path: "/pametno-narucivanje",
    category: "Simulacije & Planiranje",
    description: "Automatizovane preporuke narudžbi i optimizacija punog šlepera (FTL).",
  },
  {
    id: "simulator",
    name: "Simulator V2 Scenariji",
    path: "/simulator",
    category: "Simulacije & Planiranje",
    description: "Finansijsko modeliranje CD/Amb rasta i tranzicije dobavljača.",
  },
  {
    id: "postavke_zones",
    name: "WMS Zone & Režimi",
    path: "/postavke?tab=zones",
    category: "Sistemske Postavke",
    description: "Konfiguracija skladišnih zona, protočnosti i temperaturnih režima.",
  },
  {
    id: "postavke_plan",
    name: "Plan Distribucije",
    path: "/postavke?tab=distribution_plan",
    category: "Sistemske Postavke",
    description: "Dnevni i sedmični raspored otpreme po maloprodajnim objektima.",
  },
  {
    id: "postavke_users",
    name: "Upravljanje Korisnicima",
    path: "/postavke?tab=users",
    category: "Sigurnost & RBAC",
    description: "Dodjela uloga, aktivacija naloga i nadzor Firebase korisnika.",
  },
  {
    id: "postavke_roles",
    name: "Uloge & Permisije",
    path: "/postavke?tab=roles",
    category: "Sigurnost & RBAC",
    description: "Konfiguracija prava pristupa (Pogledati / Izmijeniti / Eksport) po ulogama.",
  },
  {
    id: "postavke_diagnostics",
    name: "Server Status & Dijagnostika",
    path: "/postavke?tab=fabric_diagnostics",
    category: "Sistemske Postavke",
    description: "Power BI VertiPaq semantički model, SQL sinhronizacija i status osvježavanja.",
  },
];

/**
 * Generiše početnu / podrazumijevanu matricu dozvola za sve uloge
 */
export function getDefaultPermissions() {
  const permissions = {};

  AVAILABLE_ROLES.forEach((role) => {
    permissions[role.id] = {};

    SYSTEM_MODULES.forEach((mod) => {
      if (role.id === "superadmin") {
        permissions[role.id][mod.id] = { view: true, edit: true, export: true };
      } else if (role.id === "admin") {
        // Administrator ima pravo pregleda i izmjena na svemu osim Uloge & Permisije (gdje ima pregled)
        permissions[role.id][mod.id] = {
          view: true,
          edit: mod.id !== "postavke_roles",
          export: true,
        };
      } else if (role.id === "voditelj") {
        // Voditelj skladišta: operacije, skladište, zalihe, layout, zone, plan
        const hasView = [
          "overview", "prodaja_pulse", "vp_mp", "cdis", "cd_artikli", "wms", "zalihe", "dead_stock",
          "zapisnici", "deklarisanje", "mapa", "ldc_layout", "otp", "tsl", "otprema_rute",
          "cost_to_serve", "tv", "postavke_zones", "postavke_plan"
        ].includes(mod.id);
        const hasEdit = [
          "zapisnici", "deklarisanje", "mapa", "ldc_layout", "otp",
          "postavke_zones", "postavke_plan"
        ].includes(mod.id);

        permissions[role.id][mod.id] = {
          view: hasView,
          edit: hasEdit,
          export: hasView,
        };
      } else if (role.id === "dispecer") {
        // Dispečer / Kontrolor: dostave, transport, zapisnici, 402
        const hasView = [
          "overview", "prodaja_pulse", "vp_mp", "vip_kontrola_402", "vip_ko", "otp",
          "tsl", "otprema_rute", "cost_to_serve", "wms", "zapisnici", "mapa", "tv"
        ].includes(mod.id);
        const hasEdit = ["otp", "zapisnici"].includes(mod.id);

        permissions[role.id][mod.id] = {
          view: hasView,
          edit: hasEdit,
          export: hasView,
        };
      } else {
        // Viewer (Preglednik / Read-Only): analitički pregled bez prava izmjene
        const hasView = [
          "overview", "prodaja_pulse", "vp_mp", "vip_kontrola_402", "cdis", "cd_artikli",
          "wms", "zalihe", "dead_stock", "tsl", "cost_to_serve", "simulator", "tv"
        ].includes(mod.id);

        permissions[role.id][mod.id] = {
          view: hasView,
          edit: false,
          export: hasView,
        };
      }
    });
  });

  return permissions;
}
