/**
 * LDC Layout Persistence Store (Demo LocalStorage + CAD Seed)
 */

const LOCAL_KEY_PREFIX = "apex_demo_ldc_editor_v3";

export function getLocalStorageKey(warehouseId = "tuzla") {
  return warehouseId === "tuzla" ? LOCAL_KEY_PREFIX : `${LOCAL_KEY_PREFIX}_${warehouseId}`;
}

export function loadLocalDraft(warehouseId = "tuzla") {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(getLocalStorageKey(warehouseId));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function saveLocalDraft(warehouseId = "tuzla", elements = []) {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(getLocalStorageKey(warehouseId), JSON.stringify(elements));
    return true;
  } catch {
    return false;
  }
}

export function clearLocalDraft(warehouseId = "tuzla") {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(getLocalStorageKey(warehouseId));
  } catch {}
}

export async function loadWarehouseLayout(warehouseId = "tuzla", seedElements = []) {
  const local = loadLocalDraft(warehouseId);
  if (local) {
    return {
      elements: local,
      source: "local",
      meta: {
        updatedAt: new Date().toISOString(),
        updatedBy: "Silvio Suljić (Demo)",
        versionNote: "Lokalni demo nacrt",
        elementsCount: local.length,
      },
    };
  }
  return {
    elements: seedElements,
    source: "seed",
    meta: {
      updatedAt: null,
      updatedBy: "CAD Seed",
      versionNote: "Fabrički CAD tlocrt (Apex LDC)",
      elementsCount: seedElements.length,
    },
  };
}

export async function publishWarehouseLayout(warehouseId = "tuzla", elements = [], user = null, versionNote = "") {
  saveLocalDraft(warehouseId, elements);
  return {
    success: true,
    warehouseId,
    elementsCount: elements.length,
    updatedAt: new Date().toISOString(),
    updatedBy: user?.displayName || "Silvio Suljić (Demo)",
    versionNote: versionNote || "Demo objava (LocalStorage)",
  };
}
