"use client";

import React, { createContext, useContext, useState } from "react";

const DEMO_USER = {
  uid: "demo-architect-001",
  email: "silvio.suljic@apex-retail.ba",
  displayName: "Silvio Suljić",
  role: "superadmin",
  department: "Direkcija Logistike & BI Arhitektura",
  title: "Lead BI & Logistics Systems Architect",
  phone: "+387 61 000 100",
  photoURL: null,
  status: "active",
  favoriteFilters: {
    defaultYear: 2026,
    defaultWarehouse: null,
    defaultMonth: null,
    autoRefreshInterval: 0,
  },
};

const AuthContext = createContext({
  user: DEMO_USER,
  role: "superadmin",
  isAuthenticated: true,
  hasServerSession: true,
  isLoading: false,
  loginWithEmail: async () => DEMO_USER,
  loginWithCredentials: async () => DEMO_USER,
  registerUser: async () => ({ success: true }),
  logout: async () => {},
  updateUserProfile: async () => DEMO_USER,
  uploadAvatar: async () => null,
  changePassword: async () => true,
  saveFavoriteFilters: async () => {},
  updateThemePreference: async () => {},
  switchDemoRole: () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(DEMO_USER);
  const [role, setRole] = useState("superadmin");

  const loginWithEmail = async (email) => {
    const updated = { ...user, email: email || user.email };
    setUser(updated);
    return updated;
  };

  const registerUser = async () => ({
    success: true,
    message: "Demo režim: registracija je simulirana lokalno.",
  });

  const logout = async () => {
    // U demo režimu korisnik ostaje prijavljen kako bi mogao nesmetano pregledati sve module
    setUser(DEMO_USER);
    setRole("superadmin");
  };

  const updateUserProfile = async (updates = {}) => {
    const merged = { ...user, ...updates };
    setUser(merged);
    if (updates.role) setRole(updates.role);
    return merged;
  };

  const uploadAvatar = async () => null;

  const changePassword = async () => true;

  const saveFavoriteFilters = async (filters = {}) => {
    const updatedFavorites = { ...(user.favoriteFilters || {}), ...filters };
    await updateUserProfile({ favoriteFilters: updatedFavorites });
  };

  const updateThemePreference = async (newTheme) => {
    await updateUserProfile({ theme: newTheme });
  };

  const switchDemoRole = (newRole) => {
    setRole(newRole);
    setUser((prev) => ({ ...prev, role: newRole }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated: true,
        hasServerSession: true,
        isLoading: false,
        loginWithEmail,
        loginWithCredentials: loginWithEmail,
        registerUser,
        logout,
        updateUserProfile,
        uploadAvatar,
        changePassword,
        saveFavoriteFilters,
        updateThemePreference,
        switchDemoRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
