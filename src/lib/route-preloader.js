import { clientDataCache } from "./client-data-cache";

/**
 * Konfiguracija primarnih API endpointa za svaku rutu radi automatskog preloada na hover
 */
const ROUTE_PRELOAD_MAP = {
  "/": [
    {
      key: "dashboard_summary_All Regions_mtd",
      url: "/api/kpi/summary?region=All%20Regions&timeWindow=mtd",
    },
  ],
  "/cdis": [
    {
      key: "matrix_cdis_bruto_both_2026",
      url: "/api/matrix/cdis",
      method: "POST",
      body: { flowMode: "bruto", viewMode: "both", year: "2026" },
    },
  ],
  "/otp": [
    {
      key: "otp_archive_summary",
      url: "/api/matrix/otp?type=archive-summary",
      method: "GET",
    },
    {
      key: "otp_live",
      url: "/api/matrix/otp?type=live",
      method: "GET",
    },
  ],
  "/simulator": [
    {
      key: "simulator_default",
      url: "/api/matrix/simulator",
      method: "POST",
      body: {
        year: "2026",
        region: "Sve",
        zona: "Sve",
        nvKol: "NV",
      },
    },
  ],
  "/vp-mp": [
    {
      key: "matrix_vpmp_PL_2026_",
      url: "/api/matrix/vpmp",
      method: "POST",
      body: {
        source: "PL",
        searchTerm: "",
        selectedVpj: [],
        selectedRegions: [],
        selectedMpj: [],
        selectedYears: [2026],
        selectedMonths: [],
        selectedGr7: [],
        selectedArticles: [],
      },
    },
  ],
  "/vip-kontrola-402": [
    {
      key: "vip402_402_Kol_2025_2026",
      url: "/api/matrix/vip/402",
      method: "POST",
      body: {
        bookmark: "402",
        nvKol: "Kol",
        baseYear: 2025,
        targetYear: 2026,
        searchTerm: "",
        selectedMonths: [],
        selectedCd: [],
        selectedMpj: [],
        selectedArticles: [],
      },
    },
  ],
  "/zapisnici": [
    {
      key: "zapisnici_Sve",
      url: "/api/matrix/zapisnici?ambRoba=Sve",
      method: "GET",
    },
  ],
  "/vip-ko": [
    {
      key: "matrix_vip_ko_2026_Sve",
      url: "/api/matrix/vip/ko",
      method: "POST",
      body: { year: "2026", status: "Sve" },
    },
  ],
  "/deklarisanje": [
    {
      key: "matrix_deklarisanje_uposlenik",
      url: "/api/matrix/deklarisanje",
      method: "POST",
      body: { viewType: "uposlenik", searchQuery: "" },
    },
  ],
  "/mapa": [
    {
      key: "kpi_mapa",
      url: "/api/kpi/mapa",
    },
  ],
  "/ldc-layout": [
    {
      key: "kpi_ldc_layout_tuzla",
      url: "/api/kpi/ldc-layout?warehouse=tuzla",
    },
  ],
  "/administracija": [
    {
      key: "admin_users",
      url: "/api/admin/users",
    },
  ],
};

// Evidencija ruta koje su već prefetchovane u trenutnoj sesiji da se ne ponavlja prečesto
const prefetchedRoutes = new Set();

/**
 * Pokreće pozadinsko preuzimanje podataka za odabranu rutu čim korisnik pređe mišem preko linka
 * @param {string} routePath
 */
export function prefetchRouteData(routePath) {
  if (typeof window === "undefined" || !routePath) return;

  const basePath = routePath.split("?")[0];
  const endpoints = ROUTE_PRELOAD_MAP[basePath];
  if (!endpoints || endpoints.length === 0) return;

  // Izbjegavaj ponovni prefetch iste rute unutar 30 sekundi
  if (prefetchedRoutes.has(basePath)) return;
  prefetchedRoutes.add(basePath);
  setTimeout(() => prefetchedRoutes.delete(basePath), 30000);

  // Pokreni prefetch za svaki definisani endpoint
  endpoints.forEach((ep) => {
    clientDataCache.prefetch(ep.key, async () => {
      const options = {
        method: ep.method || "GET",
        headers: { "Content-Type": "application/json" },
      };
      if (ep.body) {
        options.body = JSON.stringify(ep.body);
      }

      const res = await fetch(ep.url, options);
      if (!res.ok) return null;
      const json = await res.json();
      return json;
    });
  });
}
