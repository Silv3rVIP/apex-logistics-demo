import { PATCH_NOTE_GROUPS, LATEST_VERSION } from "@/data/patchNotesData";
import { NAVIGATION_ITEMS, getRouteInfo } from "@/config/navigation";

/**
 * Pravila mapiranja URL putanja i modula na ključne riječi u Dnevniku Izmjena (Git log)
 */
const MODULE_RULES = {
  "cd-artikli": {
    navId: "cd_artikli",
    defaultPath: "/cd-artikli",
    title: "CD-Artikli (Zadnjih 365 dana)",
    shortName: "CD-Artikli",
    patterns: [
      /cd-artikl/i,
      /cd artikl/i,
      /artikl/i,
      /matičn/i,
      /teretni profil/i,
      /koltp/i,
      /tezinatp/i,
      /paleta/i,
      /wmszona/i,
      /rifuz/i,
      /čisti artikli/i,
    ],
  },
  cdis: {
    navId: "cdis",
    defaultPath: "/cdis",
    title: "CD'is Distribucija",
    shortName: "CD'is",
    patterns: [
      /cdis/i,
      /cd'is/i,
      /centralna distribucija/i,
      /ambulant/i,
      /tranzicij/i,
      /cross-dock/i,
    ],
  },
  "vp-mp": {
    navId: "vp_mp",
    defaultPath: "/vp-mp",
    title: "VP > MP Logistički Tokovi",
    shortName: "VP > MP",
    patterns: [
      /vp>mp/i,
      /vp-mp/i,
      /vpmp/i,
      /kalk/i,
      /pl_stavka/i,
      /veleprodaj/i,
      /maloprodaj/i,
      /tokov/i,
    ],
  },
  "vip-kontrola-402": {
    navId: "vip_kontrola_402",
    defaultPath: "/vip-kontrola-402",
    title: "ViP Kontrola 402 & KO Analiza",
    shortName: "ViP Kontrola 402",
    patterns: [
      /402/i,
      /vip-kontrola/i,
      /vip 402/i,
      /viškov/i,
      /manjkov/i,
      /odstupanj/i,
    ],
  },
  "vip-ko": {
    navId: "vip_ko",
    defaultPath: "/vip-ko",
    title: "ViP-KO Komercijalna Odstupanja",
    shortName: "ViP-KO",
    patterns: [
      /vip-ko/i,
      /komercijaln/i,
      /reklamacij/i,
      /finansijsk/i,
    ],
  },
  "ldc-layout": {
    navId: "ldc_layout",
    defaultPath: "/ldc-layout",
    title: "LDC Skladišni Layout & Blueprint",
    shortName: "LDC Layout",
    patterns: [
      /layout/i,
      /blueprint/i,
      /ldc/i,
      /tlocrt/i,
      /rampa/i,
      /regal/i,
      /aisle/i,
      /bafer/i,
      /prolaz/i,
      /sektor/i,
      /cad/i,
      /nacrt/i,
      /vrata/i,
    ],
  },
  otp: {
    navId: "otp",
    defaultPath: "/otp",
    title: "OTP - Dostava Tehnike i Namještaja",
    shortName: "OTP",
    patterns: [
      /\botp\b/i,
      /dostav/i,
      /kućna dostava/i,
      /namještaj/i,
      /tehnik/i,
      /otpremnic/i,
    ],
  },
  mapa: {
    navId: "mapa",
    defaultPath: "/mapa",
    title: "Geografska Mapa Logističke Mreže",
    shortName: "Mapa BiH",
    patterns: [
      /mapa/i,
      /bih/i,
      /karta/i,
      /leaflet/i,
      /geograf/i,
      /objek/i,
    ],
  },
  simulator: {
    navId: "simulator_v1",
    defaultPath: "/simulator",
    title: "Simulator V2 - Scenariji & Rast",
    shortName: "Simulator V2",
    patterns: [
      /simulator/i,
      /scenarij/i,
      /rast/i,
      /fleet/i,
      /growth/i,
      /modeliranj/i,
    ],
  },
  deklarisanje: {
    navId: "deklarisanje",
    defaultPath: "/deklarisanje",
    title: "Deklarisanje Robe",
    shortName: "Deklarisanje",
    patterns: [
      /deklaris/i,
      /etiket/i,
    ],
  },
  zalihe: {
    navId: "zalihe",
    defaultPath: "/zalihe",
    title: "Inteligentno Upravljanje Zalihama",
    shortName: "Zalihe",
    patterns: [
      /zalih/i,
      /stock/i,
      /dos/i,
      /fefo/i,
    ],
  },
  zapisnici: {
    navId: "zapisnici",
    defaultPath: "/zapisnici",
    title: "Zapisnici o Prijemu",
    shortName: "Zapisnici",
    patterns: [
      /zapisni/i,
      /prijem/i,
      /kontrola kvaliteta/i,
    ],
  },
  "otprema-rute": {
    navId: "otprema_rute",
    defaultPath: "/otprema-rute",
    title: "Optimizacija Ruta & Otpreme",
    shortName: "Otprema & Rute",
    patterns: [
      /otprema/i,
      /ruta/i,
      /dispecer/i,
      /dispečer/i,
      /konsolidacij/i,
      /otif/i,
    ],
  },
  "pametno-narucivanje": {
    navId: "pametno_narucivanje",
    defaultPath: "/pametno-narucivanje",
    title: "Pametni Asistent za Naručivanje",
    shortName: "Pametno Naručivanje",
    patterns: [
      /narucivanj/i,
      /naručivanj/i,
      /ftl/i,
      /run-rate/i,
      /asistent/i,
    ],
  },
  postavke: {
    navId: "postavke",
    defaultPath: "/postavke",
    title: "Postavke Sistema & Upravljanje",
    shortName: "Postavke & Administracija",
    patterns: [
      /admin/i,
      /postavk/i,
      /korisnik/i,
      /user/i,
      /rbac/i,
      /patch notes/i,
      /dnevnik/i,
      /ulog/i,
      /notifikacij/i,
    ],
  },
  overview: {
    navId: "overview",
    defaultPath: "/",
    title: "Executive Overview",
    shortName: "Overview",
    patterns: [
      /overview/i,
      /kpi/i,
      /dashboard/i,
      /executive/i,
      /fabric/i,
      /dax/i,
      /sažetak/i,
    ],
  },
};

/**
 * Određuje ključ modula na osnovu putanje URL-a
 */
export function getModuleKeyFromPath(pathname) {
  if (!pathname || pathname === "/") return "overview";
  const clean = pathname.split("?")[0].replace(/^\//, "").replace(/\/$/, "");
  if (clean === "administracija") return "postavke";
  if (MODULE_RULES[clean]) return clean;

  // Pretraga po prefiksu
  for (const key of Object.keys(MODULE_RULES)) {
    if (clean.startsWith(key)) return key;
  }
  return clean || "overview";
}

/**
 * Dohvata sve izmjene rađene na zadanom modulu
 * @param {string} pathname - Trenutna putanja (npr. "/cd-artikli", "/cdis")
 * @returns {Object} Podaci o modulu i lista svih izmjena hronološki posloženih
 */
export function getModuleChanges(pathname) {
  const moduleKey = getModuleKeyFromPath(pathname);
  const rule = MODULE_RULES[moduleKey] || {
    navId: moduleKey,
    defaultPath: pathname,
    title: "Modul " + moduleKey,
    shortName: moduleKey,
    patterns: [new RegExp(moduleKey, "i")],
  };

  const routeInfo = getRouteInfo(pathname);

  // Prikupi sve promjene iz svih grupa koje odgovaraju obrascima modula
  const matchingChanges = [];
  const seenHashes = new Set();

  for (const group of PATCH_NOTE_GROUPS) {
    if (!group.changes || !Array.isArray(group.changes)) continue;

    for (const change of group.changes) {
      const hash = change.commitHash || change.commitFullHash;
      if (seenHashes.has(hash)) continue;

      const textToTest = `${change.description || ""} ${change.rawSubject || ""} ${change.component || ""}`;
      const isMatch = rule.patterns.some((pattern) => pattern.test(textToTest));

      if (isMatch) {
        seenHashes.add(hash);
        matchingChanges.push({
          ...change,
          version: group.version || LATEST_VERSION,
          groupDate: group.date,
          groupType: group.type,
        });
      }
    }
  }

  // Ako modul ima specifičnih izmjena, sortiraj ih (najnovije prve)
  // U slučaju da novi modul još nema posebnih commita, ponudi najnovije sistemske izmjene
  const changes = matchingChanges.length > 0
    ? matchingChanges
    : PATCH_NOTE_GROUPS.slice(0, 3).flatMap((g) =>
        (g.changes || []).map((c) => ({
          ...c,
          version: g.version,
          groupDate: g.date,
          groupType: g.type,
        }))
      ).slice(0, 5);

  const latestChange = changes[0] || null;
  const latestCommitHash = latestChange?.commitHash || latestChange?.commitFullHash || "initial";
  const latestVersion = latestChange?.version || LATEST_VERSION;
  const latestDate = latestChange?.date || latestChange?.groupDate || "";

  // Izmjene u najnovijoj verziji
  const recentChanges = changes.filter((c) => c.version === latestVersion);

  return {
    moduleId: moduleKey,
    moduleName: rule.shortName || routeInfo.navTitle || moduleKey,
    moduleTitle: routeInfo.title || rule.title,
    subtitle: routeInfo.subtitle,
    badge: routeInfo.badge,
    latestVersion,
    latestDate,
    latestCommitHash,
    latestChange,
    changes,
    recentChanges,
    totalCount: changes.length,
    recentCount: recentChanges.length,
    hasCustomMatches: matchingChanges.length > 0,
  };
}
