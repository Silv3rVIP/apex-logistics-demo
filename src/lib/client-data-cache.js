/**
 * Globalni klijentski In-Memory Keš za trenutnu navigaciju (0 ms Stale-While-Revalidate)
 * Podaci ostaju u JavaScript radnoj memoriji (RAM) tokom čitave sesije, preživljavajući
 * promjene ruta i unmount-ovanje stranica.
 */

class ClientDataCache {
  constructor(defaultTtlMs = 15 * 60 * 1000, maxEntries = 50) {
    this.cache = new Map();
    this.inFlightRequests = new Map();
    this.defaultTtlMs = defaultTtlMs;
    this.maxEntries = maxEntries;
  }

  generateKey(keyOrEndpoint, params = null) {
    if (!params) return String(keyOrEndpoint);
    const paramStr = typeof params === "string" ? params : JSON.stringify(params);
    return `${keyOrEndpoint}::${paramStr}`;
  }

  get(key) {
    const entry = this.cache.get(key);
    if (!entry) return null;
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    // LRU osvježenje redoslijeda
    this.cache.delete(key);
    this.cache.set(key, entry);

    const val = entry.data;
    if (val && typeof val === "object" && val.data === undefined) {
      try {
        Object.defineProperty(val, "data", {
          value: val,
          configurable: true,
          enumerable: false,
        });
      } catch (e) {}
    }
    return val;
  }

  getEntry(key) {
    const entry = this.cache.get(key);
    if (!entry) return null;
    return {
      data: entry.data,
      isStale: Date.now() > entry.expiresAt,
      timestamp: entry.timestamp,
    };
  }

  set(key, data, customTtlMs = null) {
    if (data === undefined || data === null) return;
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.maxEntries) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey !== undefined) this.cache.delete(oldestKey);
    }
    const ttl = customTtlMs ?? this.defaultTtlMs;
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      expiresAt: Date.now() + ttl,
    });
  }

  has(key) {
    const entry = this.cache.get(key);
    if (!entry) return false;
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return false;
    }
    return true;
  }

  invalidate(pattern = null) {
    if (!pattern) {
      this.cache.clear();
      return;
    }
    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Preload funkcija - ako zahtjev već nije u toku i nema svježih podataka,
   * pokreće fetch u pozadini i sprema ga u memoriju.
   */
  async prefetch(key, fetcherFn) {
    // Ako već imamo svježe podatke u memoriji, preskoči dupliranje
    const existing = this.getEntry(key);
    if (existing && !existing.isStale) {
      return existing.data;
    }

    // Spriječi paralelno slanje više identičnih mrežnih zahtjeva
    if (this.inFlightRequests.has(key)) {
      return this.inFlightRequests.get(key);
    }

    const promise = (async () => {
      try {
        const data = await fetcherFn();
        if (data) {
          this.set(key, data);
        }
        return data;
      } catch (err) {
        console.warn(`[ClientDataCache] Greška pri prefetchu za ključ ${key}:`, err);
        return null;
      } finally {
        this.inFlightRequests.delete(key);
      }
    })();

    this.inFlightRequests.set(key, promise);
    return promise;
  }
}

// Globalni singleton za preglednik
const globalObj = typeof window !== "undefined" ? window : globalThis;
if (!globalObj.__clientDataCache) {
  globalObj.__clientDataCache = new ClientDataCache();
}

export const clientDataCache = globalObj.__clientDataCache;
