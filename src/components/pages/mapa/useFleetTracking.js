"use client";

import { useState, useEffect, useCallback, useMemo } from "react";

/**
 * Custom hook za upravljanje telemetrijom vozila, GPS praćenjem i Optimus sesijom.
 * Implementira domensko pravilo iz .agents/rules/domain-logistika.md:
 * - Status 80 i prozor od maksimalno 4 dana za aktivne ture
 * - Zadani interval tihog osvježavanja na 25 sekundi
 */
export function useFleetTracking() {
  const [vehicles, setVehicles] = useState([]);
  const [vehicleKpis, setVehicleKpis] = useState({
    total: 0,
    moving: 0,
    idling: 0,
    stopped: 0,
    avgSpeedMoving: 0,
  });
  const [isVehiclesLive, setIsVehiclesLive] = useState(false);
  const [isVehiclesLoading, setIsVehiclesLoading] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState(null);
  const [trackedVehicle, setTrackedVehicle] = useState(null);
  const [expandedVehicleTours, setExpandedVehicleTours] = useState({});
  const [vehicleSearchQuery, setVehicleSearchQuery] = useState("");
  const [vehicleStatusFilter, setVehicleStatusFilter] = useState("status80");
  const [showVehiclesOnMap, setShowVehiclesOnMap] = useState(true);
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const [sessionInputCookie, setSessionInputCookie] = useState("");
  const [isSessionSubmitting, setIsSessionSubmitting] = useState(false);
  const [sessionStatusMsg, setSessionStatusMsg] = useState(null);

  const loadVehicles = useCallback(async (isSilent = false) => {
    if (!isSilent) setIsVehiclesLoading(true);
    try {
      const res = await fetch("/api/tracking/vehicles");
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.vehicles)) {
          setVehicles(data.vehicles);
          if (data.kpis) setVehicleKpis(data.kpis);
          setIsVehiclesLive(Boolean(data.isLive));
        }
      }
    } catch (err) {
      console.warn("Failed to load vehicle telemetry:", err);
    } finally {
      if (!isSilent) setIsVehiclesLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  // Periodično tiho osvježavanje svakih 25 sekundi (samo dok je tab vidljiv)
  useEffect(() => {
    const timer = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
      loadVehicles(true);
    }, 25000);
    return () => clearInterval(timer);
  }, [loadVehicles]);

  // Ažuriranje Optimus kolačića sesije
  const handleUpdateSession = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!sessionInputCookie.trim()) return;

    setIsSessionSubmitting(true);
    setSessionStatusMsg(null);

    try {
      const res = await fetch("/api/tracking/vehicles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cookie: sessionInputCookie.trim() }),
      });
      const data = await res.json();

      if (data.success) {
        setSessionStatusMsg({
          type: "success",
          text: data.message || "Uspješno povezano sa Optimus portalom!",
        });
        if (Array.isArray(data.vehicles)) {
          setVehicles(data.vehicles);
          if (data.kpis) setVehicleKpis(data.kpis);
          setIsVehiclesLive(true);
        }
        setTimeout(() => {
          setIsSessionModalOpen(false);
          setSessionStatusMsg(null);
          setSessionInputCookie("");
        }, 1600);
      } else {
        setSessionStatusMsg({ type: "error", text: data.error || "Povezivanje nije uspjelo." });
      }
    } catch (err) {
      setSessionStatusMsg({ type: "error", text: err.message || "Mrežna greška pri povezivanju." });
    } finally {
      setIsSessionSubmitting(false);
    }
  };

  // Filtrirana i sortirana lista vozila uz strogi prozor od 4 dana
  const filteredVehicles = useMemo(() => {
    const FOUR_DAYS_MS = 4 * 24 * 60 * 60 * 1000;
    const now = Date.now();

    return vehicles
      .filter((v) => {
        const isMoving = v.speed > 0;
        const isIdling = !isMoving && v.engine;
        const isStopped = !isMoving && !isIdling;
        const tourDate = v.activeTour?.datumTl
          ? new Date(v.activeTour.datumTl.replace(" ", "T")).getTime()
          : null;
        const isTourWithin4Days = tourDate && !isNaN(tourDate) && now - tourDate <= FOUR_DAYS_MS;
        const hasTour = Boolean(v.hasActiveTour || v.activeTour) && isTourWithin4Days;

        if (vehicleStatusFilter === "status80" && !hasTour) return false;
        if (vehicleStatusFilter === "moving" && !isMoving) return false;
        if (vehicleStatusFilter === "idling" && !isIdling) return false;
        if (vehicleStatusFilter === "stopped" && !isStopped) return false;

        if (!vehicleSearchQuery.trim()) return true;
        const q = vehicleSearchQuery.toLowerCase().trim();
        return (
          (v.registration || "").toLowerCase().includes(q) ||
          (v.name || "").toLowerCase().includes(q) ||
          (v.model || "").toLowerCase().includes(q) ||
          (v.driver || "").toLowerCase().includes(q) ||
          (v.program || "").toLowerCase().includes(q) ||
          (v.activeTour?.brojTl && String(v.activeTour.brojTl).includes(q)) ||
          (v.activeTour?.vpjNaziv || "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const aHasTour = Boolean(a.hasActiveTour || a.activeTour);
        const bHasTour = Boolean(b.hasActiveTour || b.activeTour);
        if (aHasTour && !bHasTour) return -1;
        if (!aHasTour && bHasTour) return 1;

        if (a.speed > 0 && b.speed <= 0) return -1;
        if (b.speed > 0 && a.speed <= 0) return 1;
        if (a.speed > 0 && b.speed > 0) return b.speed - a.speed;
        if (a.engine && !b.engine) return -1;
        if (b.engine && !a.engine) return 1;
        return (a.registration || "").localeCompare(b.registration || "");
      });
  }, [vehicles, vehicleStatusFilter, vehicleSearchQuery]);

  const [expandedVehicleGroups, setExpandedVehicleGroups] = useState({});

  const toggleVehicleGroup = (groupName) => {
    setExpandedVehicleGroups((prev) => ({
      ...prev,
      [groupName]: !(prev[groupName] ?? true),
    }));
  };

  const groupedVehicles = useMemo(() => {
    const canonicalOrder = ["LDC Tuzla", "LDC Sarajevo", "DC Mostar", "DC Krajina", "Ostala skladišta"];
    const groups = {};
    canonicalOrder.forEach((g) => {
      groups[g] = [];
    });

    filteredVehicles.forEach((v) => {
      let g = v.hubGroup || "LDC Tuzla";
      if (g.includes("Tuzla")) g = "LDC Tuzla";
      else if (g.includes("Sarajevo")) g = "LDC Sarajevo";
      else if (g.includes("Mostar")) g = "DC Mostar";
      else if (g.includes("Krajina") || g.includes("Dubica") || g.includes("Krajina"))
        g = "DC Krajina";
      else if (!canonicalOrder.includes(g)) g = "Ostala skladišta";

      if (!groups[g]) groups[g] = [];
      groups[g].push(v);
    });

    return groups;
  }, [filteredVehicles]);

  return {
    vehicles,
    vehicleKpis,
    isVehiclesLive,
    isVehiclesLoading,
    selectedVehicleId,
    setSelectedVehicleId,
    trackedVehicle,
    setTrackedVehicle,
    expandedVehicleTours,
    setExpandedVehicleTours,
    vehicleSearchQuery,
    setVehicleSearchQuery,
    vehicleStatusFilter,
    setVehicleStatusFilter,
    showVehiclesOnMap,
    setShowVehiclesOnMap,
    isSessionModalOpen,
    setIsSessionModalOpen,
    sessionInputCookie,
    setSessionInputCookie,
    isSessionSubmitting,
    sessionStatusMsg,
    setSessionStatusMsg,
    handleUpdateSession,
    filteredVehicles,
    groupedVehicles,
    expandedVehicleGroups,
    toggleVehicleGroup,
    loadVehicles,
  };
}

export default useFleetTracking;
