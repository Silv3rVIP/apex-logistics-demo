"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { useAuth } from "@/lib/auth-context";
import { getDefaultPermissions } from "@/config/rolesConfig";

const PermissionsContext = createContext({
  matrix: {},
  isLoaded: false,
  isAdminRole: false,
  canView: () => true,
  canEdit: () => false,
  canExport: () => true,
  refreshPermissions: () => {},
});

const ADMIN_ROLES = new Set(["superadmin", "admin"]);

export function PermissionsProvider({ children }) {
  const { role, isAuthenticated } = useAuth();
  const [matrix, setMatrix] = useState(() => getDefaultPermissions());
  const [isLoaded, setIsLoaded] = useState(false);

  const fetchMatrix = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/roles");
      if (res.ok) {
        const json = await res.json();
        if (json?.success && json?.permissions && typeof json.permissions === "object") {
          const defaults = getDefaultPermissions();
          const merged = { ...defaults };
          for (const [roleId, perms] of Object.entries(json.permissions)) {
            merged[roleId] = {
              ...(defaults[roleId] || {}),
              ...(perms || {}),
            };
          }
          setMatrix(merged);
        }
      }
    } catch {
      // Fallback na podrazumijevane dozvole iz rolesConfig.js
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    fetchMatrix();
  }, [fetchMatrix]);

  const effectiveRole = (role || "viewer").toLowerCase();
  const isAdminRole = isAuthenticated && ADMIN_ROLES.has(effectiveRole);

  const getModulePerms = useCallback(
    (moduleId) => {
      if (!moduleId) return { view: true, edit: false, export: true };
      if (effectiveRole === "superadmin") {
        return { view: true, edit: true, export: true };
      }
      const rolePerms = matrix[effectiveRole] || matrix.viewer || {};
      const modPerms = rolePerms[moduleId];
      if (!modPerms) {
        // Ako modul još nije definisan u matrici, dozvoli pregled za prijavljene (osim postavki)
        const isSettingsModule = String(moduleId).startsWith("postavke") || moduleId === "administracija" || moduleId === "uloge";
        return {
          view: isSettingsModule ? isAdminRole : true,
          edit: isAdminRole,
          export: !isSettingsModule || isAdminRole,
        };
      }
      return modPerms;
    },
    [effectiveRole, matrix, isAdminRole]
  );

  const canView = useCallback((moduleId) => Boolean(getModulePerms(moduleId)?.view), [getModulePerms]);
  const canEdit = useCallback((moduleId) => Boolean(getModulePerms(moduleId)?.edit), [getModulePerms]);
  const canExport = useCallback((moduleId) => Boolean(getModulePerms(moduleId)?.export), [getModulePerms]);

  const value = useMemo(
    () => ({
      matrix,
      isLoaded,
      isAdminRole,
      canView,
      canEdit,
      canExport,
      refreshPermissions: fetchMatrix,
    }),
    [matrix, isLoaded, isAdminRole, canView, canEdit, canExport, fetchMatrix]
  );

  return (
    <PermissionsContext.Provider value={value}>
      {children}
    </PermissionsContext.Provider>
  );
}

export function usePermissions() {
  return useContext(PermissionsContext);
}

export function usePermission(moduleId) {
  const { canView, canEdit, canExport, isAdminRole } = usePermissions();
  return useMemo(
    () => ({
      canView: canView(moduleId),
      canEdit: canEdit(moduleId),
      canExport: canExport(moduleId),
      isAdminRole,
    }),
    [moduleId, canView, canEdit, canExport, isAdminRole]
  );
}
