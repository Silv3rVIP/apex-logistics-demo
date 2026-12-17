"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { usePathname } from "next/navigation";
import { PHRASE_PAIRS, WORD_PAIRS } from "@/lib/i18n-dictionary";

const STORAGE_KEY = "apex_demo_lang";

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchCase(source, replacement) {
  if (!source || !replacement) return replacement;
  // Ako je cijeli izvor velikim slovima (i ima barem 2 slova)
  const letters = source.replace(/[^\p{L}]/gu, "");
  if (letters.length >= 2 && letters === letters.toUpperCase()) {
    return replacement.toUpperCase();
  }
  // Ako je cijeli izvor malim slovima
  if (letters.length >= 2 && letters === letters.toLowerCase()) {
    return replacement.toLowerCase();
  }
  // Ako počinje velikim slovom, zadrži veliko početno slovo
  if (/^\p{Lu}/u.test(source) && /^\p{Ll}/u.test(replacement)) {
    return replacement.charAt(0).toUpperCase() + replacement.slice(1);
  }
  return replacement;
}

// 1. Kompajlirane fraze (duže prvo, case-insensitive, word-boundary)
const COMPILED_PHRASES = [...PHRASE_PAIRS]
  .sort((a, b) => b[0].length - a[0].length)
  .map(([bs, en]) => ({
    bsLower: bs.toLowerCase(),
    en,
    regex: new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegex(bs)}(?![\\p{L}\\p{N}])`, "giu"),
  }));

// 2. Mapa pojedinačnih riječi (brzi O(1) lookup po tokenu — bez stotina regexa!)
const WORD_MAP = new Map();
for (const [bs, en] of WORD_PAIRS) {
  const key = bs.toLowerCase();
  if (!WORD_MAP.has(key)) {
    WORD_MAP.set(key, en);
  }
}

// 3. Zaštićeni tokeni koji se NIKADA ne diraju u word-passu (imena, gradovi, skraćenice)
const PROTECTED_TOKENS = new Set([
  "ldc", "dc", "vp", "mp", "vpj", "mpj", "pj", "km", "kg", "wms", "otp", "tsl", "kpi", "bi", "sql",
  "dax", "erp", "ftl", "otif", "dos", "oos", "abc", "xyz", "sku", "skus", "ko", "pl", "cd", "amb",
  "vip", "pdf", "xlsx", "csv", "json", "cad", "gps", "rbac", "a4", "uht", "eu", "bih", "tv", "led",
  "tuzla", "sarajevo", "mostar", "bihać", "bihac", "zenica", "brčko", "brcko", "bijeljina", "doboj",
  "travnik", "cazin", "gradačac", "gradacac", "gračanica", "gracanica", "lukavac", "živinice",
  "zivinice", "srebrenik", "zvornik", "ilidža", "ilidza", "visoko", "kakanj", "goražde", "gorazde",
  "konjic", "livno", "trebinje", "prijedor", "banja", "luka", "sanski", "most", "jajce", "široki",
  "brijeg", "čapljina", "kladuša", "velika", "krajina", "apex", "silvio", "suljić", "suljic",
  "danube", "alpenfresh", "nordiccold", "adriatic", "mediteran", "prima", "balkan", "pannonia",
  "dinaric", "sava", "modena", "idared", "edamer", "penne", "gold", "ocean", "nofrost", "fabric",
  "vertipaq", "azure", "ctrl", "esc", "live", "demo", "bs", "en",
]);

const WORD_TOKEN_RE = /[\p{L}]+/gu;

export function translateText(text, lang) {
  if (lang !== "en" || !text || typeof text !== "string") return text;
  if (text.trim().length === 0) return text;
  // Preskoči čiste brojeve/datume/kodove
  if (/^[\d\s.,:%+\-/€$#()•–—]+$/.test(text)) return text;

  let result = text;
  const lowerCheck = result.toLowerCase();

  // Pass 1: Tačne fraze i rečenice (najprirodniji prevod)
  for (const { bsLower, en, regex } of COMPILED_PHRASES) {
    if (lowerCheck.includes(bsLower) || result.toLowerCase().includes(bsLower)) {
      result = result.replace(regex, (matched) => matchCase(matched, en));
    }
  }

  // Pass 2: Riječ-po-riječ prevod svih preostalih bosanskih riječi (O(tokens))
  result = result.replace(WORD_TOKEN_RE, (token) => {
    const low = token.toLowerCase();
    if (PROTECTED_TOKENS.has(low)) return token;
    const hit = WORD_MAP.get(low);
    if (!hit) return token;
    // Nemoj prevoditi jednoslovne veznike "u"/"i" ako stoje sami kao oznaka zone ili rimski broj I
    if (token.length === 1 && token === token.toUpperCase() && (low === "i" || low === "u")) {
      return token;
    }
    return matchCase(token, hit);
  });

  return result;
}

const originalTextMap = new WeakMap();
const translatedTextMap = new WeakMap();
const originalAttrMap = new WeakMap();
let originalDocTitle = null;

function applyDomTranslation(root, lang) {
  if (typeof document === "undefined" || !root) return;

  // 1. Prevedi browser tab naslov
  if (originalDocTitle === null) {
    originalDocTitle = document.title;
  }
  const targetTitle = lang === "en" ? translateText(originalDocTitle, "en") : originalDocTitle;
  if (document.title !== targetTitle) {
    document.title = targetTitle;
  }

  // 2. Prođi kroz SVE tekstualne čvorove (HTML + SVG + Recharts + Leaflet + Radix portali)
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      const tag = parent.tagName?.toUpperCase();
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT" || tag === "TEXTAREA") {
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
    const curVal = node.nodeValue;
    // Ako je React promijenio sadržaj čvora u nešto novo (što nije naš prethodni EN prevod), ažuriraj original!
    if (!originalTextMap.has(node) || (lang === "en" && translatedTextMap.get(node) !== curVal)) {
      if (lang === "bs" || translatedTextMap.get(node) !== curVal) {
        originalTextMap.set(node, curVal);
      }
    }
    const orig = originalTextMap.get(node);
    const target = lang === "en" ? translateText(orig, "en") : orig;
    if (curVal !== target) {
      node.nodeValue = target;
    }
    if (lang === "en") {
      translatedTextMap.set(node, target);
    } else {
      translatedTextMap.delete(node);
    }
  }

  // 3. Prevedi placeholder, title i aria-label atribute
  if (root.querySelectorAll) {
    const els = root.querySelectorAll("[placeholder], [title], [aria-label]");
    for (const el of els) {
      if (el.closest("[data-no-translate='true']")) continue;
      let saved = originalAttrMap.get(el);
      if (!saved) {
        saved = {};
        originalAttrMap.set(el, saved);
      }
      for (const attr of ["placeholder", "title", "aria-label"]) {
        const val = el.getAttribute(attr);
        if (!val) continue;
        if (saved[attr] === undefined) {
          saved[attr] = val;
        }
        const orig = saved[attr];
        const target = lang === "en" ? translateText(orig, "en") : orig;
        if (val !== target) {
          el.setAttribute(attr, target);
        }
      }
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
  const pathname = usePathname();
  const [lang, setLangState] = useState("bs");
  const isApplyingRef = useRef(false);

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
      if (isApplyingRef.current) return;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        isApplyingRef.current = true;
        try {
          applyDomTranslation(document.body, lang);
        } finally {
          // Oslobodi guard u narednom mikro-tiku nakon što observer primi batch
          setTimeout(() => {
            isApplyingRef.current = false;
          }, 0);
        }
      });
    };

    runTranslate();
    // Dodatni prolaz nakon što se asinhroni klijentski podaci renderuju na novoj ruti
    const t1 = setTimeout(runTranslate, 150);
    const t2 = setTimeout(runTranslate, 550);

    if (lang !== "en") {
      return () => {
        if (rafId) cancelAnimationFrame(rafId);
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }

    const observer = new MutationObserver(() => {
      if (!isApplyingRef.current) {
        runTranslate();
      }
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(t1);
      clearTimeout(t2);
      observer.disconnect();
    };
  }, [lang, pathname]);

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
