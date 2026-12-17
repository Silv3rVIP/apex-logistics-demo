"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  Building2,
  Store,
  Navigation,
  Layers,
  Eye,
  EyeOff,
  Crosshair,
  Maximize2,
  Minimize2,
  Warehouse,
  MapPin,
  Truck,
  ChevronDown,
  ChevronUp,
  X,
  Calendar,
  Moon,
  Compass,
  Sun,
  Globe,
  Mountain,
  Map as MapIcon,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip } from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/auth-context";
import { LOGISTICS_HUBS, REGION_COLORS, TILE_LAYERS } from "./BiHMapConstants";
import { DISTRIBUTION_PLAN_BY_PJ } from "@/lib/data/distribution-plan-by-pj";

const THEME_ICONS = {
  Truck,
  Navigation,
  Building2,
  Moon,
  Compass,
  Globe,
  Mountain,
  Map: MapIcon,
  Sun,
};

const THEME_CATEGORIES = [
  "Logistika & Transport",
  "Noćne / Dispečerske",
  "Satelit & Reljef",
  "Standardne & Čiste",
];

const DAY_NAMES = {
  pon: "Ponedjeljak",
  uto: "Utorak",
  sri: "Srijeda",
  cet: "Četvrtak",
  pet: "Petak",
  sub: "Subota",
};

export default function BiHMap({
  stores = [],
  vehicles = [],
  showVehicles = true,
  onToggleShowVehicles = null,
  selectedVehicleId = null,
  onSelectVehicle = () => {},
  selectedStoreId = null,
  onSelectStore = () => {},
  selectedRegion = "All",
  selectedType = "All",
  planFilterState = null,
  onClearPlanFilter = null,
  isTablePanelOpen = true,
  isFullscreen = false,
  onToggleFullscreen = () => {},
  trackedVehicle = null,
  onTrackVehicle = null,
  onStopTracking = null,
  className = "",
}) {
  const mapContainerRef = useRef(null);
  const outerContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);
  const routesLayerRef = useRef(null);
  const hubsLayerRef = useRef(null);
  const vehiclesLayerRef = useRef(null);
  const tourRouteLayerRef = useRef(null);
  const vehicleMarkersMapRef = useRef(new Map());
  const lastTrackedRequestRef = useRef(null);
  const [isTrackingPaused, setIsTrackingPaused] = useState(false);
  const trackedVehicleRef = useRef(trackedVehicle);
  trackedVehicleRef.current = trackedVehicle;
  const onTrackVehicleRef = useRef(onTrackVehicle);
  onTrackVehicleRef.current = onTrackVehicle;
  const onSelectVehicleRef = useRef(onSelectVehicle);
  onSelectVehicleRef.current = onSelectVehicle;
  const onSelectStoreRef = useRef(onSelectStore);
  onSelectStoreRef.current = onSelectStore;
  const onStopTrackingRef = useRef(onStopTracking);
  onStopTrackingRef.current = onStopTracking;
  const openPopupVehicleIdRef = useRef(null);
  const openPopupStoreIdRef = useRef(null);
  const baseTileLayerRef = useRef(null);
  const overlayTileLayerRef = useRef(null);

  const { user, updateUserProfile } = useAuth();

  const [currentTileLayer, setCurrentTileLayer] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const userKey = user?.uid ? `apex_map_tile_theme_${user.uid}` : null;
        if (userKey) {
          const userSaved = localStorage.getItem(userKey);
          if (userSaved && TILE_LAYERS[userSaved]) return userSaved;
        }
        if (user?.mapTheme && TILE_LAYERS[user?.mapTheme]) {
          return user.mapTheme;
        }
        const saved = localStorage.getItem("apex_map_tile_theme");
        if (saved && TILE_LAYERS[saved]) {
          return saved;
        }
      } catch (e) {
        // ignore
      }
    }
    return "fiordColor";
  });

  // Keep layer in sync if user profile loads or changes
  useEffect(() => {
    if (user?.mapTheme && TILE_LAYERS[user.mapTheme]) {
      setCurrentTileLayer(user.mapTheme);
    } else if (user?.uid && typeof window !== "undefined") {
      const userSaved = localStorage.getItem(`apex_map_tile_theme_${user.uid}`);
      if (userSaved && TILE_LAYERS[userSaved]) {
        setCurrentTileLayer(userSaved);
      }
    }
  }, [user?.uid, user?.mapTheme]);

  const handleTileLayerChange = useCallback((layerKey) => {
    if (!TILE_LAYERS[layerKey]) return;
    setCurrentTileLayer(layerKey);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("apex_map_tile_theme", layerKey);
        if (user?.uid) {
          localStorage.setItem(`apex_map_tile_theme_${user.uid}`, layerKey);
        }
      } catch (e) {
        // ignore
      }
    }

    if (user?.uid && updateUserProfile) {
      updateUserProfile({ mapTheme: layerKey }).catch((err) => {
        console.warn("Failed to persist map theme to profile:", err);
      });
    }
  }, [user?.uid, updateUserProfile]);

  const [showLogisticsLines, setShowLogisticsLines] = useState(false);
  const [internalShowVehicles, setInternalShowVehicles] = useState(true);
  const [filterActiveToursOnly, setFilterActiveToursOnly] = useState(true);
  const [hoveredEntity, setHoveredEntity] = useState(null);
  const [isLegendCollapsed, setIsLegendCollapsed] = useState(false);
  const [renderedStoreCount, setRenderedStoreCount] = useState(0);
  const [currentZoom, setCurrentZoom] = useState(8);

  const effectiveShowVehicles = onToggleShowVehicles !== null ? showVehicles : internalShowVehicles;

  // Window global bridge for popup sector clicks
  useEffect(() => {
    window.__selectStoreFromMap = (id) => {
      onSelectStore(id);
    };
    return () => {
      delete window.__selectStoreFromMap;
    };
  }, [onSelectStore]);

  // Reset view to center of Bosnia and Herzegovina and deselect everything
  const handleResetView = useCallback(() => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([44.2, 17.8], 8, { animate: true });
    }
    onSelectVehicle(null);
    onSelectStore(null);
  }, [onSelectVehicle, onSelectStore]);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [44.2, 17.8],
        zoom: 8,
        minZoom: 6,
        maxZoom: 18,
        zoomControl: false,
      });

      // Position Leaflet zoom controls in bottom-right corner to prevent top-right collisions
      L.control.zoom({ position: "bottomright" }).addTo(map);

      // Listen to zoom changes for LOD
      map.on("zoomend", () => {
        setCurrentZoom(map.getZoom());
      });

      // Empty map click: Deselect everything (vehicle, store, tracking, tour layer) and close popups
      map.on("click", (e) => {
        if (e.originalEvent && e.originalEvent.__leaflet_handled) return;
        openPopupVehicleIdRef.current = null;
        openPopupStoreIdRef.current = null;
        onSelectVehicleRef.current?.(null);
        onSelectStoreRef.current?.(null);
        onStopTrackingRef.current?.();
        map.closePopup();
        if (tourRouteLayerRef.current) {
          tourRouteLayerRef.current.clearLayers();
        }
      });

      // Detect user manual map drag: pause vehicle camera lock so the user can inspect other regions
      map.on("dragstart", () => {
        if (trackedVehicleRef.current) {
          setIsTrackingPaused(true);
        }
      });

      const initialTile = TILE_LAYERS[currentTileLayer] || TILE_LAYERS.fiordColor || TILE_LAYERS.osm;
      baseTileLayerRef.current = L.tileLayer(initialTile.url, initialTile.options).addTo(map);
      if (initialTile.overlayUrl) {
        overlayTileLayerRef.current = L.tileLayer(initialTile.overlayUrl, initialTile.overlayOptions || {}).addTo(map);
      }

      // Create dedicated top pane for clicked/selected markers so they are NEVER covered by other markers
      if (!map.getPane("selectedMarkerPane")) {
        const selectedPane = map.createPane("selectedMarkerPane");
        selectedPane.style.zIndex = "690"; // Above overlayPane (400) and markerPane (600), below popupPane (700)
      }

      if (!map.getPane("vehiclesPane")) {
        const vPane = map.createPane("vehiclesPane");
        vPane.style.zIndex = "650"; // Above markerPane, below selectedMarkerPane
      }

      const routesLayer = L.layerGroup().addTo(map);
      const markersLayer = L.layerGroup().addTo(map);
      const hubsLayer = L.layerGroup().addTo(map);
      const vehiclesLayer = L.layerGroup().addTo(map);
      const tourRouteLayer = L.layerGroup().addTo(map);

      routesLayerRef.current = routesLayer;
      markersLayerRef.current = markersLayer;
      hubsLayerRef.current = hubsLayer;
      vehiclesLayerRef.current = vehiclesLayer;
      tourRouteLayerRef.current = tourRouteLayer;
      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        tourRouteLayerRef.current = null;
      }
    };
  }, []); // Mount only! Never re-create Leaflet instance on props/callback changes

  // Update base tile layer on change without destroying map or wiping other layers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const activeTile = TILE_LAYERS[currentTileLayer] || TILE_LAYERS.fiordColor || TILE_LAYERS.osm;

    if (baseTileLayerRef.current) {
      map.removeLayer(baseTileLayerRef.current);
    }
    if (overlayTileLayerRef.current) {
      map.removeLayer(overlayTileLayerRef.current);
      overlayTileLayerRef.current = null;
    }

    baseTileLayerRef.current = L.tileLayer(activeTile.url, activeTile.options).addTo(map);
    if (activeTile.overlayUrl) {
      overlayTileLayerRef.current = L.tileLayer(activeTile.overlayUrl, activeTile.overlayOptions || {}).addTo(map);
    }
  }, [currentTileLayer]);

  // Render Hubs (2 LDC + 2 DC) and MPJ Store Markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersLayer = markersLayerRef.current;
    const routesLayer = routesLayerRef.current;
    const hubsLayer = hubsLayerRef.current;
    if (!map || !markersLayer || !routesLayer || !hubsLayer) return;

    markersLayer.clearLayers();
    routesLayer.clearLayers();
    hubsLayer.clearLayers();

    // 1. Group active VPJ warehouses by region from the loaded stores (matches right table)
    const vpjByRegion = {};
    stores
      .filter((s) => s.type === "VP")
      .forEach((s) => {
        let reg = s.region || "Ostalo";
        if (reg.includes("Tuzla") && !reg.includes("Centrala") && !(s.id >= 1500 && s.id <= 1800)) {
          reg = "LDC Tuzla";
        } else if (reg.includes("Sarajevo")) {
          reg = "LDC Sarajevo";
        } else if (reg.includes("Mostar")) {
          reg = "DC Mostar";
        } else if (reg.includes("Krajina") || reg.includes("Dubica") || reg.includes("Krupa")) {
          reg = "DC Krajina";
        }
        if (!vpjByRegion[reg]) vpjByRegion[reg] = [];
        vpjByRegion[reg].push(s);
      });

    // 2. Render 4 Main Logistics Centers (2 LDC + 2 DC)
    const hubMap = new Map();
    LOGISTICS_HUBS.forEach((hub) => {
      hubMap.set(hub.id, hub);
      if (hub.legacyId) hubMap.set(hub.legacyId, hub);
      hubMap.set(hub.region, hub);
      if (hub.region === "DC Krajina") {
        hubMap.set("DC Dubica", hub);
      }

      const liveVpjs = vpjByRegion[hub.region] || [];
      const actualCount = liveVpjs.length > 0 ? liveVpjs.length : hub.vpjCount;
      const actualList = liveVpjs.length > 0
        ? liveVpjs
            .sort((a, b) => Number(a.id) - Number(b.id))
            .map((v) => `PJ ${v.id} - ${v.name || v.shortName}${v.tipRobeVP ? ` (${v.tipRobeVP})` : ""}`)
        : hub.vpjList;

      const isSelected = selectedStoreId != null && (
        String(selectedStoreId) === String(hub.code) ||
        String(selectedStoreId) === String(hub.id) ||
        String(selectedStoreId) === String(hub.name)
      );

      const hubIconHtml = `
        <div class="relative flex items-center justify-center cursor-pointer group ${isSelected ? 'scale-125' : ''}">
          <div class="absolute -inset-2.5 rounded-full animate-ping opacity-30" style="background-color: ${hub.color}"></div>
          <div class="relative w-8 h-8 rounded-xl flex items-center justify-center text-black font-black text-xs shadow-xl border-2 ${isSelected ? 'border-amber-400 ring-4 ring-amber-400/60 scale-110' : 'border-white'}" style="background-color: ${hub.color}">
            ${hub.type === "LDC" ? "LDC" : "DC"}
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: hubIconHtml,
        className: "custom-ldc-hub-icon",
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const hubMarker = L.marker([hub.lat, hub.lng], {
        icon: customIcon,
        zIndexOffset: isSelected ? 10000 : 1000,
        pane: isSelected ? "selectedMarkerPane" : "markerPane",
      });

      const popupContent = `
        <div class="p-2.5 max-w-[300px] font-sans text-slate-900">
          <div class="flex items-center justify-between gap-2 mb-1.5 pb-1.5 border-b border-slate-200">
            <span class="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded text-white" style="background-color: ${hub.color}">
              ${hub.type} Centar
            </span>
            <span class="font-mono font-bold text-xs text-slate-600">PJ ${hub.code}</span>
          </div>
          <h4 class="font-bold text-sm text-slate-900 mb-0.5">${hub.name}</h4>
          <p class="text-xs text-slate-600 mb-2">${hub.address}</p>
          
          <div class="bg-slate-100 p-2 rounded-lg text-xs space-y-1 font-mono mb-2">
            <div class="flex justify-between">
              <span class="text-slate-500">Broj VPJ Skladišta:</span>
              <span class="font-bold text-slate-800">${actualCount} VPJ</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Kapacitet:</span>
              <span class="font-bold text-slate-800">${new Intl.NumberFormat("bs-BA").format(hub.dailyCapacityPal)} pal/dan</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Površina:</span>
              <span class="font-bold text-slate-800">${new Intl.NumberFormat("bs-BA").format(hub.surfaceM2)} m²</span>
            </div>
          </div>

          <div class="text-[10px] text-slate-600 border-t border-slate-200 pt-1 mb-2">
            <span class="font-semibold text-slate-800">Skladišta u sklopu centra (${actualCount} VPJ):</span>
            <ul class="list-disc pl-3.5 mt-0.5 space-y-0.5 max-h-36 overflow-y-auto">
              ${actualList.map((v) => `<li>${v}</li>`).join("")}
            </ul>
          </div>

          ${hub.sectors && hub.sectors.length > 0 ? `
            <div class="text-[10px] text-slate-700 border-t border-slate-200 pt-1.5 mb-2">
              <span class="font-bold text-slate-900 block mb-1">Glavni sektori kampusa (odaberi za pregled):</span>
              <div class="grid grid-cols-2 gap-1 font-mono text-[9.5px]">
                ${hub.sectors.map((sec) => `
                  <button type="button" onclick="if(window.__selectStoreFromMap){window.__selectStoreFromMap('${sec.id}')}" class="text-left px-1.5 py-1 rounded border border-slate-200 hover:border-cyan-500 bg-white hover:bg-cyan-50/70 text-slate-800 transition-colors flex items-center justify-between cursor-pointer">
                    <span class="font-bold">PJ ${sec.code}</span>
                    <span class="text-[8px] font-bold px-1 py-0.2 rounded text-white" style="background-color: ${sec.color}">${sec.regime}</span>
                  </button>
                `).join("")}
              </div>
            </div>
          ` : ""}

          <div class="flex items-center gap-1.5 pt-1 border-t border-slate-100">
            <a href="/vp-mp?vpj=${encodeURIComponent(hub.name)}" class="flex-1 text-center text-[10px] font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 py-1 px-1.5 rounded border border-cyan-200 no-underline transition-colors">
              VP &gt; MP Centar
            </a>
            <a href="/vip-kontrola-402?cd=${encodeURIComponent(hub.code)}" class="flex-1 text-center text-[10px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 py-1 px-1.5 rounded border border-blue-200 no-underline transition-colors">
              ViP-402
            </a>
          </div>
        </div>
      `;

      // Quick hover tooltip (no click required)
      const quickHubTooltip = `
        <div class="px-2.5 py-1.5 rounded-lg bg-slate-950/95 text-white text-left font-sans shadow-2xl border border-slate-700/90 pointer-events-none select-none max-w-[260px]">
          <div class="flex items-center justify-between gap-2 mb-0.5">
            <span class="font-bold text-xs uppercase" style="color: ${hub.color}">${hub.type} Centar</span>
            <span class="font-mono text-[10px] text-slate-400">PJ ${hub.code}</span>
          </div>
          <div class="font-bold text-xs text-white truncate">${hub.name}</div>
          <div class="text-[10px] text-slate-300 font-mono mt-1 border-t border-slate-800 pt-0.5 flex justify-between">
            <span>Kapacitet: <strong>${hub.dailyCapacityPal} pal/dan</strong></span>
            <span>Skladišta: <strong>${actualCount} VPJ</strong></span>
          </div>
          <div class="text-[9px] text-cyan-300 mt-0.5 font-sans">Klik za detalje i sektore</div>
        </div>
      `;

      hubMarker.bindTooltip(quickHubTooltip, {
        direction: "top",
        offset: [0, -16],
        className: "quick-leaflet-tooltip",
        opacity: 1,
      });

      hubMarker.bindPopup(popupContent);
      hubMarker.on("click", function (e) {
        if (e && e.originalEvent) L.DomEvent.stopPropagation(e);
        this.setZIndexOffset(10000);
        onSelectStore(hub.code);
      });
      hubMarker.on("popupopen", function () {
        this.setZIndexOffset(10000);
      });
      hubMarker.on("mouseover", () => setHoveredEntity(hub));
      hubMarker.on("mouseout", () => setHoveredEntity(null));
      hubMarker.addTo(hubsLayer);
    });

    // 2. Render Store Markers (MPJ stores + VP warehouses if filtered or selected)
    const isPlanActive = Boolean(planFilterState?.isPlanFilterActive);
    const activeStoreCodes = planFilterState?.activeStoreCodes;

    const renderedStores = stores.filter((s) => {
      if (!s.lat || !s.lng) return false;
      const isSelected = selectedStoreId != null && (
        String(selectedStoreId) === String(s.id) ||
        String(selectedStoreId) === String(s.codeLong)
      );
      if (isSelected) return true;

      const matchRegion =
        selectedRegion === "All" ||
        s.region === selectedRegion ||
        (selectedRegion === "DC Krajina" && (s.region === "DC Krajina" || s.region === "DC Dubica"));
      const matchType = selectedType === "All" ? true : s.type === selectedType;
      if (!matchRegion || !matchType) return false;

      // Filter by Plan if active (only applies to MPJ stores, keeping VP centers)
      if (isPlanActive && activeStoreCodes && s.type !== "VP") {
        const codeStr = String(s.id);
        const codePadded = String(s.id).padStart(4, "0");
        const inPlan = activeStoreCodes.has(codeStr) || activeStoreCodes.has(codePadded);
        if (!inPlan) return false;
      }

      return true;
    });

    setRenderedStoreCount(renderedStores.filter((s) => s.type !== "VP").length);

    // Dedicated logistics link between DC Krajina and its VPJ 1009 in Kozarska Dubica
    const dcKrajina = hubMap.get("DC_KRAJINA") || hubMap.get("DC_DUBICA");
    const vpj1009 = stores.find((s) => Number(s.id) === 1009);
    if (dcKrajina && vpj1009 && vpj1009.lat && vpj1009.lng) {
      const vpj1009IsSelected = selectedStoreId != null && (
        String(selectedStoreId) === "1009" ||
        String(selectedStoreId) === "DC_KRAJINA" ||
        String(selectedStoreId) === "1010"
      );
      const polyline1009 = L.polyline(
        [
          [dcKrajina.lat, dcKrajina.lng],
          [vpj1009.lat, vpj1009.lng],
        ],
        {
          color: "#A855F7",
          weight: vpj1009IsSelected ? 3 : 2,
          opacity: vpj1009IsSelected ? 1 : 0.8,
          dashArray: "5, 7",
        }
      );
      polyline1009.bindTooltip("DC Krajina (Krajina) ➔ VPJ 1009 Kozarska Dubica (ViP)", { sticky: true });
      polyline1009.addTo(routesLayer);
    }

    // Group rendered stores by approximate coordinates to fan out identical campus locations (e.g. 1004, 1001, 1005, 1011, 1050)
    const coordGroups = new Map();
    renderedStores.forEach((s) => {
      const key = `${Number(s.lat).toFixed(4)},${Number(s.lng).toFixed(4)}`;
      if (!coordGroups.has(key)) coordGroups.set(key, []);
      coordGroups.get(key).push(s);
    });

    let selectedCircle = null;

    renderedStores.forEach((store) => {
      if (!store.lat || !store.lng) return;

      const color = REGION_COLORS[store.region] || "#38BDF8";
      const isSelected = selectedStoreId != null && (
        String(selectedStoreId) === String(store.id) ||
        String(selectedStoreId) === String(store.codeLong)
      );
      const isVP = store.type === "VP";

      // Campus fan-out (spiderify) for identical coordinates so sectors like 1004, 1001, 1005 don't hide under each other
      const coordKey = `${Number(store.lat).toFixed(4)},${Number(store.lng).toFixed(4)}`;
      const group = coordGroups.get(coordKey) || [store];
      let markerLat = store.lat;
      let markerLng = store.lng;

      if (group.length > 1) {
        const idx = group.findIndex((x) => String(x.id) === String(store.id));
        if (idx >= 0) {
          const angle = (2 * Math.PI * idx) / group.length;
          const offsetDist = 0.0035; // ~350m radial ring
          markerLat = store.lat + offsetDist * Math.sin(angle);
          markerLng = store.lng + offsetDist * Math.cos(angle);

          const spiderLine = L.polyline(
            [
              [store.lat, store.lng],
              [markerLat, markerLng],
            ],
            {
              color: isVP ? "#A855F7" : color,
              weight: 1,
              opacity: 0.5,
              dashArray: "2, 4",
            }
          );
          spiderLine.addTo(routesLayer);
        }
      }

      // Adaptive Level-Of-Detail radius based on zoom level
      let radius = currentZoom < 9
        ? (isSelected ? 7.5 : (isVP ? 4.5 : 3.5))
        : Math.max(5, Math.min(9, Math.sqrt(store.surfaceM2 || 100) / 4 + (store.checkouts || 1)));
      if (isVP && currentZoom >= 9) radius = 7.5;
      if (isSelected) radius += 4;

      // Find Assigned LDC/DC Hub
      let assignedHub = null;
      if (store.region?.includes("Tuzla")) assignedHub = hubMap.get("LDC_TUZLA");
      else if (store.region?.includes("Sarajevo")) assignedHub = hubMap.get("LDC_SARAJEVO");
      else if (store.region?.includes("Mostar")) assignedHub = hubMap.get("DC_MOSTAR");
      else if (store.region?.includes("Krajina") || store.region?.includes("Dubica") || store.region?.includes("Krupa") || store.region?.includes("Banja Luka")) {
        assignedHub = hubMap.get("DC_KRAJINA") || hubMap.get("DC_DUBICA");
      } else {
        assignedHub = hubMap.get("LDC_TUZLA");
      }

      // Draw Logistics Connection Lines to LDC/DC Hub (Only if showLogisticsLines is on or store is selected!)
      if ((showLogisticsLines || isSelected) && assignedHub && !isVP) {
        const polyline = L.polyline(
          [
            [assignedHub.lat, assignedHub.lng],
            [markerLat, markerLng],
          ],
          {
            color: isSelected ? "#FF0055" : color,
            weight: isSelected ? 2.5 : 1,
            opacity: isSelected ? 0.9 : 0.25,
            dashArray: "4, 6",
          }
        );
        polyline.addTo(routesLayer);
      }

      // Marker: when selected, switch to striking contrasting electric red/rose (#FF0055) and elevate to top pane
      const circleMarker = L.circleMarker([markerLat, markerLng], {
        radius: isSelected ? radius + 5 : radius,
        fillColor: isSelected ? "#FF0055" : (isVP ? "#A855F7" : color),
        color: isSelected ? "#FFFFFF" : "#0F172A",
        weight: isSelected ? 3.5 : 1.5,
        opacity: 1,
        fillOpacity: isSelected ? 1 : 0.85,
        pane: isSelected ? "selectedMarkerPane" : "overlayPane",
      });

      const planInfo = !isVP ? DISTRIBUTION_PLAN_BY_PJ[store.id] : null;

      const planDay = planFilterState?.selectedDay;
      const storeDeliveries = planFilterState?.storeDeliveryMap?.get(String(store.id)) ||
                             planFilterState?.storeDeliveryMap?.get(String(Number(store.id))) || [];

      let planScheduleHtml = "";
      if (isPlanActive && planDay && planDay !== "all") {
        const dayName = DAY_NAMES[planDay] || planDay;
        if (storeDeliveries.length > 0) {
          planScheduleHtml = `
            <div class="mb-2 p-2 rounded-lg bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800">
              <div class="flex items-center justify-between text-[10.5px] font-bold text-purple-700 dark:text-purple-300 uppercase tracking-wide mb-1 pb-1 border-b border-purple-200/60 dark:border-purple-800/60">
                <span>🗓️ Planirana dostava (${dayName}):</span>
                <span class="font-mono">${storeDeliveries.length}x</span>
              </div>
              <div class="space-y-0.5 text-xs font-mono text-purple-900 dark:text-purple-100">
                ${storeDeliveries.map((d) => `
                  <div class="flex items-center justify-between">
                    <span class="text-slate-600 dark:text-slate-300">${d.regime} <span class="text-[10px] text-slate-400">(${d.zone})</span>:</span>
                    <span class="font-bold text-purple-700 dark:text-purple-300">${d.time}h</span>
                  </div>
                `).join("")}
              </div>
            </div>
          `;
        }
      }

      const vpj1009Badge = Number(store.id) === 1009 ? `
        <div class="mb-2 p-1.5 rounded-lg bg-purple-50 text-purple-900 border border-purple-300 text-[10.5px] font-semibold">
          🏢 Skladište pripada regionalnom distributivnom centru: <strong>DC Krajina</strong> (Krajina)
        </div>
      ` : "";

      const popupContent = `
        <div class="p-2.5 font-sans text-slate-900 min-w-[230px]">
          <div class="flex items-center justify-between gap-1 mb-1">
            <span class="text-[10px] font-bold uppercase tracking-wider ${isVP ? 'text-purple-700 bg-purple-50 border-purple-200' : 'text-cyan-700 bg-cyan-50 border-cyan-200'} px-1.5 py-0.5 rounded border">
              ${isVP ? 'VPJ Skladište' : 'MPJ Objekat'}
            </span>
            <span class="font-mono font-bold text-xs text-slate-600">PJ ${store.id}</span>
          </div>
          <h4 class="font-bold text-xs text-slate-900">${store.name || store.fullName}</h4>
          <p class="text-[11px] text-slate-500 mb-1.5">${store.city || ''} &bull; ${store.address || ''}</p>
          ${vpj1009Badge}
          <div class="text-[11px] font-mono text-slate-700 flex justify-between border-t border-slate-200 pt-1 mb-1.5">
            <span>Regija: <strong>${store.region || '—'}</strong></span>
            ${isVP ? `<span>Tip robe: <strong>${store.tipRobeVP || 'VP Roba'}</strong></span>` : `<span>Kase: <strong>${store.checkouts || '—'}</strong></span>`}
          </div>

          ${planScheduleHtml}

          ${planInfo && !planScheduleHtml ? `
            <div class="bg-blue-50/80 border border-blue-200/80 rounded-md p-1.5 text-[10px] font-mono mb-2 space-y-0.5">
              <div class="flex items-center justify-between text-blue-900 font-bold">
                <span>Plan Distribucije:</span>
                <span class="text-blue-700">${planInfo.totalRuns}x / sedm.</span>
              </div>
              <div class="flex items-center gap-1.5 text-slate-600 pt-0.5">
                <span class="px-1 py-0.2 rounded bg-amber-100 text-amber-800 font-bold">${planInfo.ambRuns}x Amb</span>
                <span class="px-1 py-0.2 rounded bg-blue-100 text-blue-800 font-bold">${planInfo.svjezeRuns}x Svj</span>
                <span class="px-1 py-0.2 rounded bg-cyan-100 text-cyan-800 font-bold">${planInfo.minusRuns}x Smr</span>
              </div>
            </div>
          ` : ''}

          <div class="flex items-center gap-1.5 pt-1 border-t border-slate-100">
            <a href="/vp-mp?${isVP ? `vpj=${encodeURIComponent(store.id)}` : `mpj=${encodeURIComponent(store.id)}`}" class="flex-1 text-center text-[10px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 py-1 px-1.5 rounded border border-blue-200 no-underline transition-colors">
              ${isVP ? 'VP Pregled' : 'VP &gt; MP'}
            </a>
            <button onclick="if(window.__openPlanForStore){window.__openPlanForStore('${store.id}')}else{window.location.href='/mapa?tab=plan&search=${encodeURIComponent(store.id)}'}" class="flex-1 text-center text-[10px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 py-1 px-1.5 rounded border border-emerald-200 cursor-pointer transition-colors" title="Pregledaj i uredi satnice ovog objekta u Planu distribucije direktno na ovoj stranici">
              Satnice
            </button>
            <a href="/vip-kontrola-402?${isVP ? `cd=${encodeURIComponent(store.id)}` : `mpj=${encodeURIComponent(store.id)}`}" class="flex-1 text-center text-[10px] font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 py-1 px-1.5 rounded border border-purple-200 no-underline transition-colors">
              ViP-402
            </a>
          </div>
        </div>
      `;

      // Quick hover tooltip (no click required)
      const quickStoreTooltip = `
        <div class="px-2.5 py-1.5 rounded-lg bg-slate-950/95 text-white text-left font-sans shadow-2xl border border-slate-700/90 pointer-events-none select-none max-w-[240px]">
          <div class="flex items-center justify-between gap-2 mb-0.5">
            <span class="font-mono font-bold text-[10px] text-cyan-400">PJ ${store.id}</span>
            <span class="text-[9px] uppercase font-bold px-1 rounded ${isVP ? 'bg-purple-900/80 text-purple-200' : 'bg-slate-800 text-slate-300'}">
              ${isVP ? (store.tipRobeVP || 'VPJ Skladište') : 'MPJ Objekat'}
            </span>
          </div>
          <div class="font-bold text-xs text-white truncate">${store.name || store.fullName}</div>
          <div class="text-[10px] text-slate-300 font-mono mt-0.5 flex items-center justify-between gap-2 border-t border-slate-800 pt-0.5">
            <span>${store.city || store.region || ''}</span>
            ${isVP ? `<span class="text-purple-300 font-semibold">${store.tipRobeVP || 'Skladište'}</span>` : `<span class="text-amber-300 font-semibold">${Math.round(store.surfaceM2 || 0)} m² • ${store.checkouts || 0} k.</span>`}
          </div>
          <div class="text-[9px] text-slate-400 mt-0.5 font-sans">Klik za detalje i akcije</div>
        </div>
      `;

      circleMarker.bindTooltip(quickStoreTooltip, {
        direction: "top",
        offset: [0, -8],
        className: "quick-leaflet-tooltip",
        opacity: 1,
      });

      circleMarker.bindPopup(popupContent);
      circleMarker.on("mouseover", function () {
        if (!this.isPopupOpen()) {
          this.openTooltip();
        }
        setHoveredEntity(store);
      });
      circleMarker.on("mouseout", function () {
        this.closeTooltip();
        setHoveredEntity(null);
      });
      circleMarker.on("click", function (e) {
        if (e && e.originalEvent) {
          e.originalEvent.__leaflet_handled = true;
          L.DomEvent.stopPropagation(e.originalEvent);
        }
        openPopupStoreIdRef.current = store.id;
        openPopupVehicleIdRef.current = null;
        this.closeTooltip();
        if (this.bringToFront) {
          this.bringToFront();
        }
        this.openPopup();
        onSelectStore(store.id);
      });
      circleMarker.on("popupopen", function () {
        openPopupStoreIdRef.current = store.id;
        this.closeTooltip();
        if (this.bringToFront) {
          this.bringToFront();
        }
      });
      circleMarker.on("popupclose", function () {
        if (openPopupStoreIdRef.current === store.id) {
          openPopupStoreIdRef.current = null;
        }
      });

      if (openPopupStoreIdRef.current === store.id) {
        setTimeout(() => {
          try {
            if (circleMarker && mapInstanceRef.current && mapInstanceRef.current.hasLayer(circleMarker)) {
              circleMarker.openPopup();
            }
          } catch (err) {}
        }, 10);
      }

      circleMarker.addTo(markersLayer);

      if (isSelected) {
        selectedCircle = circleMarker;
      }
    });

    // Ensure selected marker is at the very top of all layers
    if (selectedCircle && selectedCircle.bringToFront) {
      selectedCircle.bringToFront();
    }
  }, [stores, selectedRegion, selectedType, selectedStoreId, showLogisticsLines, onSelectStore, planFilterState, currentZoom]);

  // Render Live Fleet Vehicles Layer (Clean, reliable rendering of all active & moving vehicles)
  useEffect(() => {
    const map = mapInstanceRef.current;
    const vehiclesLayer = vehiclesLayerRef.current;
    if (!map || !vehiclesLayer) return;

    vehiclesLayer.clearLayers();

    if (!effectiveShowVehicles || !Array.isArray(vehicles) || vehicles.length === 0) {
      return;
    }

    const FOUR_DAYS_MS = 4 * 24 * 60 * 60 * 1000;
    const now = Date.now();

    const filteredList = vehicles.filter((v) => {
      const isSelectedOrTracked = (selectedVehicleId != null && (
        String(selectedVehicleId) === String(v.id) ||
        String(selectedVehicleId).toUpperCase() === String(v.registration).toUpperCase()
      )) || (trackedVehicle != null && (
        String(typeof trackedVehicle === "object" ? trackedVehicle.vehicleId : trackedVehicle) === String(v.id) ||
        String(typeof trackedVehicle === "object" ? trackedVehicle.vehicleId : trackedVehicle).toUpperCase() === String(v.registration).toUpperCase()
      ));

      if (isSelectedOrTracked) return true;

      if (filterActiveToursOnly) {
        const tourDate = v.activeTour?.datumTl ? new Date(v.activeTour.datumTl.replace(" ", "T")).getTime() : null;
        const isTourRecent = tourDate && !isNaN(tourDate) && (now - tourDate) <= FOUR_DAYS_MS;
        return Boolean(v.hasActiveTour || v.activeTour) && isTourRecent;
      }
      return true;
    });

    filteredList.forEach((v) => {
      const lat = Number(v.lat);
      const lng = Number(v.lng);
      if (!lat || !lng || isNaN(lat) || isNaN(lng)) return;

      const isMoving = Number(v.speed) > 0;
      const isIdling = !isMoving && v.engine;
      const hasTour = Boolean(v.hasActiveTour || v.activeTour);
      const tour = v.activeTour;
      const isSelected = selectedVehicleId != null && (
        String(selectedVehicleId) === String(v.id) ||
        String(selectedVehicleId).toUpperCase() === String(v.registration).toUpperCase()
      );
      const isTracked = trackedVehicle != null && (
        String(typeof trackedVehicle === "object" ? trackedVehicle.vehicleId : trackedVehicle) === String(v.id) ||
        String(typeof trackedVehicle === "object" ? trackedVehicle.vehicleId : trackedVehicle).toUpperCase() === String(v.registration).toUpperCase()
      );

      let markerBg = "#475569"; // slate-600
      let statusText = "Parkirano";
      let statusBadgeClass = "bg-slate-100 text-slate-700 border-slate-300";

      if (isMoving) {
        markerBg = "#10B981"; // emerald-500
        statusText = `U pokretu (${v.speed} km/h)`;
        statusBadgeClass = "bg-emerald-50 text-emerald-700 border-emerald-300 font-bold";
      } else if (isIdling) {
        markerBg = "#F59E0B"; // amber-500
        statusText = "U mjestu (motor radi)";
        statusBadgeClass = "bg-amber-50 text-amber-800 border-amber-300 font-semibold";
      }

      // Visual distinction for vehicles with active transport order (Status 80)
      let borderClass = isMoving ? "border-emerald-300" : "border-slate-300";
      if (hasTour) {
        borderClass = "border-blue-300 ring-2 ring-blue-500 shadow-blue-500/50";
        if (!isMoving && !isIdling) markerBg = "#2563EB";
      }
      if (isSelected) {
        borderClass = "border-amber-400 ring-4 ring-amber-400/90 shadow-amber-400/60";
      }

      const vehicleIconHtml = `
        <div class="relative flex items-center justify-center cursor-pointer group ${isSelected ? 'scale-125 z-50' : 'hover:scale-110'} transition-transform">
          ${isMoving ? `<div class="absolute -inset-2 rounded-full animate-ping opacity-40 bg-emerald-400 pointer-events-none"></div>` : ''}
          ${hasTour && !isMoving ? `<div class="absolute -inset-2 rounded-full animate-pulse opacity-50 bg-blue-500 pointer-events-none"></div>` : ''}
          
          <div class="relative w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-white shadow-lg border-2 ${borderClass}" style="background-color: ${markerBg}">
            <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
            </svg>
          </div>

          ${isMoving ? `
            <div class="absolute -bottom-2.5 left-1/2 -translate-x-1/2 bg-slate-950 text-emerald-300 text-[8px] font-mono font-bold px-1.5 py-0.2 rounded-full border border-emerald-500/80 shadow-md whitespace-nowrap flex items-center gap-0.5">
              <span>${v.speed}</span><span class="text-[6px] text-emerald-400">km/h</span>
            </div>
          ` : ''}
        </div>
      `;

      const customIcon = L.divIcon({
        html: vehicleIconHtml,
        className: "custom-vehicle-truck-icon",
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      });

      const zIndex = isSelected ? 15000 : (hasTour ? 8000 : (isMoving ? 3000 : 2000));

      const tourHtml = hasTour ? `
        <div class="mb-2 p-2 rounded-lg bg-blue-50 border border-blue-200">
          <div class="flex items-center justify-between text-[11px] font-bold text-blue-800 mb-1 pb-1 border-b border-blue-200">
            <span>🚚 TL #${tour.brojTl}</span>
            <span class="text-[9px] bg-blue-600 text-white px-1.5 py-0.2 rounded font-mono font-bold cursor-help" title="${tour.wmsZone?.length ? `WMS Zone: ${tour.wmsZone.join(', ')}` : `Režim: ${tour.rezimIsporuke}`}">${tour.rezimIsporuke || 'Status 80'}</span>
          </div>
          <div class="space-y-0.5 text-[10.5px] font-mono text-slate-700">
            <div class="flex justify-between">
              <span class="text-slate-500">Mjesto kreiranja:</span>
              <span class="font-bold text-slate-800">${tour.mjestoIzdavanja || tour.vpjNaziv}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Dostavna mjesta:</span>
              <span class="font-bold text-blue-700">${tour.destinations?.length || 0} MPJ (${tour.ukupnoPaleta} pal.)</span>
            </div>
            ${tour.datumTl ? `
              <div class="flex justify-between text-[9.5px]">
                <span class="text-slate-500">Kreiran TL:</span>
                <span class="font-mono text-slate-600">${tour.datumTl}</span>
              </div>
            ` : ''}
            ${tour.pocetakDostave ? `
              <div class="flex justify-between text-[9.5px]">
                <span class="text-slate-500">Početak dostave:</span>
                <span class="font-mono font-bold text-blue-700">${tour.pocetakDostave}</span>
              </div>
            ` : ''}
          </div>
        </div>
      ` : '';

      const popupContent = `
        <div class="p-2 min-w-[220px] max-w-[280px] text-slate-800 font-sans">
          <div class="flex items-center justify-between border-b border-slate-200 pb-1.5 mb-2">
            <div class="flex items-center gap-1.5">
              <span class="font-mono font-bold text-sm text-slate-900">${v.registration || v.id}${tour?.regPrikolice ? ` (+ ${tour.regPrikolice})` : ''}</span>
              <span class="text-[9px] font-mono px-1.5 py-0.5 rounded border ${statusBadgeClass}">${statusText}</span>
            </div>
          </div>

          <div class="space-y-1 text-xs mb-2">
            <div class="flex justify-between">
              <span class="text-slate-500">Vozač:</span>
              <span class="font-semibold text-slate-900">👨‍✈️ ${v.driver || tour?.vozac || '—'}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Vozilo:</span>
              <span class="text-slate-700">${v.make || v.model || 'Teretno vozilo'}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Brzina:</span>
              <span class="font-mono font-bold text-emerald-600">${v.speed || 0} km/h</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Baza / Hub:</span>
              <span class="text-slate-700">${v.hubGroup || tour?.vpjNaziv || 'LDC'}</span>
            </div>
            ${v.time ? `
              <div class="flex justify-between text-[10px] text-slate-400">
                <span>Zadnji signal:</span>
                <span>${v.time}</span>
              </div>
            ` : ''}
          </div>

          ${tourHtml}

          <div class="flex items-center gap-1.5 pt-1.5 border-t border-slate-100">
            <button type="button" data-action="track-vehicle" class="track-vehicle-btn flex-1 inline-flex items-center justify-center whitespace-nowrap duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/50 disabled:pointer-events-none disabled:opacity-50 select-none h-6 px-2 text-[9.5px] font-bold rounded cursor-pointer transition-colors shrink-0 bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/40 hover:bg-amber-500 hover:text-black" title="Zumiraj i prati vozilo i sve isporuke na mapi">
              <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-crosshair w-3 h-3 mr-1" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="22" x2="18" y1="12" y2="12"></line><line x1="6" x2="2" y1="12" y2="12"></line><line x1="12" x2="12" y1="6" y2="2"></line><line x1="12" x2="12" y1="22" y2="18"></line></svg>
              <span>Prati</span>
            </button>
            <a href="https://www.google.com/maps?q=${lat},${lng}" target="_blank" rel="noopener noreferrer" class="flex-1 inline-flex items-center justify-center text-center text-[10px] font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 h-6 px-1.5 rounded border border-cyan-200 no-underline transition-colors">
              Google Maps
            </a>
          </div>
        </div>
      `;

      const quickVehicleTooltip = `
        <div class="px-2.5 py-1.5 rounded-lg bg-slate-950/95 text-white text-left font-sans shadow-2xl border border-slate-700/90 pointer-events-none select-none max-w-[250px]">
          <div class="flex items-center justify-between gap-2 mb-0.5">
            <span class="font-mono font-bold text-xs text-amber-400 bg-slate-900 px-1.5 py-0.2 rounded border border-amber-500/40">${v.registration}</span>
            <span class="text-[9.5px] font-mono font-bold ${isMoving ? 'text-emerald-400' : isIdling ? 'text-amber-400' : 'text-slate-400'}">
              ${isMoving ? `${v.speed} km/h` : isIdling ? 'U mjestu' : 'Parkirano'}
            </span>
          </div>
          <div class="font-semibold text-xs text-slate-200 truncate">${v.model || v.name || 'Teretno vozilo'}</div>
          ${hasTour ? `
            <div class="mt-1 pt-1 border-t border-slate-800 text-[10px] text-blue-300 font-mono flex items-center justify-between">
              <span class="font-bold">TL #${tour.brojTl}</span>
              <span>${tour.destinations?.length || 0} MPJ (${tour.ukupnoPaleta} pal.)</span>
            </div>
          ` : ''}
          <div class="text-[9px] text-slate-400 mt-0.5 font-sans">Klik za detalje i praćenje</div>
        </div>
      `;

      const marker = L.marker([lat, lng], {
        icon: customIcon,
        zIndexOffset: zIndex,
        pane: isSelected ? "selectedMarkerPane" : "vehiclesPane",
      });

      marker.bindTooltip(quickVehicleTooltip, {
        direction: "top",
        offset: [0, -16],
        className: "quick-leaflet-tooltip",
        opacity: 1,
      });

      marker.bindPopup(popupContent, {
        offset: [0, -10],
        maxWidth: 300,
        className: "vehicle-details-popup",
      });

      // Quick hover tooltip: open immediately on mouseover, but NOT if popup is already open
      marker.on("mouseover", function () {
        if (!this.isPopupOpen()) {
          this.openTooltip();
        }
      });
      marker.on("mouseout", function () {
        this.closeTooltip();
      });

      // Single click: Immediately open large popup on first click & notify parent
      marker.on("click", function (e) {
        if (e && e.originalEvent) {
          e.originalEvent.__leaflet_handled = true;
          L.DomEvent.stopPropagation(e.originalEvent);
        }
        const vid = v.registration || v.id;
        openPopupVehicleIdRef.current = vid;
        openPopupStoreIdRef.current = null;
        this.closeTooltip();
        this.setZIndexOffset(15000);
        this.openPopup();
        onSelectVehicleRef.current?.(vid);
      });

      marker.on("popupopen", function (e) {
        const vid = v.registration || v.id;
        openPopupVehicleIdRef.current = vid;
        this.closeTooltip();

        const el = e.popup?.getElement();
        const trackBtn = el?.querySelector(".track-vehicle-btn");
        if (trackBtn) {
          trackBtn.onclick = (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            openPopupVehicleIdRef.current = null;
            mapInstanceRef.current?.closePopup();
            onTrackVehicleRef.current?.(vid);
          };
        }
      });

      marker.on("popupclose", function () {
        const vid = v.registration || v.id;
        if (
          openPopupVehicleIdRef.current &&
          (String(openPopupVehicleIdRef.current).toUpperCase() === String(vid).toUpperCase() ||
           String(openPopupVehicleIdRef.current) === String(vid))
        ) {
          openPopupVehicleIdRef.current = null;
        }
      });

      // If this vehicle was marked as having its popup open, restore popup immediately on this newly rendered marker
      const isPopupTarget = openPopupVehicleIdRef.current && (
        String(openPopupVehicleIdRef.current).toUpperCase() === String(v.registration || v.id).toUpperCase() ||
        String(openPopupVehicleIdRef.current) === String(v.registration || v.id)
      );
      if (isPopupTarget) {
        setTimeout(() => {
          try {
            if (marker && mapInstanceRef.current && mapInstanceRef.current.hasLayer(marker)) {
              marker.openPopup();
            }
          } catch (err) {}
        }, 10);
      }

      marker.addTo(vehiclesLayer);
    });
  }, [vehicles, effectiveShowVehicles, selectedVehicleId, trackedVehicle, onSelectVehicle, filterActiveToursOnly]);

  // Handle Active Tour Poligraf / Multiline Route Graph Visualization (Route lines & pins only, NO auto-zoom)
  useEffect(() => {
    const map = mapInstanceRef.current;
    const tourLayer = tourRouteLayerRef.current;
    if (!map || !tourLayer) return;

    const activeTargetId = selectedVehicleId || (typeof trackedVehicle === "object" ? trackedVehicle?.vehicleId : trackedVehicle);

    if (!activeTargetId) {
      tourLayer.clearLayers();
      return;
    }

    const v = (vehicles || []).find(
      (x) => String(x.id) === String(activeTargetId) ||
             String(x.registration).toUpperCase() === String(activeTargetId).toUpperCase()
    );

    if (!v || !v.activeTour) {
      tourLayer.clearLayers();
      return;
    }

    tourLayer.clearLayers();

    const tour = v.activeTour;

    // 1. Departure Warehouse (VPJ)
    const whCoords = tour.vpjCoords || { lat: 44.511595, lng: 18.58134 };

    // Warehouse origin marker
    const whIcon = L.divIcon({
      className: "custom-tour-wh-icon",
      html: `
        <div class="relative flex items-center justify-center">
          <div class="w-8 h-8 rounded-xl bg-purple-700 text-white font-bold text-xs flex items-center justify-center border-2 border-white shadow-xl ring-4 ring-purple-500/40">
            🏢
          </div>
          <div class="absolute -bottom-4.5 bg-purple-950/90 text-purple-200 text-[8.5px] font-mono font-bold px-1.5 py-0.5 rounded shadow border border-purple-500/50 whitespace-nowrap">
            ${tour.vpjNaziv || "Polazište"}
          </div>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

    const whMarker = L.marker([whCoords.lat, whCoords.lng], {
      icon: whIcon,
      zIndexOffset: 14000,
      pane: "selectedMarkerPane",
    });
    whMarker.bindTooltip(`<strong>Polazno skladište:</strong><br/>${tour.vpjNaziv} (VPJ ${tour.vpj})`, {
      direction: "top",
      className: "font-mono text-xs",
    });
    whMarker.on("click", (e) => {
      if (e && e.originalEvent) {
        e.originalEvent.__leaflet_handled = true;
        L.DomEvent.stopPropagation(e.originalEvent);
      }
    });
    whMarker.addTo(tourLayer);

    // Line 1: Warehouse -> Current Truck position
    if (v.lat && v.lng) {
      const leg1 = L.polyline(
        [
          [whCoords.lat, whCoords.lng],
          [v.lat, v.lng],
        ],
        {
          color: "#2563eb", // Royal blue
          weight: 4.5,
          opacity: 0.85,
          lineCap: "round",
          lineJoin: "round",
        }
      );
      leg1.bindTooltip(`TL #${tour.brojTl}: Polazište (${tour.vpjNaziv}) ➔ Kamion ${v.registration} (${v.speed || 0} km/h)`, {
        sticky: true,
      });
      leg1.on("click", (e) => {
        if (e && e.originalEvent) {
          e.originalEvent.__leaflet_handled = true;
          L.DomEvent.stopPropagation(e.originalEvent);
        }
      });
      leg1.addTo(tourLayer);
    }

    // 3. Destination Stores (MPJ)
    const validDests = (tour.destinations || []).filter((d) => d.lat && d.lng && !isNaN(d.lat) && !isNaN(d.lng));
    const destPoints = validDests.map((d) => [d.lat, d.lng]);

    // Line 2: Current Truck position -> Stop 1 -> Stop 2 -> ... -> Stop N
    if (destPoints.length > 0) {
      const startPoint = (v.lat && v.lng) ? [v.lat, v.lng] : [whCoords.lat, whCoords.lng];
      const leg2 = L.polyline(
        [startPoint, ...destPoints],
        {
          color: "#06b6d4", // Electric cyan
          weight: 3.5,
          opacity: 0.9,
          dashArray: "7, 8",
          lineCap: "round",
          lineJoin: "round",
        }
      );
      leg2.bindTooltip(`TL #${tour.brojTl}: FILO ruta dostave prema ${validDests.length} MPJ (${tour.ukupnoPaleta} pal.) • Prvi istovar: PJ ${validDests[0]?.mpjShort || validDests[0]?.mpj}`, {
        sticky: true,
      });
      leg2.on("click", (e) => {
        if (e && e.originalEvent) {
          e.originalEvent.__leaflet_handled = true;
          L.DomEvent.stopPropagation(e.originalEvent);
        }
      });
      leg2.addTo(tourLayer);
    }

    // Render Stop Pin for each MPJ destination
    validDests.forEach((dest, idx) => {
      const stopNumber = idx + 1;
      const isFirstStop = stopNumber === 1;
      const isLastStop = stopNumber === validDests.length;
      const stopIcon = L.divIcon({
        className: "custom-tour-stop-icon",
        html: `
          <div class="relative flex items-center justify-center cursor-pointer group hover:scale-110 transition-transform">
            <div class="w-7 h-7 rounded-full ${isFirstStop ? 'bg-emerald-600 ring-emerald-500/50' : isLastStop ? 'bg-amber-600 ring-amber-500/50' : 'bg-cyan-600 ring-cyan-500/40'} text-white font-mono font-black text-xs border-2 border-white shadow-xl flex items-center justify-center ring-4">
              ${stopNumber}
            </div>
            <div class="absolute -top-4 bg-slate-950/90 text-cyan-300 text-[8.5px] font-mono font-bold px-1.5 py-0.2 rounded shadow border border-cyan-500/50 whitespace-nowrap">
              PJ ${dest.mpjShort || dest.mpj}
            </div>
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const stopMarker = L.marker([dest.lat, dest.lng], {
        icon: stopIcon,
        zIndexOffset: 13000 + idx,
        pane: "selectedMarkerPane",
      });

      // Quick hover tooltip
      const quickStopTooltip = `
        <div class="px-2 py-1 rounded bg-slate-950/95 text-white text-xs font-mono shadow-xl border border-cyan-500/50 pointer-events-none whitespace-nowrap">
          <span class="font-bold text-cyan-400">#${stopNumber}</span> PJ ${dest.mpjShort || dest.mpj} (${dest.grad}) • <span class="text-amber-400 font-bold">${dest.palete} pal.</span>
        </div>
      `;
      stopMarker.bindTooltip(quickStopTooltip, {
        direction: "top",
        offset: [0, -14],
        className: "quick-leaflet-tooltip",
        opacity: 1,
      });

      const stopPopupHtml = `
        <div class="p-2.5 font-sans text-slate-900 min-w-[240px]">
          <div class="flex items-center justify-between gap-1 mb-1 pb-1 border-b border-slate-200">
            <span class="text-[10px] font-bold uppercase tracking-wider ${isFirstStop ? 'text-emerald-700 bg-emerald-50 border-emerald-200' : isLastStop ? 'text-amber-700 bg-amber-50 border-amber-200' : 'text-cyan-700 bg-cyan-50 border-cyan-200'} px-1.5 py-0.5 rounded border">
              ${dest.opisIstovara || `Stajalište #${stopNumber} od ${validDests.length}`}
            </span>
            <span class="font-mono font-bold text-xs text-slate-700">PJ ${dest.mpjShort || dest.mpj}</span>
          </div>
          <h4 class="font-bold text-xs text-slate-900 mb-0.5">${dest.naziv}</h4>
          <p class="text-[11px] text-slate-500 mb-2">${dest.grad} &bull; ${dest.adresa || ''}</p>

          <div class="bg-cyan-50/70 border border-cyan-200/80 rounded p-1.5 text-[11px] font-mono space-y-1 mb-2">
            <div class="flex justify-between">
              <span class="text-slate-600">Paleta za istovar:</span>
              <span class="font-bold text-cyan-800">${dest.palete} pal.</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-600">Broj prijemnih listova:</span>
              <span class="font-bold text-slate-800">${dest.brojPl} PL</span>
            </div>
            ${dest.vrijemeUtovara ? `
            <div class="flex justify-between">
              <span class="text-slate-600">Završetak utovara:</span>
              <span class="font-bold text-slate-700">${String(dest.vrijemeUtovara).substring(11, 19) || dest.vrijemeUtovara}</span>
            </div>
            ` : ''}
            <div class="flex justify-between">
              <span class="text-slate-600">Pripada turi:</span>
              <span class="font-bold text-blue-700">TL #${tour.brojTl}</span>
            </div>
            <div class="flex justify-between text-[10px] text-slate-500 pt-0.5 border-t border-cyan-200/60">
              <span>FILO pozicija:</span>
              <span class="font-semibold text-slate-700">${isFirstStop ? '🚪 Na vratima prikolice' : isLastStop ? '🚛 Uz kabinu kamiona' : '📦 Sredina prikolice'}</span>
            </div>
          </div>

          <div class="flex items-center gap-1.5 pt-1 border-t border-slate-100">
            <a href="https://www.google.com/maps?q=${dest.lat},${dest.lng}" target="_blank" rel="noopener noreferrer" class="flex-1 text-center text-[10px] font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 py-1 px-1.5 rounded border border-cyan-200 no-underline transition-colors">
              Google Maps
            </a>
          </div>
        </div>
      `;

      stopMarker.bindPopup(stopPopupHtml);
      stopMarker.on("click", (e) => {
        if (e && e.originalEvent) {
          e.originalEvent.__leaflet_handled = true;
          L.DomEvent.stopPropagation(e.originalEvent);
        }
      });
      stopMarker.addTo(tourLayer);
    });
  }, [selectedVehicleId, trackedVehicle, vehicles]);

  // Handle Smart Vehicle Tracking & Camera Lock (No aggressive periodic fitBounds jumps)
  useEffect(() => {
    if (!trackedVehicle || !mapInstanceRef.current) return;
    const vehicleId = typeof trackedVehicle === "object" ? trackedVehicle.vehicleId : trackedVehicle;
    if (!vehicleId) return;

    const v = (vehicles || []).find(
      (x) => String(x.id) === String(vehicleId) ||
             String(x.registration).toUpperCase() === String(vehicleId).toUpperCase()
    );
    if (!v) return;

    const map = mapInstanceRef.current;
    const trackTs = typeof trackedVehicle === "object" ? trackedVehicle.ts : vehicleId;
    const isNewTrackRequest = lastTrackedRequestRef.current !== trackTs;

    if (isNewTrackRequest) {
      lastTrackedRequestRef.current = trackTs;
      setIsTrackingPaused(false);

      if (v.activeTour && v.activeTour.destinations && v.activeTour.destinations.length > 0) {
        const points = [];
        if (v.activeTour.vpjCoords) points.push([v.activeTour.vpjCoords.lat, v.activeTour.vpjCoords.lng]);
        if (v.lat && v.lng) points.push([v.lat, v.lng]);
        v.activeTour.destinations.forEach((d) => {
          if (d.lat && d.lng && !isNaN(d.lat) && !isNaN(d.lng)) {
            points.push([d.lat, d.lng]);
          }
        });

        if (points.length >= 2) {
          map.fitBounds(points, {
            padding: [60, 60],
            maxZoom: 13,
            animate: true,
          });
          return;
        }
      }

      if (v.lat && v.lng && !isNaN(v.lat) && !isNaN(v.lng)) {
        map.flyTo([v.lat, v.lng], 13, {
          animate: true,
          duration: 0.8,
        });
      }
    } else {
      // Continuous Telemetry Follow: only smoothly panTo if camera lock is active and NOT paused by user drag!
      // This PRESERVES the user's current zoom level and avoids violent fitBounds jumps!
      if (!isTrackingPaused && v.lat && v.lng && !isNaN(v.lat) && !isNaN(v.lng)) {
        map.panTo([v.lat, v.lng], {
          animate: true,
          duration: 1.0,
        });
      }
    }
  }, [trackedVehicle, vehicles, isTrackingPaused]);

  const activeConfig = TILE_LAYERS[currentTileLayer] || TILE_LAYERS.esriStreets || TILE_LAYERS.osm;
  const ActiveIcon = THEME_ICONS[activeConfig?.iconName] || Layers;

  return (
    <div
      ref={outerContainerRef}
      className={`relative w-full h-full min-h-0 rounded-xl overflow-hidden bg-[#0A0A0C] border border-slate-200/80 dark:border-[#26262B] shadow-sm select-none ${className}`}
      style={{ width: "100%", height: "100%" }}
    >
      {/* Top Left Floating Map Controls */}
      <div className="absolute top-2.5 left-2.5 z-[1000] flex flex-wrap items-center gap-1.5 select-none">
        {/* Dropdown za odabir logističke teme mape */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="flex items-center gap-1.5 h-7 px-2.5 bg-slate-900/95 hover:bg-slate-800 text-white backdrop-blur-md border border-slate-700/80 rounded-md text-[11px] font-semibold shadow-md transition-all cursor-pointer group"
              title="Promijeni logističku podlogu mape (automatski se pamti kao zadano)"
            >
              <ActiveIcon className="w-3.5 h-3.5 text-cyan-400 group-hover:scale-110 transition-transform shrink-0" />
              <span className="font-medium text-slate-300 hidden sm:inline">Tema:</span>
              <span className="font-bold text-white max-w-[140px] truncate">
                {activeConfig.name}
              </span>
              <ChevronDown className="w-3 h-3 text-slate-400 group-hover:text-white transition-colors ml-0.5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            sideOffset={6}
            container={outerContainerRef.current}
            className="z-[9999] w-80 max-h-[480px] overflow-y-auto bg-slate-900/95 backdrop-blur-md border border-slate-700/90 text-slate-200 p-1.5 shadow-2xl rounded-xl"
          >
            <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-400 border-b border-slate-800 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                Logističke teme mape
              </span>
              <span className="text-[9px] font-normal text-slate-400">
                {Object.keys(TILE_LAYERS).length} stilova &bull; Pamti izbor
              </span>
            </div>

            {THEME_CATEGORIES.map((category, catIdx) => {
              const themesInCat = Object.entries(TILE_LAYERS).filter(
                ([_, conf]) => conf.category === category
              );
              if (themesInCat.length === 0) return null;

              return (
                <div key={category} className="mt-1">
                  {catIdx > 0 && <DropdownMenuSeparator className="bg-slate-800/80 my-1" />}
                  <DropdownMenuLabel className="px-2 py-0.5 text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                    {category}
                  </DropdownMenuLabel>
                  <div className="space-y-0.5">
                    {themesInCat.map(([key, config]) => {
                      const IconComp = THEME_ICONS[config.iconName] || Map;
                      const isSelected = currentTileLayer === key;

                      return (
                        <DropdownMenuItem
                          key={key}
                          onClick={() => handleTileLayerChange(key)}
                          className={`flex items-start gap-2.5 px-2 py-1.5 rounded-lg cursor-pointer transition-colors ${
                            isSelected
                              ? "bg-cyan-500/20 text-cyan-200 border border-cyan-500/40"
                              : "hover:bg-slate-800/80 text-slate-300"
                          }`}
                        >
                          <div
                            className={`p-1.5 rounded-md shrink-0 mt-0.5 ${
                              isSelected
                                ? "bg-cyan-500 text-slate-950 shadow-sm"
                                : "bg-slate-800 text-slate-400"
                            }`}
                          >
                            <IconComp className="w-3.5 h-3.5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <span
                                className={`text-xs font-semibold truncate ${
                                  isSelected ? "text-cyan-300 font-bold" : "text-white"
                                }`}
                              >
                                {config.name}
                              </span>
                              {isSelected ? (
                                <span className="flex items-center gap-1 text-[8.5px] px-1.5 py-0.5 rounded bg-cyan-500 text-slate-950 font-bold shrink-0">
                                  <Check className="w-2.5 h-2.5" />
                                  Zadano
                                </span>
                              ) : config.badge ? (
                                <span className="text-[8.5px] px-1 py-0 rounded bg-slate-800/90 text-slate-400 font-mono shrink-0">
                                  {config.badge}
                                </span>
                              ) : null}
                            </div>
                            <p className="text-[9.5px] text-slate-400 line-clamp-1 leading-snug mt-0.5">
                              {config.description}
                            </p>
                          </div>
                        </DropdownMenuItem>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Logistics Routes Toggle */}
        <Button
          size="sm"
          variant="flat"
          onClick={() => setShowLogisticsLines(!showLogisticsLines)}
          className={`h-7 px-2.5 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 text-[11px] font-semibold shadow-md ${
            showLogisticsLines ? "text-cyan-400 border-cyan-500/40" : "text-slate-400"
          }`}
          startContent={
            showLogisticsLines ? <Eye className="w-3.5 h-3.5 text-cyan-400" /> : <EyeOff className="w-3.5 h-3.5" />
          }
        >
          {showLogisticsLines ? "Rute Aktivne" : "Rute Sakrivene"}
        </Button>

        {/* Live Vehicles / Fleet Toggle */}
        <Button
          size="sm"
          variant="flat"
          onClick={() => {
            if (onToggleShowVehicles) {
              onToggleShowVehicles(!effectiveShowVehicles);
            } else {
              setInternalShowVehicles(!internalShowVehicles);
            }
          }}
          className={`h-7 px-2.5 bg-slate-900/90 backdrop-blur-md border text-[11px] font-semibold shadow-md ${
            effectiveShowVehicles
              ? "text-emerald-400 border-emerald-500/50 ring-1 ring-emerald-500/30"
              : "text-slate-400 border-slate-700/80"
          }`}
          startContent={<Truck className={`w-3.5 h-3.5 ${effectiveShowVehicles ? "text-emerald-400" : ""}`} />}
        >
          {effectiveShowVehicles
            ? `Vozila (${vehicles.filter((v) => v.speed > 0).length}/${vehicles.length})`
            : "Vozila Skrivena"}
        </Button>

        {/* Active Tours (TL 80) Filter Button */}
        {effectiveShowVehicles && (
          <Button
            size="sm"
            variant="flat"
            onClick={() => setFilterActiveToursOnly(!filterActiveToursOnly)}
            className={`h-7 px-2.5 bg-slate-900/90 backdrop-blur-md border text-[11px] font-semibold shadow-md transition-all ${
              filterActiveToursOnly
                ? "text-blue-400 border-blue-500/80 ring-1 ring-blue-500/40 bg-blue-950/60"
                : "text-slate-300 border-slate-700/80 hover:text-white"
            }`}
            startContent={<Truck className={`w-3.5 h-3.5 ${filterActiveToursOnly ? "text-blue-400" : "text-blue-400/70"}`} />}
          >
            {filterActiveToursOnly
              ? `Samo TL 80 (${vehicles.filter((v) => v.hasActiveTour || v.activeTour).length})`
              : `Aktivne Ture (${vehicles.filter((v) => v.hasActiveTour || v.activeTour).length})`}
          </Button>
        )}

        {/* Reset / Center BiH View Button */}
        <Tooltip content="Centriraj kartu na BiH">
          <Button
            size="sm"
            isIconOnly
            variant="flat"
            onClick={handleResetView}
            aria-label="Centriraj BiH"
            className="h-7 w-7 min-w-7 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 text-slate-200 hover:text-cyan-400 shadow-md"
          >
            <Crosshair className="w-3.5 h-3.5" />
          </Button>
        </Tooltip>

        {/* Fullscreen Toggle Button (Triggers full workspace fullscreen) */}
        <Tooltip content={isFullscreen ? "Izađi iz Fullscreena (ESC)" : "Puni Ekran (Fullscreen)"}>
          <Button
            size="sm"
            isIconOnly
            variant="flat"
            onClick={onToggleFullscreen}
            aria-label="Fullscreen Toggle"
            className={`h-7 w-7 min-w-7 bg-slate-900/90 backdrop-blur-md border text-slate-200 hover:text-cyan-400 shadow-md ${
              isFullscreen ? "border-cyan-500 text-cyan-400 ring-1 ring-cyan-500/30" : "border-slate-700/80"
            }`}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </Button>
        </Tooltip>

        {/* Active Plan Filter Badge (Dan & Režim) */}
        {planFilterState?.isPlanFilterActive && (
          <div className="flex items-center gap-1.5 h-7 px-2.5 rounded-lg bg-purple-950/90 backdrop-blur-md border border-purple-500/60 text-white shadow-xl animate-fadeIn">
            <Truck className="w-3.5 h-3.5 text-purple-400 shrink-0" />
            <div className="flex items-center gap-1 text-[11px]">
              <span className="text-purple-300 font-medium">Plan:</span>
              <span className="font-bold text-white capitalize">
                {DAY_NAMES[planFilterState.selectedDay] || (planFilterState.selectedDay === "all" ? "Svi dani" : planFilterState.selectedDay)}
              </span>
              {planFilterState.selectedRegime !== "all" && (
                <>
                  <span className="text-purple-400">•</span>
                  <span className="font-bold text-amber-300">{planFilterState.selectedRegime}</span>
                </>
              )}
              <span className="ml-1 px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-purple-800/80 text-purple-200">
                {renderedStoreCount} MPJ
              </span>
            </div>
            {onClearPlanFilter && (
              <button
                type="button"
                onClick={onClearPlanFilter}
                className="ml-1 p-0.5 rounded hover:bg-purple-800/80 text-purple-300 hover:text-white transition-colors cursor-pointer"
                title="Poništi filter plana i prikaži sve objekte"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Active Vehicle Tracking HUD Floating Pill */}
      {trackedVehicle && (
        <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-[1001] flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-950/95 text-white backdrop-blur-md border border-slate-700/80 shadow-2xl text-xs select-none animate-fadeIn">
          <div className="flex items-center gap-1.5 font-mono">
            <span className={`w-2.5 h-2.5 rounded-full ${isTrackingPaused ? "bg-amber-400" : "bg-emerald-400 animate-pulse"}`} />
            <span className="font-bold text-amber-300">
              {typeof trackedVehicle === "object" ? trackedVehicle.vehicleId : trackedVehicle}
            </span>
          </div>
          <div className="h-3 w-px bg-slate-700" />
          {isTrackingPaused ? (
            <span className="text-[10.5px] text-amber-300 font-sans font-medium flex items-center gap-1">
              Praćenje pauzirano
            </span>
          ) : (
            <span className="text-[10.5px] text-emerald-400 font-sans font-medium flex items-center gap-1">
              Kamera zaključana
            </span>
          )}
          {isTrackingPaused && (
            <button
              type="button"
              onClick={() => {
                setIsTrackingPaused(false);
                const vehicleId = typeof trackedVehicle === "object" ? trackedVehicle.vehicleId : trackedVehicle;
                const v = (vehicles || []).find(
                  (x) => String(x.id) === String(vehicleId) ||
                         String(x.registration).toUpperCase() === String(vehicleId).toUpperCase()
                );
                if (v && v.lat && v.lng && mapInstanceRef.current) {
                  mapInstanceRef.current.panTo([v.lat, v.lng], { animate: true, duration: 0.8 });
                }
              }}
              className="px-2 py-0.5 text-[10px] bg-cyan-600 hover:bg-cyan-500 text-white font-sans font-bold rounded-full cursor-pointer transition-colors shadow-sm"
              title="Ponovo zaključi i centriraj kameru na vozilo"
            >
              Centriraj
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setIsTrackingPaused(false);
              lastTrackedRequestRef.current = null;
              if (onStopTracking) onStopTracking();
            }}
            className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-full cursor-pointer transition-colors ml-0.5"
            title="Isključi praćenje vozila"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top Right Legend Card - Cleanly offset below 'Otvori Registar' when closed to avoid overlap */}
      <div
        className={`absolute z-[900] hidden md:block select-none pointer-events-none transition-all duration-200 ${
          !isTablePanelOpen ? "top-12 right-2.5" : "top-2.5 right-2.5"
        }`}
      >
        <div className="bg-slate-950/90 backdrop-blur-md p-2 sm:p-2.5 rounded-xl border border-slate-800 text-white shadow-xl max-w-xs space-y-1.5 pointer-events-auto">
          <div
            className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-1 cursor-pointer hover:opacity-90"
            onClick={() => setIsLegendCollapsed(!isLegendCollapsed)}
            title={isLegendCollapsed ? "Proširi legendu centara" : "Skupi legendu centara"}
          >
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Warehouse className="w-3.5 h-3.5 text-cyan-400" />
              Glavna Logistika
            </span>
            <div className="flex items-center gap-1">
              <Badge variant="secondary" className="text-[10px] font-mono h-4 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                2 LDC + 2 DC
              </Badge>
              <span className="text-slate-400 hover:text-white p-0.5">
                {isLegendCollapsed ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronUp className="w-3.5 h-3.5" />
                )}
              </span>
            </div>
          </div>

          {!isLegendCollapsed && (
            <>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px] font-mono">
                {LOGISTICS_HUBS.map((h) => (
                  <div key={h.id} className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: h.color }} />
                    <span className="truncate text-slate-300" title={h.name}>
                      {h.name.split(" ")[0]} {h.name.split(" ")[1]}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-1.5 border-t border-slate-800 text-[10px] text-slate-400 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  <span>MPJ Mreža BiH</span>
                </span>
                {effectiveShowVehicles && vehicles.length > 0 && (
                  <span className="flex items-center gap-1 text-[9px] text-emerald-400 font-mono font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {vehicles.filter((v) => v.speed > 0).length} u pokretu
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Main Leaflet Map Div */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Bottom Info Status Bar */}
      {hoveredEntity && (
        <div className="absolute bottom-4 left-4 z-[1000] bg-slate-950/90 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-800 text-white shadow-lg text-xs font-mono flex items-center gap-2 animate-fadeIn">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: hoveredEntity.color || "#38BDF8" }}
          />
          <span className="font-bold text-slate-200">{hoveredEntity.name || hoveredEntity.fullName}</span>
          <span className="text-slate-400">&bull;</span>
          <span className="text-slate-400">{hoveredEntity.city}</span>
          {hoveredEntity.vpjCount && (
            <span className="text-cyan-400 font-bold">({hoveredEntity.vpjCount} VPJ skladišta)</span>
          )}
        </div>
      )}

      {/* Global Leaflet Tooltip Styling for Quick Hover Cards */}
      <style jsx global>{`
        .leaflet-tooltip.quick-leaflet-tooltip {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          padding: 0 !important;
        }
        .leaflet-tooltip.quick-leaflet-tooltip::before {
          display: none !important;
        }
        .leaflet-tile-pane .fiord-color-tiles img.leaflet-tile,
        .leaflet-tile.fiord-color-tiles,
        img.fiord-color-tiles {
          filter: brightness(0.92) contrast(1.15) sepia(35%) hue-rotate(180deg) saturate(180%) !important;
        }
      `}</style>
    </div>
  );
}

