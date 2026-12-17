/**
 * High-performance Client-Side IndexedDB & Memory Cache (L1/L2)
 * Provides 0ms instant data retrieval for report matrices, dimension tables, and filters.
 *
 * Otporan na blokiranje verzije (onblocked / onversionchange + 1200ms timeout):
 * ako drugi tab drži stariju DB_VERSION konekciju, keš nikad ne smije zamrznuti učitavanje stranice.
 */

const DB_NAME = "sql_logistika_idb_v2";
const STORE_NAME = "dataset_cache";
const DB_VERSION = 38;
const IDB_TIMEOUT_MS = 1200;
const MAX_L1_ENTRIES = 40;

const memoryL1 = new Map();
let cachedDbInstance = null;
let openPromise = null;

function setL1(key, data, expiresAt) {
  if (memoryL1.has(key)) {
    memoryL1.delete(key);
  } else if (memoryL1.size >= MAX_L1_ENTRIES) {
    const oldestKey = memoryL1.keys().next().value;
    if (oldestKey !== undefined) memoryL1.delete(oldestKey);
  }
  memoryL1.set(key, { data, expiresAt });
}

function getL1(key) {
  const entry = memoryL1.get(key);
  if (!entry) return null;
  if (entry.expiresAt && Date.now() > entry.expiresAt) {
    memoryL1.delete(key);
    return null;
  }
  // LRU refresh
  memoryL1.delete(key);
  memoryL1.set(key, entry);
  return entry.data;
}

function openDB() {
  if (typeof window === "undefined" || !("indexedDB" in window)) {
    return Promise.resolve(null);
  }
  if (cachedDbInstance) {
    return Promise.resolve(cachedDbInstance);
  }
  if (openPromise) {
    return openPromise;
  }

  openPromise = new Promise((resolve) => {
    let settled = false;
    const finish = (db) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (!db) {
        openPromise = null;
      }
      resolve(db);
    };

    const timer = setTimeout(() => {
      console.warn(`[IndexedDB] Timeout (${IDB_TIMEOUT_MS}ms) pri otvaranju v${DB_VERSION} — nastavljam bez L2 disk keša.`);
      finish(null);
    }, IDB_TIMEOUT_MS);

    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (event.oldVersion > 0 && event.oldVersion < DB_VERSION && db.objectStoreNames.contains(STORE_NAME)) {
          db.deleteObjectStore(STORE_NAME);
        }
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "key" });
        }
      };

      request.onblocked = () => {
        console.warn(`[IndexedDB] Upgrade na v${DB_VERSION} je blokiran drugim tabom — prelazim na direktan API dohvat.`);
        finish(null);
      };

      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => {
          try {
            db.close();
          } catch {}
          cachedDbInstance = null;
          openPromise = null;
        };
        db.onclose = () => {
          cachedDbInstance = null;
          openPromise = null;
        };
        if (settled) {
          // Ako je timeout već prošao, sačuvaj instancu za buduće pozive
          cachedDbInstance = db;
          return;
        }
        cachedDbInstance = db;
        finish(db);
      };

      request.onerror = (e) => {
        console.warn("IndexedDB open error:", e);
        finish(null);
      };
    } catch (e) {
      console.warn("IndexedDB open exception:", e);
      finish(null);
    }
  });

  return openPromise;
}

export const idbCache = {
  // Synchronous L1 memory read for immediate component render (LRU + TTL)
  getSync(key) {
    return getL1(key);
  },

  async get(key) {
    const cached = getL1(key);
    if (cached !== null) {
      return cached;
    }

    try {
      const db = await openDB();
      if (!db) return null;

      return await new Promise((resolve) => {
        let settled = false;
        const done = (val) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(val);
        };
        const timer = setTimeout(() => done(null), IDB_TIMEOUT_MS);

        try {
          const tx = db.transaction(STORE_NAME, "readonly");
          const store = tx.objectStore(STORE_NAME);
          const req = store.get(key);

          req.onsuccess = () => {
            const res = req.result;
            if (res) {
              if (res.expiresAt && Date.now() > res.expiresAt) {
                done(null);
              } else {
                setL1(key, res.data, res.expiresAt || Date.now() + 3600000);
                done(res.data);
              }
            } else {
              done(null);
            }
          };

          req.onerror = () => done(null);
        } catch {
          done(null);
        }
      });
    } catch {
      return null;
    }
  },

  async set(key, data, maxAgeMs = 3600000) {
    const expiresAt = Date.now() + maxAgeMs;
    setL1(key, data, expiresAt);

    try {
      const db = await openDB();
      if (!db) return;

      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.put({
        key,
        data,
        timestamp: Date.now(),
        expiresAt,
      });
    } catch (e) {
      console.warn("Failed to write to IndexedDB cache:", e);
    }
  },

  async clear() {
    memoryL1.clear();
    try {
      const db = await openDB();
      if (!db) return;
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).clear();
    } catch (e) {
      console.warn("Failed to clear IndexedDB cache:", e);
    }
  },
};
