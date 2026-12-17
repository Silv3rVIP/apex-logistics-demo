"use client";

import React, { createContext, useContext, useState, useMemo } from "react";

const GlobalFilterContext = createContext({
  selectedRegion: "All Regions",
  setSelectedRegion: () => {},
  selectedTimeWindow: "mtd",
  setSelectedTimeWindow: () => {},
});

export function GlobalFilterProvider({ children }) {
  const [selectedRegion, setSelectedRegion] = useState("All Regions");
  const [selectedTimeWindow, setSelectedTimeWindow] = useState("mtd");

  const value = useMemo(
    () => ({
      selectedRegion,
      setSelectedRegion,
      selectedTimeWindow,
      setSelectedTimeWindow,
    }),
    [selectedRegion, selectedTimeWindow]
  );

  return (
    <GlobalFilterContext.Provider value={value}>
      {children}
    </GlobalFilterContext.Provider>
  );
}

export function useGlobalFilter() {
  return useContext(GlobalFilterContext);
}
