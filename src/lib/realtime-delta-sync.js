import { unpackFromColumnar } from "./tabular-pack.js";

/**
 * Checks for and fetches real-time delta changes from the server.
 * Returns null if no timestamp provided, or { hasChanges: false }, or { hasChanges: true, rows, count, timestamp }.
 */
export async function checkAndFetchCdArtikliDelta(sinceTimestamp, options = {}) {
  if (!sinceTimestamp) return null;
  const { limit = 500 } = options;

  try {
    const url = `/api/matrix/cd-artikli/delta?since=${encodeURIComponent(
      sinceTimestamp
    )}&format=tabular&limit=${limit}`;

    const res = await fetch(url, {
      headers: {
        "Cache-Control": "no-cache",
      },
    });

    if (!res.ok) {
      if (res.status === 304) {
        return { hasChanges: false, count: 0 };
      }
      return null;
    }

    const json = await res.json();
    if (!json.success || !json.hasChanges) {
      return { hasChanges: false, count: 0, timestamp: json.timestamp };
    }

    const unpackedRows = unpackFromColumnar(json);

    return {
      hasChanges: true,
      isDelta: true,
      count: json.count || unpackedRows.length,
      timestamp: json.timestamp || new Date().toISOString(),
      rows: unpackedRows,
    };
  } catch (err) {
    console.warn("Background delta check skipped:", err.message);
    return null;
  }
}

/**
 * Merges delta rows into existing dataset by ArtikalSifra.
 * Updates changed fields in place and appends any brand-new items.
 */
export function mergeCdArtikliDelta(currentRows, deltaRows) {
  if (!Array.isArray(deltaRows) || deltaRows.length === 0) {
    return currentRows;
  }
  if (!Array.isArray(currentRows) || currentRows.length === 0) {
    return deltaRows;
  }

  const deltaMap = new Map();
  for (let i = 0; i < deltaRows.length; i++) {
    const d = deltaRows[i];
    if (d.ArtikalSifra) {
      deltaMap.set(d.ArtikalSifra, d);
    }
  }

  let hasUpdates = false;
  const merged = currentRows.map((item) => {
    const updated = deltaMap.get(item.ArtikalSifra);
    if (updated) {
      hasUpdates = true;
      deltaMap.delete(item.ArtikalSifra); // Handled
      return { ...item, ...updated };
    }
    return item;
  });

  // Any brand new items that appeared today
  if (deltaMap.size > 0) {
    for (const newItem of deltaMap.values()) {
      merged.push(newItem);
    }
    hasUpdates = true;
  }

  return hasUpdates ? merged : currentRows;
}
