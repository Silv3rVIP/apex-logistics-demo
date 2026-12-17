"use client";

import { useState, useEffect, useCallback, useRef } from "react";

const SLIDE_DURATION_MS = 20000;
const VEHICLE_REFRESH_MS = 60000;
const KPI_REFRESH_MS = 300000;

export const TV_SLIDES = [
  { id: "map", label: "Mapa Objekata & Flote", shortLabel: "1. Mapa Mreže" },
  { id: "ldc", label: "LDC Kompleks & Skladišne Zone", shortLabel: "2. LDC & Zone" },
  { id: "ops", label: "Regionalni Puls & Aktivne Ture", shortLabel: "3. Regije & Ture" },
];

export function useTvDashboardState() {
  const [tvData, setTvData] = useState(null);
  const [mapData, setMapData] = useState({ stores: [], kpis: {} });
  const [vehiclesData, setVehiclesData] = useState({
    vehicles: [],
    kpis: { total: 0, moving: 0, idling: 0, stopped: 0, avgSpeedMoving: 0 },
    isLive: false,
  });
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [lastUpdatedAt, setLastUpdatedAt] = useState(null);

  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [slideProgress, setSlideProgress] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [now, setNow] = useState(() => new Date());

  const slideStartRef = useRef(Date.now());

  const fetchTvAndMap = useCallback(async (isSilent = false) => {
    try {
      const [tvRes, mapRes] = await Promise.allSettled([
        fetch("/api/kpi/tv", { cache: "no-store" }),
        fetch("/api/kpi/mapa", { cache: "no-store" }),
      ]);

      if (tvRes.status === "fulfilled" && tvRes.value.ok) {
        const json = await tvRes.value.json();
        if (json?.success) {
          setTvData(json);
          setLastUpdatedAt(new Date());
        }
      }

      if (mapRes.status === "fulfilled" && mapRes.value.ok) {
        const json = await mapRes.value.json();
        if (json?.stores) {
          setMapData({
            stores: json.stores || [],
            kpis: json.kpis || {},
          });
        }
      }
    } catch (err) {
      console.warn("TV KPI/Map fetch warning:", err);
    } finally {
      if (!isSilent) {
        setIsInitialLoading(false);
      }
    }
  }, []);

  const fetchVehicles = useCallback(async () => {
    try {
      const res = await fetch("/api/tracking/vehicles", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        if (json?.success && Array.isArray(json.vehicles)) {
          setVehiclesData({
            vehicles: json.vehicles,
            kpis: json.kpis || { total: 0, moving: 0, idling: 0, stopped: 0, avgSpeedMoving: 0 },
            isLive: Boolean(json.isLive),
          });
          setLastUpdatedAt(new Date());
        }
      }
    } catch (err) {
      console.warn("TV vehicle tracking fetch warning:", err);
    }
  }, []);

  // Dinamičko proporcionalno skaliranje root font-size (rem) da cijeli ekran stane na 100% browser zoomu
  // bez obzira da li TV prijavljuje 960x540, 1280x720, 1920x1080 ili 3840x2160
  useEffect(() => {
    if (typeof window === "undefined") return;
    const applyTvScale = () => {
      const w = window.innerWidth || 1920;
      const h = window.innerHeight || 1080;
      const scale = Math.min(w / 1760, h / 990);
      const px = Math.max(8, Math.min(22, 16 * scale));
      document.documentElement.style.fontSize = `${px.toFixed(2)}px`;
    };
    applyTvScale();
    window.addEventListener("resize", applyTvScale);
    return () => {
      window.removeEventListener("resize", applyTvScale);
      document.documentElement.style.fontSize = "";
    };
  }, []);

  // Inicijalno učitavanje
  useEffect(() => {
    fetchTvAndMap(false);
    fetchVehicles();
  }, [fetchTvAndMap, fetchVehicles]);

  // Periodično tiho osvježavanje (Flota 60s, KPI 5min)
  useEffect(() => {
    const vehicleTimer = setInterval(fetchVehicles, VEHICLE_REFRESH_MS);
    const kpiTimer = setInterval(() => fetchTvAndMap(true), KPI_REFRESH_MS);
    return () => {
      clearInterval(vehicleTimer);
      clearInterval(kpiTimer);
    };
  }, [fetchVehicles, fetchTvAndMap]);

  // Sat uživo (svake sekunde)
  useEffect(() => {
    const clockTimer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(clockTimer);
  }, []);

  // Rotacija slajdova i glatki progress bar
  useEffect(() => {
    if (isPaused) return;
    slideStartRef.current = Date.now();
    setSlideProgress(0);

    const tick = setInterval(() => {
      const elapsed = Date.now() - slideStartRef.current;
      if (elapsed >= SLIDE_DURATION_MS) {
        slideStartRef.current = Date.now();
        setSlideProgress(0);
        setActiveSlide((prev) => (prev + 1) % TV_SLIDES.length);
      } else {
        setSlideProgress(Math.min(100, (elapsed / SLIDE_DURATION_MS) * 100));
      }
    }, 200);

    return () => clearInterval(tick);
  }, [activeSlide, isPaused]);

  const goToSlide = useCallback((idx) => {
    const safeIdx = ((idx % TV_SLIDES.length) + TV_SLIDES.length) % TV_SLIDES.length;
    slideStartRef.current = Date.now();
    setSlideProgress(0);
    setActiveSlide(safeIdx);
  }, []);

  const nextSlide = useCallback(() => {
    goToSlide(activeSlide + 1);
  }, [activeSlide, goToSlide]);

  const prevSlide = useCallback(() => {
    goToSlide(activeSlide - 1);
  }, [activeSlide, goToSlide]);

  const togglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (typeof document === "undefined") return;
    try {
      const active = Boolean(
        document.fullscreenElement ||
          document.webkitFullscreenElement ||
          document.mozFullScreenElement
      );
      if (!active) {
        const el = document.documentElement;
        if (el.requestFullscreen) await el.requestFullscreen();
        else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
      } else {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) await document.webkitExitFullscreen();
      }
    } catch (err) {
      console.warn("TV fullscreen toggle fallback:", err);
    }
  }, []);

  // Praćenje fullscreen događaja i prečica na tastaturi / daljinskom
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(
        Boolean(
          document.fullscreenElement ||
            document.webkitFullscreenElement ||
            document.mozFullScreenElement
        )
      );
    };
    const onKeyDown = (e) => {
      if (e.key === "ArrowRight") nextSlide();
      else if (e.key === "ArrowLeft") prevSlide();
      else if (e.key === " ") {
        e.preventDefault();
        togglePause();
      } else if (e.key === "f" || e.key === "F") {
        toggleFullscreen();
      }
    };
    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("webkitfullscreenchange", onFsChange);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [nextSlide, prevSlide, togglePause, toggleFullscreen]);

  const manualRefresh = useCallback(() => {
    fetchTvAndMap(true);
    fetchVehicles();
  }, [fetchTvAndMap, fetchVehicles]);

  return {
    tvData,
    mapData,
    vehiclesData,
    isInitialLoading,
    lastUpdatedAt,
    activeSlide,
    isPaused,
    slideProgress,
    isFullscreen,
    now,
    goToSlide,
    nextSlide,
    prevSlide,
    togglePause,
    toggleFullscreen,
    manualRefresh,
  };
}
