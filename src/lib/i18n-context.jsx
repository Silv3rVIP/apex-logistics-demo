"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "apex_demo_lang";

// Bogat domenski rječnik (fraze sortirane od najdužih ka najkraćim radi tačnog podudaranja)
const BS_TO_EN_PHRASES = [
  // Global Banner & Branding
  [
    "Interaktivni Portfolio Demo — Apex Retail d.o.o. (100% sintetički podaci • Arhitektura i razvoj: Silvio Suljić)",
    "Interactive Portfolio Demo — Apex Retail Ltd. (100% Synthetic Data • Architecture & Engineering: Silvio Suljić)",
  ],
  ["APEX DISTRIBUCIJA", "APEX DISTRIBUTION"],
  ["Analitički centar i upravljanje logističkim operacijama", "Analytics Hub & Logistics Operations Management"],
  ["Operativni i finansijski KPI pregled logističkog centra", "Operational & Financial KPI Overview of the Logistics Center"],
  ["DEMO Synthetic Engine (APEX-FABRIC-DEMO VertiPaq)", "DEMO Synthetic Engine (APEX-FABRIC-DEMO VertiPaq)"],

  // Sidebar Categories
  ["ANALITIKA & KPI", "ANALYTICS & KPI"],
  ["LOGISTIČKI TOKOVI", "LOGISTICS FLOWS"],
  ["KONTROLA & ODSTUPANJA", "CONTROL & VARIANCES"],
  ["DISTRIBUCIJA", "DISTRIBUTION"],
  ["SKLADIŠTE & ZALIHE", "WAREHOUSE & INVENTORY"],
  ["OPERATIVNI ZAPISNICI", "OPERATIONAL RECORDS"],
  ["MREŽA & LAYOUT", "NETWORK & LAYOUT"],
  ["DISPEČING & RUTE", "DISPATCH & ROUTES"],
  ["PLANIRANJE & ASISTENTI", "PLANNING & ASSISTANTS"],
  ["ADMINISTRACIJA", "ADMINISTRATION"],

  // Navigation & Page Titles
  ["Executive Pregled", "Executive Overview"],
  ["Dnevni Puls Prodaje & Out-of-Stock Analitika", "Daily Sales Pulse & Out-of-Stock Analytics"],
  ["Dnevni Puls & OOS", "Daily Pulse & OOS"],
  ["VP > MP Logistički Tokovi", "Wholesale > Retail Logistics Flows"],
  ["ViP Kontrola 402 & KO Analiza", "Produce Control 402 & Credit Note Analysis"],
  ["ViP-Kontrola 402", "Produce Control 402"],
  ["CD'is Distribucija", "Central vs. Direct Distribution"],
  ["CD-Artikli (Zadnjih 365 dana)", "CD SKUs (Last 365 Days)"],
  ["CD-Artikli", "CD SKUs"],
  ["WMS Operativni Centar & Norme", "WMS Operations Center & Picking Norms"],
  ["WMS Operacije", "WMS Operations"],
  ["Inteligentno Upravljanje Zalihama & Sigurnosni Pragovi", "Intelligent Inventory Management & Safety Stock"],
  ["Zapisnici o Prijemu", "Receiving Discrepancy Records"],
  ["ViP-KO Komercijalna Odstupanja", "Produce Commercial Variances"],
  ["Deklarisanje Robe", "Product Labeling & Repacking"],
  ["Geografska Mapa Logističke Mreže & Plan Distribucije", "Geographic Logistics Network Map & Distribution Plan"],
  ["Mapa BiH", "Network Map"],
  ["LDC Skladišni Layout & Blueprint", "LDC Warehouse Layout & Blueprint"],
  ["OTP - Dostava Tehnike i Namještaja", "Home Delivery — Appliances & Furniture"],
  ["OTP - Tehnika & Namještaj", "Home Delivery (OTP)"],
  ["Transport Service Level (TSL) & Realizacija Prevoza", "Transport Service Level (TSL) & Fleet Execution"],
  ["TSL Analitika", "TSL Analytics"],
  ["Optimizacija i Dinamičko Praćenje Ruta & Otpreme", "Route Optimization & Dynamic Dispatch Tracking"],
  ["Otprema & Rute", "Dispatch & Routes"],
  ["Pametni Asistent za Naručivanje & FTL Optimizacija Šlepera", "Smart Replenishment Assistant & FTL Truckload Optimizer"],
  ["Pametno Naručivanje", "Smart Ordering"],
  ["Simulator V2 - Scenariji & Rast", "Simulator V2 — Scenarios & Growth"],
  ["Store Cost-to-Serve & Profitabilnost Dostave", "Store Cost-to-Serve & Delivery Profitability"],
  ["Dead Stock & Aging Zaliha LDC", "Dead Stock & LDC Inventory Aging"],
  ["Postavke Sistema & Upravljanje", "System Settings & Governance"],
  ["Direkcija Logistike — TV Komandni Centar", "Logistics HQ — TV Command Center"],
  ["TV Komandni Centar", "TV Command Center"],
  ["Uloge & Matrica Dozvola", "Roles & Permissions Matrix"],
  ["Pregled", "Overview"],
  ["Zalihe", "Inventory"],
  ["Zapisnici", "Records"],
  ["Deklarisanje", "Labeling"],
  ["Postavke", "Settings"],

  // Subtitles & Descriptions
  ["Ulaz u maloprodajne objekte (KALK) i izlaz iz veleprodaje (PL)", "Retail store receipts (CALC) vs. wholesale warehouse dispatches (PL)"],
  ["Centralna distribucija vs. direktne i ambulantne isporuke", "Central warehouse distribution vs. direct supplier deliveries"],
  ["Svi artikli koji izlaze sa Centralne Distribucije u zadnjih 365 dana", "All active SKUs dispatched through Central Distribution over the last 365 days"],
  ["4-kvadrantna analiza skladišnih tokova, komisioniranje, rute, rampe i učinak komisionara", "4-quadrant warehouse flow analysis, picking, routes, docks & picker productivity"],
  ["Nadzor zdravlja zaliha, Days of Supply (DOS), out-of-stock alarmi i FEFO rokovi", "Inventory health monitoring, Days of Supply (DOS), OOS alerts & FEFO shelf-life"],
  ["Kvantitativni i kvalitativni zapisnici prijema robe", "Quantitative & qualitative goods receiving discrepancy reports"],
  ["Komercijalna odstupanja, reklamacije i finansijska usklađivanja", "Commercial variances, supplier claims & financial reconciliations"],
  ["Evidencija i praćenje procesa deklarisanja i etiketiranja robe", "Tracking and productivity analytics for labeling and packaging lines"],
  ["Interaktivna karta BiH, registar objekata (LDC/DC/VPJ/MPJ) i Plan Distribucije sa satnicama isporuka", "Interactive network map, store/hub registry & delivery schedule matrix"],
  ["Interaktivni tlocrt, regali, rampe, moduli i kapaciteti LDC Tuzla i LDC Sarajevo", "Interactive 2D/3D floorplan, racking, docks, modules & capacities for LDC hubs"],
  ["Sistem praćenja narudžbi, kućne dostave i realizacije tehnike i namještaja", "Order tracking and home delivery execution for appliances & furniture"],
  ["Analitika tovarnih naloga, efikasnost voznog parka, iskorištenost tovarnog prostora i analiza uskih grla", "Waybill analytics, fleet utilization, load factor & bottleneck detection"],
  ["Analiza logističkih troškova dostave po trgovini i omjera učešća u prihodu", "Per-store logistics delivery cost analysis and cost-to-revenue ratio"],
  ["Nadzor mrtvih i sporohodnih zaliha u LDC skladištima i blokiranog kapitala", "Monitoring dead and slow-moving LDC stock and locked working capital"],
  ["Upravljanje WMS zonama, tabelama, korisnicima i servisnim postavkama", "Manage WMS zones, table governance, users & service configuration"],

  // Overview / Executive Dashboard (Title Case & Uppercase variants)
  ["Detektovane Operativne i Finansijske Anomalije", "Detected Operational & Financial Anomalies"],
  ["DETEKTOVANE OPERATIVNE I FINANSIJSKE ANOMALIJE", "DETECTED OPERATIONAL & FINANCIAL ANOMALIES"],
  ["Automatsko prepoznavanje naglih skokova otpisa, nepokrivenih KO i zastoja u tranzitu (> 2.0σ)", "Automated detection of shrinkage spikes, uncovered claims & transit bottlenecks (> 2.0σ)"],
  ["Šta zahtijeva pažnju danas — Operativni Brief", "What Needs Attention Today — Operational Brief"],
  ["ŠTA ZAHTIJEVA PAŽNJU DANAS — OPERATIVNI BRIEF", "WHAT NEEDS ATTENTION TODAY — OPERATIONAL BRIEF"],
  ["Finansijski Pokazatelji & Komercijalne Marže", "Financial Metrics & Commercial Margins"],
  ["FINANSIJSKI POKAZATELJI & KOMERCIJALNE MARŽE", "FINANCIAL METRICS & COMMERCIAL MARGINS"],
  ["Operativna Logistika & Performanse Skladišta", "Operational Logistics & Warehouse Performance"],
  ["OPERATIVNA LOGISTIKA & PERFORMANSE SKLADIŠTA", "OPERATIONAL LOGISTICS & WAREHOUSE PERFORMANCE"],
  ["Radna Snaga, Učinak Komisionara & Kontrola", "Workforce, Picker Productivity & Quality Control"],
  ["RADNA SNAGA, UČINAK KOMISIONARA & KONTROLA", "WORKFORCE, PICKER PRODUCTIVITY & QUALITY CONTROL"],
  ["Aktivni nalozi u pripremi i transportu (statusi 1–3).", "Active orders in preparation & transit (statuses 1–3)."],
  ["Detekcija praznih polica (2+ dana bez prodaje) i svježi program.", "Out-of-stock shelf detection (2+ zero-sale days) & fresh program."],
  ["artikala bez izlaza po LDC centrima.", "SKUs without warehouse exit across LDC hubs."],
  ["Obrađeno 418,920 paleta kroz centralnu i regionalnu distribuciju.", "418,920 pallets processed through central & regional distribution."],
  ["Ture sa kašnjenjem", "Delayed Tours"],
  ["Popunjenost Tovara", "Load Utilization"],
  ["OTIF Indeks", "OTIF Index"],
  ["Vrijednost Narudžbe", "Order Value"],
  ["Naručeno SKU", "Ordered SKUs"],
  ["Ukupna Zaliha", "Total Stock"],
  ["Prosječni DOS", "Average DOS"],
  ["Kritični Deficit", "Critical Deficit"],
  ["aktivnih", "active"],
  ["OOS signala", "OOS alerts"],
  ["OOS sign...", "OOS alerts"],
  ["MJESEČNI TREND PRODAJE VS PROGNOZA", "MONTHLY SALES TREND VS FORECAST"],
  ["Mjesečni Trend Prodaje vs Prognoza", "Monthly Sales Trend vs Forecast"],
  ["Realizacija u odnosu na operativni plan po mjesecima (2026)", "Actual realization vs. operational plan by month (2026)"],
  ["Efikasnost WMS Logističkih Zona", "WMS Logistics Zone Efficiency"],
  ["Status Rampi u LDC Centrali", "LDC Central Dock Status"],
  ["Produktivnost po Smjenama", "Productivity by Shift"],
  ["Kontrola Neslaganja i Zapisnici", "Discrepancy Control & Records"],
  ["Najprodavaniji Artikli (Top SKU)", "Top Selling Products (Top SKUs)"],
  ["Ukupni Prihod (Prodaja)", "Total Revenue (Sales)"],
  ["Nabavna Vrijednost (COGS)", "Cost of Goods Sold (COGS)"],
  ["Bruto Marža (KM)", "Gross Margin (KM)"],
  ["Otpis & Povrati", "Shrinkage & Returns"],
  ["Isporučene Palete", "Pallets Shipped"],
  ["Vrijeme Pripreme (Picking)", "Order Prep Time (Picking)"],
  ["Iskorištenost Rampi", "Dock Utilization"],
  ["Faktor Popunjenosti Vozila", "Fleet Load Factor"],
  ["Aktivni Komisionari", "Active Pickers"],
  ["Učinak po Radniku / Sat", "Output per Picker / Hour"],
  ["Efikasnost Smjena", "Shift Efficiency"],
  ["Riješena Neslaganja", "Resolved Discrepancies"],
  ["Ukupni Višak (Skladište)", "Total Surplus (Warehouse)"],
  ["Ukupni Manjak (Skladište)", "Total Shortage (Warehouse)"],
  ["Nakon kontrole prijema", "Post-receiving verification"],
  ["OTP Kućna Dostava", "OTP Home Delivery"],
  ["Otprema & OTIF", "Dispatch & OTIF"],
  ["Otvori Live OTP", "Open Live OTP"],
  ["Provjeri police", "Inspect Shelves"],
  ["Analiziraj zalihe", "Analyze Stock"],
  ["Otvori Otpremu", "Open Dispatch"],
  ["Realizovano", "Actual"],
  ["Prognoza", "Forecast"],
  ["Kritično:", "Critical:"],
  ["Povišeno:", "Elevated:"],
  ["Detalji", "Details"],
  ["Finansije", "Finance"],
  ["Logistika", "Logistics"],
  ["Radna Snaga", "Workforce"],

  // Common UI Controls, Filters & Table Headers
  ["Pretraga...", "Search..."],
  ["Pretraga", "Search"],
  ["Osvježi", "Refresh"],
  ["Izvezi Excel", "Export Excel"],
  ["Izvoz Excel", "Export Excel"],
  ["Izvoz PDF", "Export PDF"],
  ["Podijeli link", "Share Link"],
  ["Kolone", "Columns"],
  ["Filteri", "Filters"],
  ["Svi nivoi", "All Levels"],
  ["Sve regije", "All Regions"],
  ["Sva skladišta", "All Warehouses"],
  ["Sve kategorije", "All Categories"],
  ["Svi dobavljači", "All Suppliers"],
  ["Svi statusi", "All Statuses"],
  ["Sve zone", "All Zones"],
  ["Ukupno", "Total"],
  ["UKUPNO:", "TOTAL:"],
  ["Šifra", "Code"],
  ["Naziv Artikla", "Product Name"],
  ["Naziv PJ", "Store Name"],
  ["Poslovnica", "Store"],
  ["Trgovina", "Store"],
  ["Dobavljač", "Supplier"],
  ["Kategorija", "Category"],
  ["Odjel / Kategorija", "Department / Category"],
  ["Regija", "Region"],
  ["Grad", "City"],
  ["Skladište", "Warehouse"],
  ["Zona", "Zone"],
  ["Prihod (KM)", "Revenue (KM)"],
  ["Količina (kom)", "Quantity (pcs)"],
  ["Količina", "Quantity"],
  ["Paleta", "Pallets"],
  ["Palete", "Pallets"],
  ["Paketa", "Cases"],
  ["Paketi", "Cases"],
  ["Stavki", "Lines"],
  ["Komada", "Units"],
  ["Bruto masa", "Gross Weight"],
  ["Vrijednost", "Value"],
  ["Trošak dostave", "Delivery Cost"],
  ["Trošak po paleti", "Cost per Pallet"],
  ["Broj tura", "Trips"],
  ["Pređeni km", "Distance (km)"],
  ["Blokirani kapital", "Locked Capital"],
  ["Ukupno Blokirani Kapital", "Total Locked Capital"],
  ["Mrtve Zalihe (>90 dana)", "Dead Stock (>90 Days)"],
  ["Mrtve zalihe (90+ dana)", "Dead Stock (90+ Days)"],
  ["Usporene zalihe (60-90 dana)", "Slow-Moving (60-90 Days)"],
  ["Aktivne zalihe", "Active Stock"],
  ["Dana bez izlaza", "Days Without Exit"],
  ["Zadnji izlaz", "Last Exit"],
  ["Dani pokrivenosti", "Days of Supply"],
  ["Komisionar", "Picker"],
  ["Vozač", "Driver"],
  ["Vozilo", "Vehicle"],
  ["Prevoznik", "Carrier"],
  ["Datum", "Date"],
  ["Vrijeme", "Time"],
  ["Rampa", "Dock"],
  ["Utovar", "Loading"],
  ["Slobodna", "Available"],
  ["Kašnjenje", "Delayed"],
  ["Isporučeno", "Delivered"],
  ["U tranzitu", "In Transit"],
  ["Planirano", "Planned"],
  ["Tačnost", "Accuracy"],
  ["Učinak", "Efficiency"],
  ["Smjene", "Shifts"],
  ["Prva smjena", "First Shift"],
  ["Druga smjena", "Second Shift"],
  ["Treća smjena", "Third Shift"],
  ["Ponedjeljak", "Monday"],
  ["Utorak", "Tuesday"],
  ["Srijeda", "Wednesday"],
  ["Četvrtak", "Thursday"],
  ["Petak", "Friday"],
  ["Subota", "Saturday"],
  ["Nedjelja", "Sunday"],
  ["Januar", "January"],
  ["Februar", "February"],
  ["Mart", "March"],
  ["April", "April"],
  ["Maj", "May"],
  ["Juni", "June"],
  ["Juli", "July"],
  ["August", "August"],
  ["Septembar", "September"],
  ["Oktobar", "October"],
  ["Novembar", "November"],
  ["Decembar", "December"],
  ["UŽIVO", "LIVE"],
  ["PAŽNJA", "ALERT"],
  ["DNEVNO", "DAILY"],
  ["Sve", "All"],
];

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Sortiraj po dužini opadajuće i kompajliraj word-boundary regex za sigurne zamjene
const COMPILED_PHRASES = [...BS_TO_EN_PHRASES]
  .sort((a, b) => b[0].length - a[0].length)
  .map(([bs, en]) => ({
    bs,
    en,
    regex: new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegex(bs)}(?![\\p{L}\\p{N}])`, "gu"),
  }));

const originalTextMap = new WeakMap();
const originalPlaceholderMap = new WeakMap();

export function translateText(text, lang) {
  if (lang !== "en" || !text || typeof text !== "string") return text;
  let result = text;
  for (const { bs, en, regex } of COMPILED_PHRASES) {
    if (result.includes(bs)) {
      result = result.replace(regex, en);
    }
  }
  return result;
}

function applyDomTranslation(root, lang) {
  if (typeof document === "undefined" || !root) return;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      const tag = parent.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT" || tag === "CODE" || tag === "TEXTAREA") {
        return NodeFilter.FILTER_REJECT;
      }
      if (parent.closest("[data-no-translate='true']")) {
        return NodeFilter.FILTER_REJECT;
      }
      if (!node.nodeValue || !node.nodeValue.trim()) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  const nodes = [];
  let current;
  while ((current = walker.nextNode())) {
    nodes.push(current);
  }

  for (const node of nodes) {
    if (!originalTextMap.has(node)) {
      originalTextMap.set(node, node.nodeValue);
    }
    const orig = originalTextMap.get(node);
    const target = lang === "en" ? translateText(orig, "en") : orig;
    if (node.nodeValue !== target) {
      node.nodeValue = target;
    }
  }

  // Prevedi i placeholder atribute na input poljima
  const inputs = root.querySelectorAll ? root.querySelectorAll("input[placeholder]") : [];
  for (const el of inputs) {
    if (!originalPlaceholderMap.has(el)) {
      originalPlaceholderMap.set(el, el.getAttribute("placeholder") || "");
    }
    const orig = originalPlaceholderMap.get(el);
    const target = lang === "en" ? translateText(orig, "en") : orig;
    if (el.getAttribute("placeholder") !== target) {
      el.setAttribute("placeholder", target);
    }
  }
}

const LanguageContext = createContext({
  lang: "bs",
  setLang: () => {},
  toggleLang: () => {},
  t: (bs, en) => bs,
  isEnglish: false,
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState("bs");

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const urlLang = urlParams.get("lang");
      if (urlLang === "en" || urlLang === "bs") {
        setLangState(urlLang);
        window.localStorage.setItem(STORAGE_KEY, urlLang);
        return;
      }
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "bs") {
        setLangState(saved);
      }
    } catch {}
  }, []);

  const setLang = useCallback((nextLang) => {
    const clean = nextLang === "en" ? "en" : "bs";
    setLangState(clean);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, clean);
      } catch {}
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next = prev === "bs" ? "en" : "bs";
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(STORAGE_KEY, next);
        } catch {}
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = lang;

    let rafId = null;
    const runTranslate = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        applyDomTranslation(document.body, lang);
      });
    };

    runTranslate();

    if (lang !== "en") {
      return () => {
        if (rafId) cancelAnimationFrame(rafId);
      };
    }

    const observer = new MutationObserver(() => {
      runTranslate();
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [lang]);

  const t = useCallback(
    (bsText, enText) => (lang === "en" ? enText || translateText(bsText, "en") : bsText),
    [lang]
  );

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        t,
        isEnglish: lang === "en",
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
