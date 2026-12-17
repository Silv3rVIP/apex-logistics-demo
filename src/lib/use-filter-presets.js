"use client";

import { useState, useEffect, useCallback } from "react";

/**
 * useFilterPresets
 * Manages user-saved bookmark presets for filters per report page.
 */
export function useFilterPresets(pageKey) {
  const storageKey = `sql_logistika_presets_${pageKey}`;

  const [presets, setPresets] = useState(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const savePreset = useCallback(
    (name, filters) => {
      if (!name || !name.trim()) return;
      const cleanName = name.trim();
      const newPreset = {
        id: `preset_${Date.now()}`,
        name: cleanName,
        createdAt: new Date().toISOString(),
        filters,
      };

      setPresets((prev) => {
        const next = [...prev.filter((p) => p.name !== cleanName), newPreset];
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {}
        return next;
      });
      return newPreset;
    },
    [storageKey]
  );

  const deletePreset = useCallback(
    (presetId) => {
      setPresets((prev) => {
        const next = prev.filter((p) => p.id !== presetId);
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    [storageKey]
  );

  return {
    presets,
    savePreset,
    deletePreset,
  };
}
