/**
 * Client-Side Offline & Slow-Network Storage Layer (L2 Disk Cache)
 * Uses IndexedDB (via idbCache) with synchronous RAM L1 fallback for high-capacity
 * storage without the 5 MB localStorage quota limits or 500 KB item drops.
 */

import { idbCache } from "./indexed-db-cache";

const STORAGE_PREFIX = "sql_logistika_cache_v2_";
const LEGACY_STORAGE_PREFIX = "sql_logistika_cache_v1_";
const MAX_IDB_AGE_MS = 7 * 24 * 3600 * 1000; // 7 dana

// Automatsko čišćenje legacy localStorage unosa
if (typeof window !== "undefined") {
  try {
    localStorage.removeItem(`${LEGACY_STORAGE_PREFIX}otp_live_active`);
  } catch {}
}

export const offlineStorage = {
  /**
   * Sprema podatke u IndexedDB (L2) i L1 RAM memoriju bez ograničenja veličine
   */
  save(key, data) {
    if (typeof window === "undefined" || !key) return;
    const cacheKey = `${STORAGE_PREFIX}${key}`;
    const entry = {
      timestamp: Date.now(),
      data,
    };

    // 1. Asinhrono spremi u IndexedDB (i sinhrono u idbCache RAM L1) bez blokirajućeg JSON.stringify
    idbCache.set(cacheKey, entry, MAX_IDB_AGE_MS).catch(() => {});

    // 2. Za male, plitke unose (ne velike nizove > 100 redova), zadrži lagani LocalStorage fallback
    const rowCount = Array.isArray(data)
      ? data.length
      : Array.isArray(data?.data)
      ? data.data.length
      : Array.isArray(data?.rows)
      ? data.rows.length
      : 0;
    if (rowCount <= 80) {
      try {
        const serialized = JSON.stringify(entry);
        if (serialized.length < 80000) {
          localStorage.setItem(`${STORAGE_PREFIX}${key}`, serialized);
        }
      } catch {}
    }
  },

  /**
   * Sinhrono čitanje iz L1 RAM keša (0 ms instantni prikaz)
   */
  getSync(key) {
    if (typeof window === "undefined" || !key) return null;
    const cacheKey = `${STORAGE_PREFIX}${key}`;
    const item = idbCache.getSync(cacheKey);
    if (item && item.data !== undefined) {
      return {
        data: item.data,
        cachedAt: new Date(item.timestamp || Date.now()),
        ageMs: Date.now() - (item.timestamp || Date.now()),
      };
    }

    // Provjeri localStorage sinhrono ako još nije u RAM-u
    try {
      const raw = localStorage.getItem(`${STORAGE_PREFIX}${key}`) || localStorage.getItem(`${LEGACY_STORAGE_PREFIX}${key}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          data: parsed.data,
          cachedAt: new Date(parsed.timestamp || Date.now()),
          ageMs: Date.now() - (parsed.timestamp || Date.now()),
        };
      }
    } catch {}

    return null;
  },

  /**
   * Asinhrono čitanje iz IndexedDB diska sa fallbackom na localStorage
   */
  async get(key) {
    if (typeof window === "undefined" || !key) return null;
    const cacheKey = `${STORAGE_PREFIX}${key}`;

    try {
      // 1. Pokušaj dohvata iz IndexedDB
      const item = await idbCache.get(cacheKey);
      if (item && item.data !== undefined) {
        return {
          data: item.data,
          cachedAt: new Date(item.timestamp || Date.now()),
          ageMs: Date.now() - (item.timestamp || Date.now()),
        };
      }
    } catch (err) {
      console.warn("IndexedDB offlineStorage read error:", err);
    }

    // 2. Fallback na localStorage
    try {
      const raw = localStorage.getItem(`${STORAGE_PREFIX}${key}`) || localStorage.getItem(`${LEGACY_STORAGE_PREFIX}${key}`);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      // Migriraj u IndexedDB za buduće pristupe
      idbCache.set(cacheKey, parsed, MAX_IDB_AGE_MS).catch(() => {});
      return {
        data: parsed.data,
        cachedAt: new Date(parsed.timestamp || Date.now()),
        ageMs: Date.now() - (parsed.timestamp || Date.now()),
      };
    } catch {
      return null;
    }
  },

  /**
   * Briše sve keširane unose iz IndexedDB i localStorage
   */
  async clear() {
    if (typeof window === "undefined") return;
    try {
      await idbCache.clear();
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith(STORAGE_PREFIX) || k.startsWith(LEGACY_STORAGE_PREFIX))) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
    } catch (e) {
      console.error("Error clearing offlineStorage:", e);
    }
  },
};
