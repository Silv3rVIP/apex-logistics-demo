"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "./auth-context";

const ThemeContext = createContext({
  theme: "light",
  toggleTheme: () => {},
  setThemeMode: () => {},
  isDark: false,
  mounted: false,
});

export function ThemeProvider({ children }) {
  const { user, updateThemePreference } = useAuth();
  const [theme, setTheme] = useState("light");
  const [mounted, setMounted] = useState(false);
  const userSyncedRef = useRef(false);

  // Inicijalno čitanje iz localStorage ili korisničkog profila (po defaultu "light")
  useEffect(() => {
    let initial = "light";
    try {
      const saved = localStorage.getItem("logistika_theme");
      if (saved === "dark" || saved === "light") {
        initial = saved;
      } else {
        // Ako je bila neispravna vrijednost (npr. "[object Object]"), očisti je
        if (saved) {
          localStorage.removeItem("logistika_theme");
        }
        if (user?.theme === "dark" || user?.theme === "light") {
          initial = user.theme;
          localStorage.setItem("logistika_theme", initial);
        }
      }
    } catch (e) {}

    setTheme(initial);
    if (typeof document !== "undefined") {
      if (initial === "dark") {
        document.documentElement.classList.add("dark");
        document.documentElement.classList.remove("light");
      } else {
        document.documentElement.classList.remove("dark");
        document.documentElement.classList.add("light");
      }
      document.documentElement.style.colorScheme = initial;
    }
    setMounted(true);
  }, []);

  // Automatska sinhronizacija sa prijavljenim korisnikom ako ima snimljene postavke
  useEffect(() => {
    if (user?.theme && (user.theme === "dark" || user.theme === "light") && !userSyncedRef.current) {
      userSyncedRef.current = true;
      const saved = localStorage.getItem("logistika_theme");
      // Ako u localStorage nema postavke, primijeni temu iz profila korisnika
      if ((!saved || (saved !== "dark" && saved !== "light")) && user.theme !== theme) {
        setTheme(user.theme);
        if (typeof document !== "undefined") {
          if (user.theme === "dark") {
            document.documentElement.classList.add("dark");
            document.documentElement.classList.remove("light");
          } else {
            document.documentElement.classList.remove("dark");
            document.documentElement.classList.add("light");
          }
          document.documentElement.style.colorScheme = user.theme;
        }
        try {
          localStorage.setItem("logistika_theme", user.theme);
        } catch (e) {}
      }
    }
  }, [user?.theme, theme]);

  // Ručna promjena teme (čuva se u localStorage i u korisničkom profilu u Firestore-u)
  const toggleTheme = useCallback(
    (forced) => {
      // forced mora biti striktno string "dark" ili "light", inače ignorisati (jer React onClick šalje SyntheticEvent)
      const explicitMode =
        typeof forced === "string" && (forced === "dark" || forced === "light") ? forced : null;

      setTheme((prevTheme) => {
        const next = explicitMode || (prevTheme === "dark" ? "light" : "dark");

        // 1. Ažuriraj DOM odmah
        if (typeof document !== "undefined") {
          if (next === "dark") {
            document.documentElement.classList.add("dark");
            document.documentElement.classList.remove("light");
          } else {
            document.documentElement.classList.remove("dark");
            document.documentElement.classList.add("light");
          }
          document.documentElement.style.colorScheme = next;
        }

        // 2. Trajno spremi u localStorage
        try {
          localStorage.setItem("logistika_theme", next);
        } catch (e) {}

        // 3. Trajno spremi u kolačić (za SSR)
        try {
          document.cookie = `logistika_theme=${next}; path=/; max-age=31536000; SameSite=Lax`;
        } catch (e) {}

        // 4. Ako je korisnik prijavljen, trajno snimi u Firestore profil korisnika
        if (user?.uid && typeof updateThemePreference === "function") {
          updateThemePreference(next).catch((err) => {
            console.warn("Greška pri snimanju teme za korisnika:", err);
          });
        }

        return next;
      });
    },
    [user?.uid, updateThemePreference]
  );

  const isDark = theme === "dark";

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setThemeMode: toggleTheme, isDark, mounted }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
