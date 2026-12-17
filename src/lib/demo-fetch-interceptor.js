"use client";

import { packToColumnar, packTslPayload } from "@/lib/tabular-pack";
import { DEFAULT_SITE_CONFIG, NAVIGATION_ITEMS } from "@/config/navigation";
import { AVAILABLE_ROLES, SYSTEM_MODULES, getDefaultPermissions } from "@/config/rolesConfig";
import { PATCH_NOTE_GROUPS, LATEST_VERSION } from "@/data/patchNotesData";
import { LDC_DATA, MODULE_SPECIFICATIONS, PICKING_COMPARISON_DATA } from "@/data/ldcLayoutData";
import { DISTRIBUTION_PLAN_BY_PJ } from "@/lib/data/distribution-plan-by-pj";
import {
  DEMO_STORES,
  DEMO_ARTICLES,
  DEMO_SUPPLIERS,
  DEMO_COST_TO_SERVE,
  DEMO_DEAD_STOCK,
  getDemoExecutiveSummary,
  getDemoAnomalies,
  getDemoTrackingVehicles,
  getDemoVpMpData,
  getDemoCdisData,
  getDemoCdArtikliData,
  getDemoWmsData,
  getDemoTslData,
  getDemoOtpremaData,
  getDemoZaliheData,
  getDemoNarucivanjeData,
  getDemoProdajaPulseData,
  getDemoSimulatorData,
  getDemoOtpData,
  getDemoVip402Data,
  getDemoVipKoData,
  getDemoKontrolaKoData,
  getDemoZapisniciData,
  getDemoDeklarisanjeData,
  getDemoTvData,
} from "@/lib/demo-synthetic-data";

let installed = false;

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "X-Apex-Demo-Mode": "true",
    },
  });
}

function normalizePath(rawUrl) {
  try {
    const u = new URL(rawUrl, typeof window !== "undefined" ? window.location.origin : "http://localhost");
    let pathname = u.pathname;
    if (pathname.startsWith("/apex-logistics-demo/")) {
      pathname = pathname.slice("/apex-logistics-demo".length);
    }
    if (pathname.endsWith("/") && pathname.length > 1) {
      pathname = pathname.slice(0, -1);
    }
    return { pathname, searchParams: u.searchParams };
  } catch {
    return { pathname: "", searchParams: new URLSearchParams() };
  }
}

function sanitizePagesForStorage(items) {
  return items.map(({ icon, ...rest }) => rest);
}

async function handleDemoRoute(pathname, searchParams, init = {}) {
  const method = (init?.method || "GET").toUpperCase();
  const format = searchParams.get("format") || "json";
  const colsParam = searchParams.get("cols") || "";
  const customCols = colsParam ? colsParam.split(",").map((c) => c.trim()).filter(Boolean) : null;

  // --- Static JSON endpoints ---
  if (pathname === "/data/patch-notes.json") {
    return jsonResponse(PATCH_NOTE_GROUPS);
  }
  if (pathname === "/data/distribution-plan.json") {
    const list = Object.values(DISTRIBUTION_PLAN_BY_PJ).map((d, idx) => ({
      id: `plan-${d.pj}`,
      pj: d.pj,
      nazivPJ: DEMO_STORES.find((s) => s.id === d.pj)?.name || `Apex PJ ${d.pj}`,
      regija: d.regija,
      hub: d.hub,
      frekvencija: d.frekvencija,
      prehrana: d.prehrana,
      svjeze: d.svjeze,
      vip: d.vip,
      zaledjeno: d.zaledjeno,
      neprehrana: d.neprehrana,
      order: idx + 1,
    }));
    return jsonResponse(list);
  }
  if (pathname === "/data/wms-matrix.json") {
    return jsonResponse(getDemoWmsData());
  }

  // --- Executive & KPI endpoints ---
  if (pathname === "/api/kpi/summary") {
    return jsonResponse(getDemoExecutiveSummary());
  }
  if (pathname === "/api/kpi/anomalies") {
    return jsonResponse(getDemoAnomalies());
  }
  if (pathname === "/api/kpi/sku-table") {
    const cd = getDemoCdArtikliData();
    return jsonResponse({ success: true, rows: cd.rows, total: cd.rows.length, source: "APEX-Demo-SemanticModel" });
  }
  if (pathname === "/api/kpi/drillthrough") {
    const cd = getDemoCdArtikliData();
    return jsonResponse({ success: true, records: cd.rows.slice(0, 15), total: 15 });
  }
  if (pathname === "/api/kpi/mapa") {
    const stores = DEMO_STORES;
    const mapped = stores.filter((s) => s.lat !== null && s.lng !== null);
    const active = stores.filter((s) => s.isActive);
    const vpCenters = stores.filter((s) => s.type === "LDC" || s.type === "DC" || s.type === "VP");
    return jsonResponse({
      success: true,
      stores,
      mappedStoresCount: mapped.length,
      allStoresCount: stores.length,
      kpis: {
        totalStores: stores.length,
        mappedStores: mapped.length,
        activeStores: active.length,
        vpCenters: vpCenters.length,
        totalSurface: stores.reduce((sum, s) => sum + (s.surfaceM2 || 0), 0),
        totalCheckouts: stores.reduce((sum, s) => sum + (s.checkouts || 0), 0),
      },
      source: "APEX-Demo-GeoNetwork",
    });
  }
  if (pathname === "/api/kpi/ldc-layout") {
    const wh = searchParams.get("warehouse") || "tuzla";
    const whData = LDC_DATA[wh] || LDC_DATA.tuzla;
    return jsonResponse({
      success: true,
      warehouse: whData,
      allWarehouses: {
        tuzla: { id: "tuzla", name: "LDC Tuzla", total: LDC_DATA.tuzla.totalCapacity },
        sarajevo: { id: "sarajevo", name: "LDC Sarajevo", total: LDC_DATA.sarajevo.totalCapacity },
      },
      modules: MODULE_SPECIFICATIONS,
      pickingComparison: PICKING_COMPARISON_DATA,
      timestamp: new Date().toISOString(),
    });
  }
  if (pathname === "/api/kpi/tv") {
    return jsonResponse(getDemoTvData());
  }
  if (pathname === "/api/tracking/vehicles") {
    return jsonResponse(getDemoTrackingVehicles());
  }

  // --- Matrix endpoints ---
  if (pathname === "/api/matrix/vpmp") {
    return jsonResponse(getDemoVpMpData());
  }
  if (pathname === "/api/matrix/cdis") {
    const payload = getDemoCdisData();
    if (format === "tabular") {
      return jsonResponse({
        ...payload,
        format: "tabular",
        suppliers: packToColumnar(payload.suppliers),
        articles: packToColumnar(payload.articles),
        zones: packToColumnar(payload.zones),
      });
    }
    return jsonResponse(payload);
  }
  if (pathname === "/api/matrix/cd-artikli") {
    const payload = getDemoCdArtikliData();
    if (format === "tabular") {
      return jsonResponse({ ...payload, ...packToColumnar(payload.rows, customCols) });
    }
    return jsonResponse(payload);
  }
  if (pathname === "/api/matrix/cd-artikli/delta") {
    return jsonResponse({ success: true, timestamp: new Date().toISOString(), rows: [] });
  }
  if (pathname === "/api/matrix/wms") {
    return jsonResponse(getDemoWmsData());
  }
  if (pathname === "/api/matrix/cost-to-serve") {
    let filtered = [...DEMO_COST_TO_SERVE];
    const regija = searchParams.get("regija") || "all";
    const q = (searchParams.get("q") || "").trim().toLowerCase();
    if (regija !== "all" && regija !== "Sve") {
      filtered = filtered.filter((r) => (r.regija || "").toLowerCase().includes(regija.toLowerCase()));
    }
    if (q) {
      filtered = filtered.filter(
        (r) =>
          String(r.sifraPJ).includes(q) ||
          r.nazivPJ.toLowerCase().includes(q) ||
          r.grad.toLowerCase().includes(q)
      );
    }
    const ukupnoPrihodKM = filtered.reduce((s, r) => s + r.prihodMPJKM, 0);
    const ukupnoTrosakDostaveKM = filtered.reduce((s, r) => s + r.ukupniTrosakDostaveKM, 0);
    const ukupnoPaleta = filtered.reduce((s, r) => s + r.ukupnoPaleta, 0);
    const ukupnoKm = filtered.reduce((s, r) => s + r.predjeniKm, 0);
    const summary = {
      ukupnoPrihodKM: Number(ukupnoPrihodKM.toFixed(2)),
      ukupnoTrosakDostaveKM: Number(ukupnoTrosakDostaveKM.toFixed(2)),
      prosjecanCostToServePct: ukupnoPrihodKM > 0 ? Number(((ukupnoTrosakDostaveKM / ukupnoPrihodKM) * 100).toFixed(2)) : 0,
      prosjecanTrosakPoPaletiKM: ukupnoPaleta > 0 ? Number((ukupnoTrosakDostaveKM / ukupnoPaleta).toFixed(2)) : 0,
      prosjecanTrosakPoKmKM: ukupnoKm > 0 ? Number((ukupnoTrosakDostaveKM / ukupnoKm).toFixed(2)) : 0,
      brojTrgovina: filtered.length,
      visokoRizicneTrgovineCount: filtered.filter((r) => r.costToServePct > 0.5).length,
    };
    const base = {
      success: true,
      total: filtered.length,
      summary,
      rows: filtered,
      period: "Oktobar 2026 (Demo)",
      updatedAt: new Date().toISOString(),
    };
    if (format === "tabular") {
      return jsonResponse({ ...base, ...packToColumnar(filtered, customCols) });
    }
    return jsonResponse(base);
  }
  if (pathname === "/api/matrix/dead-stock") {
    let filtered = [...DEMO_DEAD_STOCK];
    const cat = (searchParams.get("category") || searchParams.get("aging") || "all").toLowerCase();
    const q = (searchParams.get("q") || "").trim().toLowerCase();
    if (cat !== "all" && cat !== "sve") {
      if (cat.includes("dead") || cat.includes("90")) {
        filtered = filtered.filter((r) => r.danaBezIzlaza >= 90);
      } else if (cat.includes("slow") || cat.includes("60") || cat.includes("usporen")) {
        filtered = filtered.filter((r) => r.danaBezIzlaza >= 60 && r.danaBezIzlaza < 90);
      } else if (cat.includes("activ") || cat.includes("aktiv")) {
        filtered = filtered.filter((r) => r.danaBezIzlaza < 60);
      }
    }
    if (q) {
      filtered = filtered.filter(
        (r) =>
          r.artikal.toLowerCase().includes(q) ||
          r.naziv.toLowerCase().includes(q) ||
          r.principal.toLowerCase().includes(q)
      );
    }
    const summary = {
      ukupnoBlokiraniKapitalKM: Number(filtered.reduce((s, r) => s + r.nabavnaVrijednostKM, 0).toFixed(2)),
      mrtviSkuCount: filtered.filter((r) => r.danaBezIzlaza >= 90).length,
      usporeniSkuCount: filtered.filter((r) => r.danaBezIzlaza >= 60 && r.danaBezIzlaza < 90).length,
      aktivniSkuCount: filtered.filter((r) => r.danaBezIzlaza < 60).length,
      zauzetaPaletnaMjestaProcijenjeno: Number(filtered.reduce((s, r) => s + r.paletnaMjestaProcijenjeno, 0).toFixed(1)),
      ukupnoStanjeKolicina: filtered.reduce((s, r) => s + r.trenutnoStanje, 0),
      totalSkuCount: filtered.length,
    };
    const base = {
      success: true,
      total: filtered.length,
      summary,
      rows: filtered,
      category: cat,
      updatedAt: new Date().toISOString(),
    };
    if (format === "tabular") {
      return jsonResponse({ ...base, ...packToColumnar(filtered, customCols) });
    }
    return jsonResponse(base);
  }
  if (pathname === "/api/matrix/tsl") {
    const data = getDemoTslData();
    return jsonResponse(format === "tabular" ? packTslPayload(data) : data);
  }
  if (pathname === "/api/matrix/otprema") {
    const data = getDemoOtpremaData();
    if (format === "tabular") {
      return jsonResponse({ ...data, ...packToColumnar(data.routes, customCols) });
    }
    return jsonResponse(data);
  }
  if (pathname === "/api/matrix/zalihe") {
    const data = getDemoZaliheData();
    if (format === "tabular") {
      return jsonResponse({ ...data, ...packToColumnar(data.items, customCols) });
    }
    return jsonResponse(data);
  }
  if (pathname === "/api/matrix/narucivanje") {
    if (method === "POST") {
      return jsonResponse({
        success: true,
        orderNumber: `PO-APEX-${Math.floor(10000 + Math.random() * 89999)}`,
        message: "Demo narudžbenica uspješno generisana i validirana u FTL kalkulatoru.",
        timestamp: new Date().toISOString(),
      });
    }
    const dob = searchParams.get("dobavljac") || "";
    const data = getDemoNarucivanjeData(dob);
    if (format === "tabular") {
      return jsonResponse({ ...data, ...packToColumnar(data.items, customCols) });
    }
    return jsonResponse(data);
  }
  if (pathname === "/api/matrix/prodaja-pulse") {
    return jsonResponse(getDemoProdajaPulseData());
  }
  if (pathname === "/api/matrix/simulator") {
    return jsonResponse(getDemoSimulatorData());
  }
  if (pathname === "/api/matrix/otp") {
    const type = searchParams.get("type") || "live";
    return jsonResponse(getDemoOtpData(type));
  }
  if (pathname === "/api/matrix/vip/402") {
    return jsonResponse(getDemoVip402Data());
  }
  if (pathname === "/api/matrix/vip/ko") {
    return jsonResponse(getDemoVipKoData());
  }
  if (pathname === "/api/matrix/vip/kontrola-ko") {
    return jsonResponse(getDemoKontrolaKoData());
  }
  if (pathname === "/api/matrix/zapisnici") {
    return jsonResponse(getDemoZapisniciData());
  }
  if (pathname === "/api/matrix/deklarisanje") {
    return jsonResponse(getDemoDeklarisanjeData());
  }
  if (pathname === "/api/artikli" || pathname === "/api/matrix/artikli") {
    return jsonResponse({ success: true, data: DEMO_ARTICLES, total: DEMO_ARTICLES.length });
  }
  if (pathname === "/api/dobavljaci" || pathname === "/api/matrix/dobavljaci") {
    return jsonResponse({ success: true, data: DEMO_SUPPLIERS, total: DEMO_SUPPLIERS.length });
  }
  if (pathname === "/api/plan-distribucije") {
    if (method === "PUT") {
      return jsonResponse({ success: true, message: "Demo izmjena plana distribucije spremljena lokalno." });
    }
    return jsonResponse(Object.values(DISTRIBUTION_PLAN_BY_PJ));
  }

  // --- Admin, System, PBI & Patchnotes endpoints ---
  if (pathname === "/api/admin/roles") {
    if (method === "POST") {
      return jsonResponse({ success: true, message: "Demo RBAC matrica spremljena lokalno.", updatedAt: new Date().toISOString() });
    }
    return jsonResponse({
      success: true,
      permissions: getDefaultPermissions(),
      roles: AVAILABLE_ROLES,
      modules: SYSTEM_MODULES,
      isDefault: true,
      source: "apex_demo_defaults",
    });
  }
  if (pathname === "/api/admin/site-config") {
    if (method === "POST") {
      return jsonResponse({ success: true, message: "Demo konfiguracija spremljena lokalno.", updatedAt: new Date().toISOString() });
    }
    return jsonResponse({
      success: true,
      siteConfig: DEFAULT_SITE_CONFIG,
      pages: sanitizePagesForStorage(NAVIGATION_ITEMS),
      isDefault: true,
      source: "apex_demo_defaults",
    });
  }
  if (pathname === "/api/admin/users") {
    const demoUsers = [
      { uid: "demo-1", email: "silvio.suljic@apex-retail.ba", displayName: "Silvio Suljić", role: "superadmin", status: "active", department: "BI & Logistika Arhitektura" },
      { uid: "demo-2", email: "direktor.logistike@apex-retail.ba", displayName: "Amir Kovačević", role: "admin", status: "active", department: "Direkcija Logistike" },
      { uid: "demo-3", email: "voditelj.ldc@apex-retail.ba", displayName: "Jasmina Delić", role: "voditelj", status: "active", department: "LDC Tuzla" },
      { uid: "demo-4", email: "dispecing@apex-retail.ba", displayName: "Nedim Begić", role: "dispecer", status: "active", department: "Transport & Rute" },
      { uid: "demo-5", email: "analitika@apex-retail.ba", displayName: "Lejla Hadžić", role: "manager", status: "active", department: "Controlling & BI" },
    ];
    return jsonResponse({ success: true, users: demoUsers, total: demoUsers.length, source: "apex_demo" });
  }
  if (pathname === "/api/admin/notifications" || pathname === "/api/admin/notifications/morning-digest") {
    return jsonResponse({ success: true, notifications: [], pendingCount: 0, delivered: true, message: "Demo režim: operacija uspješno simulirana." });
  }
  if (pathname === "/api/matrix/admin") {
    const tables = [
      { tableName: "Kalkulacije", rowCount: 168420000, todayNewRows: 48200, sharePct: 32.8, category: "Fact" },
      { tableName: "ProdajaPJ", rowCount: 192150000, todayNewRows: 124500, sharePct: 37.5, category: "Fact" },
      { tableName: "PL_Promet", rowCount: 84210000, todayNewRows: 31400, sharePct: 16.4, category: "Fact" },
      { tableName: "WMS_Nalozi", rowCount: 48920000, todayNewRows: 19800, sharePct: 9.5, category: "Fact" },
      { tableName: "Pripremljeno_Isporuceno", rowCount: 18450000, todayNewRows: 4120, sharePct: 3.6, category: "Fact" },
      { tableName: "Artikli", rowCount: 86420, todayNewRows: 14, sharePct: 0.02, category: "Dim" },
      { tableName: "PJ_INFO", rowCount: 284, todayNewRows: 0, sharePct: 0.01, category: "Dim" },
    ];
    return jsonResponse({
      success: true,
      tables,
      rows: tables,
      totalInMemRows: tables.reduce((s, t) => s + t.rowCount, 0),
      totalTodayNewRows: tables.reduce((s, t) => s + t.todayNewRows, 0),
      source: "APEX-FABRIC-DEMO",
    });
  }
  if (pathname === "/api/patchnotes") {
    return jsonResponse({
      success: true,
      source: "apex-demo-bundled",
      groups: PATCH_NOTE_GROUPS,
      latestVersion: LATEST_VERSION,
      totalGroups: PATCH_NOTE_GROUPS.length,
    });
  }
  if (pathname === "/api/pbi/health") {
    return jsonResponse({
      status: "healthy",
      connected: true,
      model: "APEX-FABRIC-DEMO",
      durationMs: 18,
      serverTime: new Date().toISOString(),
    });
  }
  if (pathname === "/api/pbi/refresh" || pathname === "/api/pbi/revalidate") {
    return jsonResponse({
      success: true,
      status: "completed",
      message: "Demo režim: sintetički VertiPaq keš uspješno osvježen.",
      timestamp: new Date().toISOString(),
    });
  }
  if (pathname === "/api/suggestions") {
    if (method === "POST") {
      return jsonResponse({
        success: true,
        id: `sug-${Date.now()}`,
        message: "Prijedlog je uspješno evidentiran (Demo režim).",
      });
    }
    return jsonResponse({ success: true, suggestions: [], source: "apex_demo" });
  }
  if (pathname === "/api/auth/register") {
    return jsonResponse({ success: true, message: "Demo režim: registracija simulirana." });
  }

  // Fallback za bilo koji neuhvaćeni /api/* poziv kako ništa nikad ne bi bacilo 404
  return jsonResponse({ success: true, rows: [], data: [], items: [], source: "apex-demo-fallback" });
}

export function installDemoFetchInterceptor() {
  if (installed || typeof window === "undefined") return;
  installed = true;

  const originalFetch = window.fetch.bind(window);

  window.fetch = async function demoInterceptedFetch(input, init) {
    const rawUrl = typeof input === "string" ? input : input instanceof Request ? input.url : String(input || "");
    const { pathname, searchParams } = normalizePath(rawUrl);

    if (
      pathname.startsWith("/api/") ||
      pathname === "/data/patch-notes.json" ||
      pathname === "/data/distribution-plan.json" ||
      pathname === "/data/wms-matrix.json"
    ) {
      return handleDemoRoute(pathname, searchParams, init);
    }

    return originalFetch(input, init);
  };
}
