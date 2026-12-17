"use client";

import React, { useState, useRef, useMemo, useCallback, useEffect } from "react";
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Layers,
  Truck,
  Columns,
  Maximize2,
  Minimize2,
  Warehouse,
  Database,
  Cpu,
  GitCompare,
  Box,
  Search,
  Download,
  X,
  PanelRight,
  PanelRightClose,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tooltip } from "@/components/ui/tooltip";
import { useTheme } from "@/lib/theme-context";
import { LDC_TZ_RAMP_DOORS } from "@/data/ldcLayoutData";
import {
  isPassageSegment,
  isFourSlotSegment,
  isTwoSlotSegment,
  isCrossbarSegment,
} from "./ldcBlueprintCoordinates";
import { LdcEditModeToolbar } from "./editor/LdcEditModeToolbar";
import { LdcEditInspector } from "./editor/LdcEditInspector";
import { LdcEditCodeModal } from "./editor/LdcEditCodeModal";
import { LdcAisleGeneratorModal } from "./editor/LdcAisleGeneratorModal";
import { LdcDynamicElementRenderer } from "./editor/LdcDynamicElementRenderer";
import { loadFullWarehouseElements } from "./editor/ldcWarehouseImporter";
import { computeBufferGridPatch } from "./editor/ldcRackHelper";
import {
  loadWarehouseLayout,
  publishWarehouseLayout,
  saveLocalDraft,
  clearLocalDraft,
} from "./ldcLayoutStore";
import { useAuth } from "@/lib/auth-context";
import { Edit3, Flame } from "lucide-react";

export function LdcBlueprintCanvas({
  warehouse,
  selectedWarehouseId = "tuzla",
  onWarehouseChange = () => {},
  activeTab = "blueprint",
  onTabChange = () => {},
  activeLevel = "prizemlje",
  onLevelChange = () => {},
  selectedZone = null,
  onSelectZone = () => {},
  searchQuery = "",
  onSearchChange = () => {},
  onExport = () => {},
  isFullscreen = false,
  onToggleFullscreen = () => {},
  onLayoutSync = () => {},
}) {
  const authCtx = useAuth();
  const currentUser = authCtx?.user || null;
  const themeContext = useTheme();
  const isDark = themeContext ? themeContext.isDark : true;

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [selectedElement, setSelectedElement] = useState(null);
  const [selectedBay, setSelectedBay] = useState(null);
  const [selectedSlotLetter, setSelectedSlotLetter] = useState("A");
  const [displayMode, setDisplayMode] = useState("all"); // 'all' | 'ramps_only' | 'racks_only'
  const [isSpacePressed, setIsSpacePressed] = useState(false);

  // Draw.io style spacebar pan tracking
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === "Space" && e.target.tagName !== "INPUT" && e.target.tagName !== "TEXTAREA" && e.target.tagName !== "SELECT") {
        setIsSpacePressed(true);
      }
    };
    const handleKeyUp = (e) => {
      if (e.code === "Space") {
        setIsSpacePressed(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const isInspectorOpen = !isSidebarCollapsed;
  const setIsInspectorOpen = useCallback((val) => {
    setIsSidebarCollapsed((prev) => {
      const nextOpen = typeof val === "function" ? val(!prev) : Boolean(val);
      return !nextOpen;
    });
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setIsSidebarCollapsed(true);
    }
  }, []);

  const svgRef = useRef(null);

  // =========================================================================
  // VISUAL WAREHOUSE BUILDER & EDIT MODE STATE
  // =========================================================================
  const [isEditMode, setIsEditMode] = useState(false);
  const [activeEditTool, setActiveEditTool] = useState("select");
  const [cadOpacity, setCadOpacity] = useState(0);
  const [snapGrid, setSnapGrid] = useState(10);
  const [selectedEditElementId, setSelectedEditElementId] = useState(null);
  const [customElements, setCustomElements] = useState([]);
  const [isCodeModalOpen, setIsCodeModalOpen] = useState(false);
  const [isGeneratorModalOpen, setIsGeneratorModalOpen] = useState(false);
  const [layoutSource, setLayoutSource] = useState("seed");
  const [isPublishingCloud, setIsPublishingCloud] = useState(false);
  const [isPublishedCloudNotice, setIsPublishedCloudNotice] = useState(false);
  const [isSavedNotice, setIsSavedNotice] = useState(false);
  const [hideStaticLayout, setHideStaticLayout] = useState(false);

  // Undo / Redo History Stack (max 50 states)
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const historyRef = useRef([]);
  const historyIndexRef = useRef(-1);

  // Commit changes to history stack
  const commitHistory = useCallback((nextElements) => {
    setCustomElements((prev) => {
      const resolved = typeof nextElements === "function" ? nextElements(prev) : nextElements;
      const curIdx = historyIndexRef.current;
      const newHist = historyRef.current.slice(0, curIdx + 1);
      newHist.push(resolved);
      if (newHist.length > 50) newHist.shift();
      historyRef.current = newHist;
      historyIndexRef.current = newHist.length - 1;
      setCanUndo(historyIndexRef.current > 0);
      setCanRedo(false);
      return resolved;
    });
  }, []);

  // Undo action
  const handleUndo = useCallback(() => {
    if (historyIndexRef.current > 0) {
      historyIndexRef.current -= 1;
      const target = historyRef.current[historyIndexRef.current];
      setCustomElements(target);
      setCanUndo(historyIndexRef.current > 0);
      setCanRedo(true);
      if (selectedEditElementId && !target.some((e) => e.id === selectedEditElementId)) {
        setSelectedEditElementId(null);
      }
    }
  }, [selectedEditElementId]);

  // Redo action
  const handleRedo = useCallback(() => {
    if (historyIndexRef.current < historyRef.current.length - 1) {
      historyIndexRef.current += 1;
      const target = historyRef.current[historyIndexRef.current];
      setCustomElements(target);
      setCanUndo(true);
      setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
      if (selectedEditElementId && !target.some((e) => e.id === selectedEditElementId)) {
        setSelectedEditElementId(null);
      }
    }
  }, [selectedEditElementId]);

  // Uvoz svih postojećih skladišnih komponenti (Zone P, Zone V, zidovi, sobe) u editor
  const handleImportWarehouse = useCallback(() => {
    const imported = loadFullWarehouseElements();
    commitHistory(imported);
    setHideStaticLayout(false);
    if (imported.length > 0) {
      setSelectedEditElementId(imported[0].id);
    }
  }, [commitHistory]);

  const [draggingElementId, setDraggingElementId] = useState(null);
  const [resizingElementId, setResizingElementId] = useState(null);
  const dragOffsetRef = useRef({ offsetX: 0, offsetY: 0, startX: 0, startY: 0, startW: 0, startH: 0 });
  const clipboardRef = useRef(null);

  // SVG coordinate transformation helper
  const getSvgCoords = useCallback((clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return { x: 1260, y: 720 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 1260, y: 720 };
    const svgP = pt.matrixTransform(ctm.inverse());
    return { x: svgP.x, y: svgP.y };
  }, []);

  const DEFAULT_SEED_ELEMENTS = useMemo(() => loadFullWarehouseElements(), []);
  const EDITOR_STORAGE_KEY = "ldc_editor_elements_v3";

  // Reset to default clean CAD layout
  const handleResetLayout = useCallback(() => {
    if (window.confirm("Da li sigurno želite poništiti sve lokalne izmjene i vratiti layout na fabričko CAD stanje?")) {
      clearLocalDraft(selectedWarehouseId);
      commitHistory(DEFAULT_SEED_ELEMENTS);
      setLayoutSource("seed");
      onLayoutSync(DEFAULT_SEED_ELEMENTS, "seed");
      setSelectedEditElementId(null);
      setHideStaticLayout(false);
    }
  }, [DEFAULT_SEED_ELEMENTS, commitHistory, selectedWarehouseId, onLayoutSync]);

  // Load custom elements on mount from Firestore live doc -> localStorage -> full CAD layout
  useEffect(() => {
    if (typeof window === "undefined") return;
    let cancelled = false;
    (async () => {
      const result = await loadWarehouseLayout(selectedWarehouseId, DEFAULT_SEED_ELEMENTS);
      if (cancelled) return;
      const initial = Array.isArray(result.elements) && result.elements.length > 0 ? result.elements : DEFAULT_SEED_ELEMENTS;
      setCustomElements(initial);
      setLayoutSource(result.source || "seed");
      onLayoutSync(initial, result.source || "seed");
      historyRef.current = [initial];
      historyIndexRef.current = 0;
      setCanUndo(false);
      setCanRedo(false);
    })();
    return () => { cancelled = true; };
  }, [DEFAULT_SEED_ELEMENTS, selectedWarehouseId, onLayoutSync]);

  // Keep parent 3D Heatmap in sync whenever 2D layout changes
  useEffect(() => {
    if (customElements.length > 0) {
      onLayoutSync(customElements, layoutSource);
    }
  }, [customElements, layoutSource, onLayoutSync]);

  // Save local draft to localStorage
  const handleSaveCustomElements = useCallback(() => {
    if (typeof window === "undefined") return;
    if (saveLocalDraft(selectedWarehouseId, customElements)) {
      setIsSavedNotice(true);
      setTimeout(() => setIsSavedNotice(false), 2000);
    }
  }, [customElements, selectedWarehouseId]);

  // Publish live layout directly to Firebase Firestore (persists across deploys for all users!)
  const handlePublishCloud = useCallback(async () => {
    if (isPublishingCloud || customElements.length === 0) return;
    setIsPublishingCloud(true);
    try {
      await publishWarehouseLayout(selectedWarehouseId, customElements, currentUser);
      setLayoutSource("firestore");
      onLayoutSync(customElements, "firestore");
      setIsPublishedCloudNotice(true);
      setTimeout(() => setIsPublishedCloudNotice(false), 3000);
    } catch (err) {
      console.error("Objava layouta na Firestore nije uspjela:", err);
      window.alert("Objava na Firebase nije uspjela (provjerite admin prava ili internet vezu). Nacrt je sačuvan lokalno.");
      saveLocalDraft(selectedWarehouseId, customElements);
    } finally {
      setIsPublishingCloud(false);
    }
  }, [isPublishingCloud, customElements, selectedWarehouseId, currentUser, onLayoutSync]);

  // Add generated aisles from LdcAisleGeneratorModal
  const handleGenerateAisles = useCallback((generatedList = []) => {
    if (!Array.isArray(generatedList) || generatedList.length === 0) return;
    const next = [...customElements, ...generatedList];
    commitHistory(next);
    saveLocalDraft(selectedWarehouseId, next);
    setSelectedEditElementId(generatedList[0].id);
  }, [customElements, commitHistory, selectedWarehouseId]);

  // Snapping helper
  const snap = useCallback((val) => {
    if (!snapGrid || snapGrid <= 1) return Math.round(val);
    return Math.round(val / snapGrid) * snapGrid;
  }, [snapGrid]);

  // Add presets (anywhere across the entire warehouse layout)
  const handleAddPreset = useCallback((presetType) => {
    const baseId = `custom_${Date.now()}`;
    let center = { x: 1260, y: 720 };
    if (svgRef.current) {
      const rect = svgRef.current.getBoundingClientRect();
      const centerScreenX = rect.left + rect.width / 2;
      const centerScreenY = rect.top + rect.height / 2;
      center = getSvgCoords(centerScreenX, centerScreenY);
    }
    const cx = snap(center.x);
    const cy = snap(center.y);

    let newEl = null;
    if (presetType === "wall_horizontal") {
      newEl = {
        id: baseId,
        type: "wall",
        zone: "ALL",
        label: "Zid (H)",
        x: cx - 90,
        y: cy - 4,
        width: 180,
        height: 8,
        fill: "#334155",
        stroke: "#64748b",
      };
    } else if (presetType === "wall_vertical") {
      newEl = {
        id: baseId,
        type: "wall",
        zone: "ALL",
        label: "Zid (V)",
        x: cx - 4,
        y: cy - 90,
        width: 8,
        height: 180,
        fill: "#334155",
        stroke: "#64748b",
      };
    } else if (presetType === "rack_vertical" || presetType === "rack_vertical_kontra") {
      const isKontra = presetType === "rack_vertical_kontra";
      newEl = {
        id: baseId,
        type: "rack",
        zone: cx < 1280 ? "P" : (cy < 730 ? "V" : "S"),
        label: isKontra ? "Regal (V-Kontra)" : "Regal (V)",
        aisle: cx < 1280 ? "P1" : (cy < 730 ? "V5" : "S1"),
        aisleNumber: cx < 1280 ? 1 : (cy < 730 ? 5 : 1),
        rackNumber: 1,
        orientation: "vertical",
        flipped: isKontra,
        baysCount: 2,
        numberingScheme: "odd_asc",
        levelsCount: 5,
        slotsCount: 3,
        x: cx - 16,
        y: cy - 54,
        width: 32,
        height: 108,
        fill: "#f8fafc",
        stroke: "#cbd5e1",
        strokeWidth: 1,
        rx: 2,
      };
    } else if (presetType === "rack_horizontal") {
      newEl = {
        id: baseId,
        type: "rack",
        zone: cx < 1280 ? "P" : (cy < 730 ? "V" : "S"),
        label: "Regal (H)",
        aisle: cx < 1280 ? "P1" : (cy < 730 ? "V1" : "S1"),
        aisleNumber: 1,
        rackNumber: 1,
        orientation: "horizontal",
        baysCount: 2,
        numberingScheme: "odd_asc",
        levelsCount: 5,
        slotsCount: 3,
        x: cx - 54,
        y: cy - 16,
        width: 108,
        height: 32,
        fill: "#f8fafc",
        stroke: "#cbd5e1",
        strokeWidth: 1,
        rx: 2,
      };
    } else if (presetType === "buffer") {
      newEl = {
        id: baseId,
        type: "buffer",
        zone: cx < 1280 ? "P" : (cy < 730 ? "V" : (cx < 2010 ? "S" : "Z")),
        code: `XD-${String(Date.now()).slice(-3)}`,
        label: "X-Dock / Buffer",
        rows: 2,
        cols: 5,
        capacity: 10,
        direction: "CROSS-DOCK",
        labelPos: "top",
        x: cx - 30,
        y: cy - 12,
        width: 60,
        height: 24,
        fill: "#f8fafc",
        stroke: "#64748b",
        darkFill: "#1e293b",
        darkStroke: "#475569",
      };
    } else if (presetType === "single_bay") {
      newEl = {
        id: baseId,
        type: "bay",
        zone: cx < 1280 ? "P" : (cy < 730 ? "V" : "S"),
        label: "Polje",
        x: cx - 18,
        y: cy - 12,
        width: 36,
        height: 24,
        fill: "#fff2cc",
        stroke: "#d6b656",
      };
    } else if (presetType === "room_custom") {
      newEl = {
        id: baseId,
        type: "room",
        zone: cx < 1280 ? "P" : (cy < 730 ? "V" : "S"),
        label: "Nova Prostorija",
        x: cx - 70,
        y: cy - 35,
        width: 140,
        height: 70,
        fill: "#fed9cc",
        stroke: "#ea580c",
      };
    } else if (presetType === "room_punionica") {
      newEl = {
        id: baseId,
        type: "room",
        zone: "V",
        label: "PUNIONICA VILJUŠKARA",
        x: cx - 90,
        y: cy - 17,
        width: 180,
        height: 35,
        fill: "#fed9cc",
        stroke: "#ea580c",
      };
    }

    if (newEl) {
      commitHistory((prev) => [...prev, newEl]);
      setSelectedEditElementId(newEl.id);
    }
  }, [getSvgCoords, snap, commitHistory]);

  // Delete element
  const handleDeleteElement = useCallback((id) => {
    commitHistory((prev) => prev.filter((el) => el.id !== id));
    if (selectedEditElementId === id) setSelectedEditElementId(null);
  }, [commitHistory, selectedEditElementId]);

  // Duplicate element
  const handleDuplicateElement = useCallback((el) => {
    const clone = {
      ...el,
      id: `custom_${Date.now()}`,
      label: `${el.label || "Element"} (kopija)`,
      x: snap(el.x + (snapGrid || 20)),
      y: snap(el.y + (snapGrid || 20)),
    };
    commitHistory((prev) => [...prev, clone]);
    setSelectedEditElementId(clone.id);
  }, [commitHistory, snap, snapGrid]);

  // Update element
  const handleUpdateElement = useCallback((updated) => {
    commitHistory((prev) => prev.map((el) => (el.id === updated.id ? updated : el)));
  }, [commitHistory]);

  // Ažuriraj paletnu mrežu (Red × Kolona = Kapacitet) za buffer i X-Dock elemente
  const handleBufferGridChange = useCallback(
    (elementId, nextRows, nextCols, opts = {}) => {
      const target = customElements.find((item) => item.id === elementId);
      if (!target) return;
      const patch = computeBufferGridPatch(target, nextRows, nextCols, opts);
      const updated = { ...target, ...patch };
      const nextList = customElements.map((item) => (item.id === elementId ? updated : item));
      commitHistory(nextList);

      if (opts.persist && typeof window !== "undefined") {
        try {
          localStorage.setItem(EDITOR_STORAGE_KEY, JSON.stringify(nextList));
        } catch {}
      }

      setSelectedElement((prev) => {
        if (!prev) return prev;
        if (prev.elementId === elementId || (prev.code && prev.code === target.code)) {
          return {
            ...prev,
            rows: patch.rows,
            cols: patch.cols,
            capacity: patch.capacity,
            description: `Buffer / podna paletna pozicija ${updated.code || updated.label} (${patch.rows} red. × ${patch.cols} kol. = ${patch.capacity} paletnih mjesta)`,
          };
        }
        if (
          prev.type?.includes("Ramp Door") &&
          target.doorNumber &&
          String(prev.doorNumber) === String(target.doorNumber)
        ) {
          const updatedSpots = (prev.bufferSpots || []).map((sp) =>
            sp.elementId === elementId || sp.code === target.code
              ? { ...sp, rows: patch.rows, cols: patch.cols, capacity: patch.capacity }
              : sp
          );
          const totalCap = updatedSpots.reduce((s, sp) => s + (Number(sp.capacity) || 0), 0);
          return {
            ...prev,
            bufferSpots: updatedSpots,
            totalCapacity: totalCap,
          };
        }
        return prev;
      });
    },
    [customElements, commitHistory]
  );

  // Dodaj novu buffer zonu (podrazumijevano 2 reda × 5 kolona = 10 pal. mjesta) za odabranu rampu
  const handleAddRampBufferSpot = useCallback(
    (rampEl, opts = {}) => {
      if (!rampEl) return;
      const doorNumber = String(rampEl.doorNumber || rampEl.code || "");
      const existing = customElements.filter(
        (item) => item.type === "buffer" && String(item.doorNumber || "") === doorNumber
      );
      const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      const usedLetters = new Set(existing.map((b) => b.letter));
      const nextLetter = [...alphabet].find((ch) => !usedLetters.has(ch)) || String(existing.length + 1);
      const code = `${doorNumber}${nextLetter}`;
      const isTop = rampEl.position === "top" || rampEl.y < 700;
      const offsetShift = existing.length * 14;
      const newSpot = {
        id: `buf_${code}_${Date.now()}`,
        type: "buffer",
        zone: rampEl.zone || "P",
        code,
        label: code,
        doorNumber,
        letter: nextLetter,
        rows: 2,
        cols: 5,
        capacity: 10,
        direction: rampEl.direction || "IZLAZ",
        labelPos: isTop ? "bottom" : "top",
        x: Math.round((rampEl.x || 1200) - 18 + offsetShift),
        y: isTop ? Math.round((rampEl.y || 12) + (rampEl.height || 18) + 12) : Math.round((rampEl.y || 1378) - 42),
        width: 55,
        height: 22,
        fill: "#f8fafc",
        stroke: "#475569",
        darkFill: "#1e293b",
        darkStroke: "#64748b",
      };
      const nextList = [...customElements, newSpot];
      commitHistory(nextList);

      if (opts.persist && typeof window !== "undefined") {
        try {
          localStorage.setItem(EDITOR_STORAGE_KEY, JSON.stringify(nextList));
        } catch {}
      }

      if (isEditMode && opts.selectInEditor !== false) {
        setSelectedEditElementId(newSpot.id);
      }

      setSelectedElement((prev) => {
        if (!prev || !prev.type?.includes("Ramp Door") || String(prev.doorNumber) !== doorNumber) return prev;
        const nextSpots = [
          ...(prev.bufferSpots || []),
          {
            elementId: newSpot.id,
            code: newSpot.code,
            letter: newSpot.letter,
            rows: newSpot.rows,
            cols: newSpot.cols,
            capacity: newSpot.capacity,
            zone: newSpot.zone,
            type: newSpot.direction,
          },
        ];
        return {
          ...prev,
          bufferSpots: nextSpots,
          totalCapacity: nextSpots.reduce((s, sp) => s + (Number(sp.capacity) || 0), 0),
        };
      });
    },
    [customElements, commitHistory, isEditMode]
  );

  // Element mouse down: begins direct mouse drag
  const handleElementMouseDown = useCallback((e, el) => {
    if (!isEditMode) return;
    if (e.button !== 0) return;
    e.stopPropagation();
    setSelectedEditElementId(el.id);
    setIsSidebarCollapsed(false);
    setDraggingElementId(el.id);
    const coords = getSvgCoords(e.clientX, e.clientY);
    dragOffsetRef.current = {
      offsetX: coords.x - el.x,
      offsetY: coords.y - el.y,
      startX: el.x,
      startY: el.y,
      startW: el.width,
      startH: el.height,
    };
  }, [isEditMode, getSvgCoords]);

  // Resize handle mouse down: begins direct drag-resizing
  const handleResizeMouseDown = useCallback((e, el) => {
    if (!isEditMode) return;
    if (e.button !== 0) return;
    e.stopPropagation();
    setSelectedEditElementId(el.id);
    setResizingElementId(el.id);
    dragOffsetRef.current = {
      startX: el.x,
      startY: el.y,
      startW: el.width,
      startH: el.height,
    };
  }, [isEditMode]);

  // Click on SVG canvas: drops element if tool is active, or deselects
  const handleSvgClick = useCallback((e) => {
    if (!isEditMode) return;
    if (hasMovedRef.current) return;

    if (activeEditTool && activeEditTool !== "select") {
      const coords = getSvgCoords(e.clientX, e.clientY);
      const x = snap(coords.x);
      const y = snap(coords.y);
      const baseId = `custom_${Date.now()}`;
      let newEl = null;

      if (activeEditTool === "wall_h" || activeEditTool === "wall") {
        newEl = { id: baseId, type: "wall", zone: "ALL", label: "Zid (H)", x, y, width: 180, height: 8, fill: "#334155", stroke: "#64748b" };
      } else if (activeEditTool === "wall_v") {
        newEl = { id: baseId, type: "wall", zone: "ALL", label: "Zid (V)", x, y, width: 8, height: 180, fill: "#334155", stroke: "#64748b" };
      } else if (activeEditTool === "rack_v" || activeEditTool === "rack_v_kontra" || activeEditTool === "rack") {
        const isKontra = activeEditTool === "rack_v_kontra";
        newEl = { id: baseId, type: "rack", zone: x < 1280 ? "P" : (y < 730 ? "V" : "S"), label: isKontra ? "Regal (V-Kontra)" : "Regal (V)", aisle: x < 1280 ? "P1" : (y < 730 ? "V5" : "S1"), aisleNumber: x < 1280 ? 1 : 5, rackNumber: 1, orientation: "vertical", flipped: isKontra, baysCount: 2, numberingScheme: "odd_asc", levelsCount: 5, slotsCount: 3, x: x - 16, y: y - 54, width: 32, height: 108, fill: "#f8fafc", stroke: "#cbd5e1", strokeWidth: 1, rx: 2 };
      } else if (activeEditTool === "rack_h") {
        newEl = { id: baseId, type: "rack", zone: x < 1280 ? "P" : (y < 730 ? "V" : "S"), label: "Regal (H)", aisle: x < 1280 ? "P1" : (y < 730 ? "V1" : "S1"), aisleNumber: 1, rackNumber: 1, orientation: "horizontal", baysCount: 2, numberingScheme: "odd_asc", levelsCount: 5, slotsCount: 3, x: x - 54, y: y - 16, width: 108, height: 32, fill: "#f8fafc", stroke: "#cbd5e1", strokeWidth: 1, rx: 2 };
      } else if (activeEditTool === "buffer") {
        newEl = {
          id: baseId,
          type: "buffer",
          zone: x < 1280 ? "P" : (y < 730 ? "V" : (x < 2010 ? "S" : "Z")),
          code: `XD-${String(Date.now()).slice(-3)}`,
          label: "X-Dock / Buffer",
          rows: 2,
          cols: 5,
          capacity: 10,
          direction: "CROSS-DOCK",
          labelPos: "top",
          x: x - 30,
          y: y - 12,
          width: 60,
          height: 24,
          fill: "#f8fafc",
          stroke: "#64748b",
          darkFill: "#1e293b",
          darkStroke: "#475569",
        };
      } else if (activeEditTool === "bay") {
        newEl = { id: baseId, type: "bay", zone: x < 1280 ? "P" : (y < 730 ? "V" : "S"), label: "Polje", x, y, width: 36, height: 24, fill: "#fff2cc", stroke: "#d6b656" };
      } else if (activeEditTool === "room") {
        newEl = { id: baseId, type: "room", zone: x < 1280 ? "P" : (y < 730 ? "V" : "S"), label: "Nova Prostorija", x, y, width: 140, height: 70, fill: "#fed9cc", stroke: "#ea580c" };
      }

      if (newEl) {
        commitHistory((prev) => [...prev, newEl]);
        setSelectedEditElementId(newEl.id);
        setActiveEditTool("select");
      }
    } else {
      setSelectedEditElementId(null);
    }
  }, [isEditMode, activeEditTool, getSvgCoords, snap, commitHistory]);

  // Global Keyboard Shortcuts (Ctrl+Z, Ctrl+Y, Ctrl+C, Ctrl+V, Delete, Arrow Keys, Escape)
  useEffect(() => {
    if (!isEditMode) return;
    const handleKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT") return;

      // Undo: Ctrl+Z / Cmd+Z
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
        return;
      }

      // Redo: Ctrl+Y / Cmd+Y or Ctrl+Shift+Z
      if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === "y" || (e.shiftKey && e.key.toLowerCase() === "z"))) {
        e.preventDefault();
        handleRedo();
        return;
      }

      // Duplicate: Ctrl+D (Draw.io standard)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d") {
        if (selectedEditElementId) {
          e.preventDefault();
          const targetEl = customElements.find((item) => item.id === selectedEditElementId);
          if (targetEl) {
            const clone = {
              ...targetEl,
              id: `custom_${Date.now()}`,
              label: `${targetEl.label || "Element"} (kopija)`,
              x: snap(targetEl.x + (snapGrid || 20)),
              y: snap(targetEl.y + (snapGrid || 20)),
            };
            commitHistory((prev) => [...prev, clone]);
            setSelectedEditElementId(clone.id);
            return;
          }
        }
      }

      // Copy: Ctrl+C / Cmd+C
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "c") {
        if (selectedEditElementId) {
          const el = customElements.find((item) => item.id === selectedEditElementId);
          if (el) {
            clipboardRef.current = el;
          }
        }
      }

      // Paste: Ctrl+V / Cmd+V
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "v") {
        if (clipboardRef.current) {
          e.preventDefault();
          const clone = {
            ...clipboardRef.current,
            id: `custom_${Date.now()}`,
            label: `${clipboardRef.current.label || "Element"} (kopija)`,
            x: snap(clipboardRef.current.x + (snapGrid || 20)),
            y: snap(clipboardRef.current.y + (snapGrid || 20)),
          };
          commitHistory((prev) => [...prev, clone]);
          setSelectedEditElementId(clone.id);
          clipboardRef.current = clone; // allow chaining Ctrl+V
        }
      }

      // Delete: Delete / Backspace
      if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedEditElementId) {
          e.preventDefault();
          handleDeleteElement(selectedEditElementId);
        }
      }

      // Nudge: Arrow Keys
      if (e.key.startsWith("Arrow")) {
        if (selectedEditElementId) {
          e.preventDefault();
          const step = e.shiftKey ? 1 : (snapGrid || 10);
          const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
          const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
          commitHistory((prev) =>
            prev.map((item) =>
              item.id === selectedEditElementId
                ? {
                    ...item,
                    x: Math.round(item.x + dx),
                    y: Math.round(item.y + dy),
                  }
                : item
            )
          );
        }
      }

      // Deselect: Escape
      if (e.key === "Escape") {
        setSelectedEditElementId(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isEditMode, selectedEditElementId, customElements, snapGrid, snap, handleDeleteElement, handleUndo, handleRedo, commitHistory]);

  // Dynamic Theme Colors (Light vs Dark Mode)
  const colors = useMemo(() => {
    return isDark
      ? {
          // Dark Mode (Current Sleek CAD Blueprint)
          containerBg: "bg-slate-950/95 border-slate-800 text-slate-100",
          toolbarBg: "bg-slate-950 border-slate-800",
          toolbarSubBg: "bg-slate-950 border-slate-800",
          toolbarBtnInactive: "text-slate-400 hover:text-white",
          toolbarBtnActive: "bg-cyan-500 text-slate-950 font-bold shadow-sm",
          searchInput: "bg-slate-950 border-slate-800 text-white placeholder:text-slate-500",
          actionBtn: "bg-slate-900/80 border-slate-800 text-slate-300 hover:bg-slate-800",
          metricCardBg: "bg-slate-900/90 border-slate-800",
          metricLabel: "text-slate-400",
          metricValue: "text-white",
          legendText: "text-slate-500",

          // Canvas Container & Grid
          canvasBg: "#07090e",
          canvasBorder: "border-slate-900",
          gridDot: "rgba(56, 189, 248, 0.4)",
          zebraLine1: "#eab308",
          zebraLine2: "#1e293b",
          wallFill: "#0b0f17",
          wallStroke: "#475569",

          // Zone P Racks
          rackSegmentFill: "#1e293b",
          rackSegmentStroke: "#334155",
          rackSegmentText: "#f1f5f9",

          // Passage Segments (od Nivoa 6)
          passageFill: "rgba(250, 204, 21, 0.28)",
          passageStroke: "#facc15",
          passageText: "#fef08a",

          // 4-Slot Segments (Polovljena polja A-D, npr. H1 seg 29 i 51) - Blaža plava
          fourSlotFill: "rgba(56, 189, 248, 0.16)",
          fourSlotStroke: "rgba(56, 189, 248, 0.45)",
          fourSlotText: "#bae6fd",
          fourSlotBadge: "#7dd3fc",

          // 2-Slot Segments (Polja A, B, npr. neparni 31,32 i parni 33,34) - Blaža plava
          twoSlotFill: "rgba(56, 189, 248, 0.14)",
          twoSlotStroke: "rgba(56, 189, 248, 0.40)",
          twoSlotText: "#bae6fd",
          twoSlotBadge: "#7dd3fc",

          // Crossbar Segments (Prečka Nivo 2 & Nivo 4 - Neparni 53..64, Parni 1..12) - Blago zelena
          crossbarFill: "rgba(34, 197, 94, 0.16)",
          crossbarStroke: "rgba(34, 197, 94, 0.45)",
          crossbarText: "#bbf7d0",
          crossbarBadge: "#86efac",

          // Selection & Search
          selectedFill: "#0284c7",
          selectedStroke: "#38bdf8",
          selectedText: "#ffffff",
          matchFill: "#eab308",
          matchStroke: "#fef08a",
          matchText: "#000000",

          // Aisle Corridor & Spines (Brandbook Zone P: #f4ad48)
          corridorFill: "#05070d",
          corridorStroke: "#1e293b",
          corridorCenterLine: "#334155",
          corridorWatermark: "#f4ad48",
          aisleBadgeFill: "#f4ad48",
          aisleBadgeStroke: "#d97706",
          aisleBadgeText: "#000000",
          aisleArrowFill: "#f4ad48",
          rackSpineFill: "#1e293b",
          rackSpineStroke: "#0f172a",

          // Service rooms & punionica
          serviceRoomFill: "#1e293b",
          serviceRoomStroke: "#475569",
          serviceRoomText: "#94a3b8",

          // Inspector
          inspectorBg: "bg-slate-900/95 border-slate-800 text-white shadow-2xl",
          inspectorHeaderBorder: "border-slate-800",
          inspectorCardBg: "bg-slate-950 border-slate-800/80 text-slate-300",
          inspectorSlotInactive: "bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600",
          inspectorSpecBox: "bg-slate-950 border-slate-800 text-slate-400",
          inspectorCloseBtn: "text-slate-400 hover:text-white hover:bg-slate-800",
        }
      : {
          // Light Mode (Clean CAD / Architectural Blueprint)
          containerBg: "bg-white/95 border-slate-200 text-slate-900 shadow-xl",
          toolbarBg: "bg-slate-100/90 border-slate-200",
          toolbarSubBg: "bg-slate-100 border-slate-200",
          toolbarBtnInactive: "text-slate-600 hover:text-slate-950",
          toolbarBtnActive: "bg-cyan-500 text-white font-bold shadow-sm",
          searchInput: "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400",
          actionBtn: "bg-white border-slate-200 text-slate-700 hover:bg-slate-100 shadow-sm",
          metricCardBg: "bg-slate-50/90 border-slate-200 shadow-sm",
          metricLabel: "text-slate-500",
          metricValue: "text-slate-900",
          legendText: "text-slate-600",

          // Canvas Container & Grid
          canvasBg: "#f8fafc",
          canvasBorder: "border-slate-200",
          gridDot: "rgba(100, 116, 139, 0.25)",
          zebraLine1: "#f59e0b",
          zebraLine2: "#e2e8f0",
          wallFill: "#ffffff",
          wallStroke: "#64748b",

          // Zone P Racks
          rackSegmentFill: "#f1f5f9",
          rackSegmentStroke: "#cbd5e1",
          rackSegmentText: "#0f172a",

          // Passage Segments (od Nivoa 6)
          passageFill: "#fef9c3",
          passageStroke: "#eab308",
          passageText: "#854d0e",

          // 4-Slot Segments (Polovljena polja A-D, npr. H1 seg 29 i 51) - Blaža plava
          fourSlotFill: "#e0f2fe",
          fourSlotStroke: "#7dd3fc",
          fourSlotText: "#0369a1",
          fourSlotBadge: "#0284c7",

          // 2-Slot Segments (Polja A, B, npr. neparni 31,32 i parni 33,34) - Blaža plava
          twoSlotFill: "#e0f2fe",
          twoSlotStroke: "#7dd3fc",
          twoSlotText: "#0369a1",
          twoSlotBadge: "#0284c7",

          // Crossbar Segments (Prečka Nivo 2 & Nivo 4 - Neparni 53..64, Parni 1..12) - Blago zelena
          crossbarFill: "#dcfce7",
          crossbarStroke: "#86efac",
          crossbarText: "#15803d",
          crossbarBadge: "#16a34a",

          // Selection & Search
          selectedFill: "#0284c7",
          selectedStroke: "#0369a1",
          selectedText: "#ffffff",
          matchFill: "#facc15",
          matchStroke: "#ca8a04",
          matchText: "#000000",

          // Aisle Corridor & Spines (Brandbook Zone P: #f4ad48)
          corridorFill: "#f8fafc",
          corridorStroke: "#e2e8f0",
          corridorCenterLine: "#cbd5e1",
          corridorWatermark: "#f4ad48",
          aisleBadgeFill: "#f4ad48",
          aisleBadgeStroke: "#d97706",
          aisleBadgeText: "#000000",
          aisleArrowFill: "#f4ad48",
          rackSpineFill: "#e2e8f0",
          rackSpineStroke: "#cbd5e1",

          // Service rooms & punionica
          serviceRoomFill: "#f1f5f9",
          serviceRoomStroke: "#cbd5e1",
          serviceRoomText: "#475569",

          // Inspector
          inspectorBg: "bg-white/95 border-slate-200 text-slate-900 shadow-2xl",
          inspectorHeaderBorder: "border-slate-200",
          inspectorCardBg: "bg-slate-50 border-slate-200 text-slate-800",
          inspectorSlotInactive: "bg-slate-100 border-slate-200 text-slate-700 hover:border-slate-300",
          inspectorSpecBox: "bg-slate-50 border-slate-200 text-slate-600",
          inspectorCloseBtn: "text-slate-500 hover:text-slate-900 hover:bg-slate-100",
        };
  }, [isDark]);

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleFitToWidth = () => {
    setZoom(1.15);
    setPan({ x: 40, y: 0 });
  };

  const handleZoomIn = () => setZoom((z) => Math.min(z * 1.25, 4));
  const handleZoomOut = () => setZoom((z) => Math.max(z / 1.25, 0.4));

  const handleWheel = (e) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.15 : 0.85;
    setZoom((z) => Math.min(Math.max(z * zoomFactor, 0.4), 4));
  };

  const hasMovedRef = useRef(false);
  const touchStateRef = useRef({
    mode: "none",
    startX: 0,
    startY: 0,
    startPanX: 0,
    startPanY: 0,
    startDist: 0,
    startZoom: 1,
  });

  const handleMouseDown = (e) => {
    if (e.button !== 0 && e.button !== 1) return;
    if (draggingElementId || resizingElementId) return;
    hasMovedRef.current = false;
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e) => {
    // 1. Draw.io style Resizing of selected element via corner handle
    if (resizingElementId) {
      const coords = getSvgCoords(e.clientX, e.clientY);
      const newW = Math.max(10, snap(coords.x - dragOffsetRef.current.startX));
      const newH = Math.max(10, snap(coords.y - dragOffsetRef.current.startY));
      setCustomElements((prev) =>
        prev.map((item) =>
          item.id === resizingElementId
            ? { ...item, width: newW, height: newH }
            : item
        )
      );
      return;
    }

    // 2. Draw.io style Dragging of shape directly with mouse cursor
    if (draggingElementId) {
      const coords = getSvgCoords(e.clientX, e.clientY);
      const rawX = coords.x - dragOffsetRef.current.offsetX;
      const rawY = coords.y - dragOffsetRef.current.offsetY;
      const newX = snap(rawX);
      const newY = snap(rawY);
      setCustomElements((prev) =>
        prev.map((item) =>
          item.id === draggingElementId
            ? { ...item, x: newX, y: newY }
            : item
        )
      );
      return;
    }

    // 3. Canvas Panning
    if (!isDragging) return;
    const dx = e.clientX - pan.x - dragStart.x;
    const dy = e.clientY - pan.y - dragStart.y;
    if (Math.hypot(dx, dy) > 5) {
      hasMovedRef.current = true;
    }
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    if (draggingElementId || resizingElementId) {
      setCustomElements((latest) => {
        const curIdx = historyIndexRef.current;
        const newHist = historyRef.current.slice(0, curIdx + 1);
        newHist.push(latest);
        if (newHist.length > 50) newHist.shift();
        historyRef.current = newHist;
        historyIndexRef.current = newHist.length - 1;
        setCanUndo(historyIndexRef.current > 0);
        setCanRedo(false);
        return latest;
      });
    }
    setDraggingElementId(null);
    setResizingElementId(null);
    setIsDragging(false);
  };

  // Touch Gestures for Mobile (Pan & Pinch-to-Zoom)
  const handleTouchStart = (e) => {
    hasMovedRef.current = false;
    if (e.touches.length === 1) {
      const touch = e.touches[0];
      touchStateRef.current = {
        mode: "pan",
        startX: touch.clientX,
        startY: touch.clientY,
        startPanX: pan.x,
        startPanY: pan.y,
        startDist: 0,
        startZoom: zoom,
      };
      setIsDragging(true);
    } else if (e.touches.length === 2) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      touchStateRef.current = {
        mode: "pinch",
        startX: (t1.clientX + t2.clientX) / 2,
        startY: (t1.clientY + t2.clientY) / 2,
        startPanX: pan.x,
        startPanY: pan.y,
        startDist: dist,
        startZoom: zoom,
      };
      setIsDragging(true);
    }
  };

  const handleTouchMove = (e) => {
    if (touchStateRef.current.mode === "pan" && e.touches.length === 1) {
      const touch = e.touches[0];
      const dx = touch.clientX - touchStateRef.current.startX;
      const dy = touch.clientY - touchStateRef.current.startY;
      if (Math.hypot(dx, dy) > 5) {
        hasMovedRef.current = true;
      }
      setPan({
        x: touchStateRef.current.startPanX + dx,
        y: touchStateRef.current.startPanY + dy,
      });
    } else if (touchStateRef.current.mode === "pinch" && e.touches.length === 2) {
      hasMovedRef.current = true;
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      if (touchStateRef.current.startDist > 0) {
        const scale = dist / touchStateRef.current.startDist;
        const newZoom = Math.min(Math.max(touchStateRef.current.startZoom * scale, 0.35), 4);
        setZoom(newZoom);
      }
    }
  };

  const handleTouchEnd = (e) => {
    if (e.touches.length === 0) {
      touchStateRef.current.mode = "none";
      setIsDragging(false);
    } else if (e.touches.length === 1) {
      const touch = e.touches[0];
      touchStateRef.current = {
        mode: "pan",
        startX: touch.clientX,
        startY: touch.clientY,
        startPanX: pan.x,
        startPanY: pan.y,
        startDist: 0,
        startZoom: zoom,
      };
    }
  };

  // Search Matcher
  const isMatch = useCallback(
    (text) => {
      if (!searchQuery) return false;
      const q = searchQuery.toLowerCase().trim();
      return text && String(text).toLowerCase().includes(q);
    },
    [searchQuery]
  );

  // Mapa podataka o rampama za brzi lookup buffer spotova u inspektoru
  const rampDataMap = useMemo(() => {
    const map = {};
    const doors = warehouse?.rampDoors || warehouse?.ramps || LDC_TZ_RAMP_DOORS || [];
    doors.forEach((d) => {
      map[String(d.doorNumber)] = d;
    });
    return map;
  }, [warehouse]);

  // Mapa živih buffer pozicija po rampi iz dinamičkog sloja (customElements)
  const liveBuffersByDoor = useMemo(() => {
    const map = {};
    customElements.forEach((item) => {
      if (item && item.type === "buffer" && item.doorNumber) {
        const key = String(item.doorNumber);
        if (!map[key]) map[key] = [];
        map[key].push(item);
      }
    });
    return map;
  }, [customElements]);

  // Zone Metadata Map
  const zoneMeta = useMemo(() => {
    const map = {};
    warehouse?.zones?.forEach((z) => {
      map[z.id] = z;
    });
    return map;
  }, [warehouse]);

  // Helper to identify passage / tunnel segments in Zone P (which start from level 6)
  // Function to build Bay detailed inspection object
  const selectRackBay = (aisleNumber, bayNum, slotLetter = "A", zone = "P", customOptions = null) => {
    const isPassage = isPassageSegment(aisleNumber, bayNum) && zone === "P";
    const isCrossbar = isCrossbarSegment(aisleNumber, bayNum) && zone === "P";
    const isHalfSlot = isFourSlotSegment(aisleNumber, bayNum) && zone === "P";
    const isTwoSlot = isTwoSlotSegment(aisleNumber, bayNum) && zone === "P";
    const zMeta = zoneMeta[zone] || { name: "Zona P (Prehrana)" };

    const aisleCode = String(aisleNumber).padStart(2, "0");
    const bayCode = String(bayNum).padStart(3, "0");

    // Dynamic levels & slots support for custom configured racks
    if (customOptions && customOptions.levelsCount) {
      const numLevels = customOptions.levelsCount;
      const numSlots = customOptions.slotsCount || 3;
      const isThreeRow = numSlots === 9 || numSlots === 12 || numSlots === 14;
      const isSingleSlot = numSlots === 1;
      const activeLevel = customOptions.level || 1;

      let slotLetters;
      if (numSlots === 9) {
        slotLetters = ["A", "B", "C", "D", "E", "F"];
      } else if (numSlots === 12 || numSlots === 14) {
        slotLetters = ["A", "B", "C", "D", "E", "F", "G", "H"];
      } else if (isSingleSlot) {
        slotLetters = [""];
      } else {
        slotLetters = ["A", "B", "C", "D", "E", "F", "G", "H"].slice(0, numSlots);
      }

      let activeSlot = isSingleSlot ? "" : (slotLetter || "A");
      if (!isSingleSlot && !slotLetters.includes(activeSlot)) activeSlot = slotLetters[0] || "A";
      setSelectedSlotLetter(activeSlot);

      const dynamicLevels = [];
      for (let lvl = numLevels; lvl >= 1; lvl--) {
        const isPick = isThreeRow ? (lvl === 1 || lvl === 2) : (lvl === 1);
        let pickLabel = `Nivo ${lvl} (Buffer Skladišni)`;
        if (isThreeRow) {
          if (lvl === 1) pickLabel = "Nivo 1 (Donja Komisiona Horizontala - Picking)";
          else if (lvl === 2) pickLabel = "Nivo 2 (Gornja Komisiona Horizontala - Picking)";
        } else if (lvl === 1) {
          pickLabel = "Nivo 1 (Komisiona Lokacija - Picking)";
        }

        const slotPart = activeSlot ? `-${activeSlot}` : "";
        dynamicLevels.push({
          level: String(lvl),
          label: pickLabel,
          type: isPick ? "Komisiona (Picking)" : "Skladišni (Buffer)",
          capacity: "1 paleta",
          wmsCode: `08${zone}-${aisleCode}-${bayCode}${slotPart}-0${lvl}`,
          status: isPick ? "PICKING" : "BUFFER",
          weightLimit: isPick ? "1200 kg" : "1000 kg",
        });
      }

      const slotPart = activeSlot ? `-${activeSlot}` : "";
      const bayData = {
        aisle: customOptions.aisleCode || `${zone}${aisleNumber}`,
        aisleNumber,
        bay: bayNum,
        isPassage,
        isCrossbar,
        isHalfSlot: numSlots === 4,
        isTwoSlot: numSlots === 2,
        isSingleSlot,
        isThreeRow,
        zone,
        zoneName: zMeta?.opis || zMeta?.name || `Zona ${zone}`,
        slots: slotLetters,
        selectedSlot: activeSlot,
        selectedLevel: activeLevel,
        locationCode: `08${zone}-${aisleCode}-${bayCode}${slotPart}-0${activeLevel}`,
        levels: dynamicLevels,
        customOptions,
        description: `Regal ${customOptions.aisleCode || aisleNumber}, Polje ${bayNum} (${numLevels} nivoa, ${numSlots} ${numSlots === 1 ? "paletno mjesto" : "pozicija"})`,
      };
      setSelectedElement(null);
      setSelectedBay(bayData);
      setIsInspectorOpen(true);
      return;
    }
    const availableSlots = isCrossbar
      ? ["A", "B", "C", "D", "E", "F"]
      : isHalfSlot
      ? ["A", "B", "C", "D"]
      : isTwoSlot
      ? ["A", "B"]
      : ["A", "B", "C"];

    let slotCode = slotLetter || selectedSlotLetter || "A";
    if (!availableSlots.includes(slotCode)) {
      slotCode = "A";
    }

    setSelectedSlotLetter(slotCode);

    const isZoneV = zone === "V";
    const bayData = {
      aisle: isZoneV ? `V${aisleNumber}` : `P${aisleNumber}`,
      aisleNumber,
      bay: bayNum,
      isPassage,
      isCrossbar,
      isHalfSlot,
      isTwoSlot,
      zone,
      zoneName: isZoneV ? "Voće i Povrće (Komora VIP)" : (zMeta?.opis || zMeta?.name || "Prehrana & Suhi Program"),
      slots: availableSlots,
      selectedSlot: slotCode,
      locationCode: isZoneV
        ? `08V-${aisleCode}-${bayCode}-${slotCode}-01`
        : isPassage
        ? `08${zone}-${aisleCode}-${bayCode}-${slotCode}-06`
        : `08${zone}-${aisleCode}-${bayCode}-${slotCode}-04`,
      levels: [
        {
          level: "9",
          label: "Nivo 9 (Buffer Max)",
          type: "Skladišni (Buffer)",
          capacity: "1 paleta",
          wmsCode: `08${zone}-${aisleCode}-${bayCode}-${slotCode}-09`,
          status: "BUFFER",
          weightLimit: "1000 kg",
        },
        {
          level: "8",
          label: "Nivo 8 (Buffer Visokoregalni)",
          type: "Skladišni (Buffer)",
          capacity: "1 paleta",
          wmsCode: `08${zone}-${aisleCode}-${bayCode}-${slotCode}-08`,
          status: "BUFFER",
          weightLimit: "1000 kg",
        },
        {
          level: "7",
          label: "Nivo 7 (Buffer Visokoregalni)",
          type: "Skladišni (Buffer)",
          capacity: "1 paleta",
          wmsCode: `08${zone}-${aisleCode}-${bayCode}-${slotCode}-07`,
          status: "BUFFER",
          weightLimit: "1000 kg",
        },
        {
          level: "6",
          label: isPassage ? "Nivo 6 (Buffer - Početak Regala)" : "Nivo 6 (Buffer Skladišni)",
          type: "Skladišni (Buffer)",
          capacity: "1 paleta",
          wmsCode: `08${zone}-${aisleCode}-${bayCode}-${slotCode}-06`,
          status: "BUFFER",
          weightLimit: "1000 kg",
        },
        {
          level: "5",
          label: isPassage
            ? "Nivo 5 (SLOBODAN PROLAZ - Čistina)"
            : isCrossbar
            ? "Nivo 5 (Buffer Iznad Prečke)"
            : "Nivo 5 (Buffer Skladišni)",
          type: isPassage ? "Prolaz za viljuškare (Čistina)" : "Skladišni (Buffer)",
          capacity: isPassage ? "0 paleta (Prolaz)" : "1 paleta",
          wmsCode: isPassage ? "PROLAZ" : `08${zone}-${aisleCode}-${bayCode}-${slotCode}-05`,
          status: isPassage ? "PASSAGE" : "BUFFER",
          weightLimit: isPassage ? "—" : "1000 kg",
        },
        {
          level: "4",
          label: isPassage
            ? "Nivo 4 (SLOBODAN PROLAZ)"
            : isCrossbar
            ? `Nivo 4 (Komisiona Polica - Polje ${slotCode})`
            : `Nivo 4 (Komisiona Lokacija - Početak Regala)`,
          type: isPassage
            ? "Prolaz za viljuškare (Prazno)"
            : isCrossbar
            ? "Komisiona polica (Moduli A-F)"
            : isHalfSlot
            ? "Komisiona (Polovljena polja A-D)"
            : isTwoSlot
            ? "Komisiona (Dva polja A-B)"
            : "Komisiona (1# Puno paletno)",
          capacity: isPassage
            ? "0 paleta (Prolaz)"
            : isCrossbar
            ? "Moduli A-F (Sitni asortiman)"
            : isHalfSlot
            ? "Moduli A-D"
            : isTwoSlot
            ? "2 palete (A-B)"
            : "1 paleta (1#)",
          wmsCode: isPassage
            ? "PROLAZ"
            : `08${zone}-${aisleCode}-${bayCode}-${slotCode}-04`,
          status: isPassage ? "PASSAGE" : "PICKING",
          weightLimit: isPassage ? "—" : isCrossbar ? "500 kg" : "1000 kg",
        },
        {
          level: "2",
          label: isPassage
            ? "Nivo 2 (SLOBODAN PODNI PROLAZ)"
            : isCrossbar
            ? ["A", "B", "C"].includes(slotCode)
              ? `Nivo 2 (Dodana Prečka - Pola Palete ${slotCode})`
              : `Nivo 2 (Prečka - Samo polja A, B, C)`
            : "Nivo 2 (Nema police - Regal počinje od Nivoa 4)",
          type: isPassage
            ? "Pješački koridor / Viljuškari (Prazno)"
            : isCrossbar
            ? ["A", "B", "C"].includes(slotCode)
              ? "Komisiona prečka (Pola palete)"
              : `Nema pod-polja ${slotCode} na Nivou 2`
            : "Nema police / Regal počinje od Nivoa 4",
          capacity: isPassage
            ? "0 paleta (Prolaz)"
            : isCrossbar
            ? ["A", "B", "C"].includes(slotCode)
              ? "Pola palete (0.5 pal)"
              : "0 paleta (D-F je Nivo 4)"
            : "0 paleta (Nema prečke)",
          wmsCode: isPassage
            ? "PROLAZ"
            : isCrossbar && ["A", "B", "C"].includes(slotCode)
            ? `08${zone}-${aisleCode}-${bayCode}-${slotCode}-02`
            : "—",
          status: isPassage
            ? "PASSAGE"
            : isCrossbar && ["A", "B", "C"].includes(slotCode)
            ? "PICKING"
            : "NONE",
          weightLimit: isPassage ? "—" : isCrossbar ? "500 kg" : "—",
        },
      ],
      description: isZoneV
        ? `Regalni segment ${bayNum} u hodniku V${aisleNumber} (Komora VIP - Voće i povrće). Nivo A je prizemna komisiona lokacija (1# puno paletno), a Nivo B je visokoregalni skladišni buffer.`
        : isPassage
        ? `Segment ${bayNum} u hodniku P${aisleNumber} je prolaz/tunel za mehanizaciju i viljuškare. Regal počinje od Nivoa 6 (Nivoi 1-5 su slobodan prolaz bez polica).`
        : isCrossbar
        ? `Segment ${bayNum} u hodniku P${aisleNumber} ima dodanu prečku za Nivo 2. Jedini ima dva komisiona nivoa: Nivo 2 (pola palete, polja A-C) i Nivo 4 (polica sa 6 polja A-F). Nivoi 5-9 su buffer skladišni.`
        : isHalfSlot
        ? `Segment ${bayNum} u hodniku P${aisleNumber} ima polovljene komisione lokacije (Polja A, B, C, D na Nivou 4). Regal počinje od Nivoa 4, a Nivoi 5-9 su buffer skladišni.`
        : isTwoSlot
        ? `Segment ${bayNum} u hodniku P${aisleNumber} ima 2 komisiona polja (A i B na Nivou 4). Regal počinje od Nivoa 4, a Nivoi 5-9 su buffer skladišni.`
        : `Standardni visokoregalni segment ${bayNum} u hodniku P${aisleNumber}. Regal počinje od Nivoa 4 (komisiona lokacija 1# puno paletno, polja ${availableSlots.join(", ")}). Nivoi 5 do 9 su visokoregalni skladišni buffer. Nivo 2 nema montiranu prečku.`,
    };

    setSelectedBay(bayData);
    setSelectedElement({
      type: isZoneV ? "Regalni Segment (Voće i Povrće)" : isPassage ? "Prolaz (Tunel)" : "Regalni Segment (Bay)",
      code: bayData.locationCode,
      aisle: bayData.aisle,
      bay: bayNum,
      slot: slotCode,
      zone,
      zoneName: bayData.zoneName,
      description: bayData.description,
    });
    if (!isPassage) {
      setIsInspectorOpen(true);
    }
  };

  const handleInspectElement = useCallback((payload) => {
    setSelectedBay(null);
    setSelectedElement(payload);
    setIsInspectorOpen(true);
  }, [setIsInspectorOpen]);

  return (
    <div className={`relative h-full w-full ${colors.containerBg} overflow-hidden flex flex-col min-h-0 p-0 m-0 select-none`}>
      {/* Unified Canvas Toolbar & Metrics Header */}
      <div className={`flex flex-col gap-1.5 pb-1.5 sm:pb-2 border-b ${isDark ? "border-slate-800/80" : "border-slate-200"} z-20 flex-shrink-0`}>
        {/* Row 1: Warehouse Switcher, Sub-tabs, Levels, Search, Display Mode, Desktop Zoom Controls, Inspector, Excel */}
        <div className="flex items-center justify-between gap-1.5 flex-wrap sm:flex-nowrap">
          {/* Left Group: Warehouse Switcher, Sub-tabs & Levels */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar flex-nowrap max-w-full pb-0.5">
            {/* Warehouse Switcher */}
            <div className={`${colors.toolbarSubBg} p-0.5 rounded-lg border flex items-center shadow-inner shrink-0`}>
              <button
                onClick={() => onWarehouseChange("tuzla")}
                className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md text-[10px] sm:text-[11px] font-bold transition-all ${
                  selectedWarehouseId === "tuzla"
                    ? "bg-cyan-500 text-slate-950 shadow-sm"
                    : colors.toolbarBtnInactive
                }`}
              >
                Tuzla (35.7k)
              </button>
              <button
                onClick={() => onWarehouseChange("sarajevo")}
                className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md text-[10px] sm:text-[11px] font-bold transition-all ${
                  selectedWarehouseId === "sarajevo"
                    ? "bg-blue-600 text-white shadow-sm"
                    : colors.toolbarBtnInactive
                }`}
              >
                Sarajevo (28.4k)
              </button>
            </div>

            {/* Sub-Tabs (Horizontally scrollable on mobile) */}
            <div className={`flex items-center gap-0.5 ${colors.toolbarSubBg} p-0.5 rounded-lg border text-[10.5px] sm:text-[11px] shrink-0`}>
              <button
                onClick={() => onTabChange("blueprint")}
                className={`flex items-center gap-1 px-2 py-0.5 sm:py-1 rounded-md font-semibold transition-all shrink-0 ${
                  activeTab === "blueprint"
                    ? "bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30"
                    : colors.toolbarBtnInactive
                }`}
              >
                <Layers className="w-3 h-3 text-cyan-400" />
                <span>Tlocrt 2D</span>
              </button>
              <button
                onClick={() => onTabChange("heatmap3d")}
                className={`flex items-center gap-1 px-2 py-0.5 sm:py-1 rounded-md font-semibold transition-all shrink-0 cursor-pointer ${
                  activeTab === "heatmap3d"
                    ? "bg-orange-500/20 text-orange-300 font-bold border border-orange-500/30"
                    : colors.toolbarBtnInactive
                }`}
              >
                <Flame className="w-3 h-3 text-orange-400" />
                <span>3D Heatmap</span>
              </button>
              <button
                onClick={() => onTabChange("zones")}
                className={`flex items-center gap-1 px-2 py-0.5 sm:py-1 rounded-md font-semibold transition-all shrink-0 ${
                  activeTab === "zones"
                    ? "bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30"
                    : colors.toolbarBtnInactive
                }`}
              >
                <Database className="w-3 h-3 text-indigo-400" />
                <span>Zone</span>
              </button>
              <button
                onClick={() => onTabChange("ramps")}
                className={`flex items-center gap-1 px-2 py-0.5 sm:py-1 rounded-md font-semibold transition-all shrink-0 ${
                  activeTab === "ramps"
                    ? "bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30"
                    : colors.toolbarBtnInactive
                }`}
              >
                <Truck className="w-3 h-3 text-emerald-400" />
                <span>Dokovi</span>
              </button>
              <button
                onClick={() => onTabChange("modules")}
                className={`flex items-center gap-1 px-2 py-0.5 sm:py-1 rounded-md font-semibold transition-all shrink-0 ${
                  activeTab === "modules"
                    ? "bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30"
                    : colors.toolbarBtnInactive
                }`}
              >
                <Cpu className="w-3 h-3 text-amber-400" />
                <span>Moduli</span>
              </button>
              <button
                onClick={() => onTabChange("comparison")}
                className={`flex items-center gap-1 px-2 py-0.5 sm:py-1 rounded-md font-semibold transition-all shrink-0 ${
                  activeTab === "comparison"
                    ? "bg-pink-500/20 text-pink-300 font-bold border border-pink-500/30"
                    : colors.toolbarBtnInactive
                }`}
              >
                <GitCompare className="w-3 h-3 text-pink-400" />
                <span>SA vs TZ</span>
              </button>
            </div>

            {/* Level Switcher */}
            <div className={`flex items-center gap-0.5 ${colors.toolbarSubBg} p-0.5 rounded-lg border text-[10px] sm:text-[10.5px] shrink-0`}>
              {(warehouse?.levels || []).map((lvl) => (
                <button
                  key={lvl.id}
                  onClick={() => onLevelChange(lvl.id)}
                  className={`px-1.5 py-0.5 sm:px-2 rounded font-mono font-bold transition-all ${
                    activeLevel === lvl.id
                      ? "bg-cyan-500 text-slate-950 shadow-sm"
                      : colors.toolbarBtnInactive
                  }`}
                >
                  {lvl.name.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Right Group: Search, Display Mode, Desktop Zoom Controls, Inspector, Excel */}
          <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar flex-nowrap max-w-full">
            {/* Quick Search */}
            <div className="relative w-28 sm:w-36 md:w-44 shrink-0">
              <Search className="w-3 h-3 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="P1..P16, 202..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className={`pl-6 h-7 text-[10.5px] sm:text-[11px] ${colors.searchInput} py-0`}
              />
            </div>

            {/* Display Mode */}
            <div className={`${colors.toolbarSubBg} p-0.5 rounded-lg border flex items-center text-[10px] sm:text-[10.5px] shrink-0`}>
              <button
                onClick={() => setDisplayMode("all")}
                className={`px-1.5 py-0.5 sm:px-2 rounded-md transition-all ${
                  displayMode === "all" ? "bg-cyan-500 text-slate-950 font-bold" : colors.toolbarBtnInactive
                }`}
              >
                Sve
              </button>
              <button
                onClick={() => setDisplayMode("ramps_only")}
                className={`px-1.5 py-0.5 sm:px-2 rounded-md transition-all ${
                  displayMode === "ramps_only" ? "bg-rose-500 text-white font-bold" : colors.toolbarBtnInactive
                }`}
              >
                Rampe
              </button>
              <button
                onClick={() => setDisplayMode("racks_only")}
                className={`px-1.5 py-0.5 sm:px-2 rounded-md transition-all ${
                  displayMode === "racks_only" ? "bg-indigo-500 text-white font-bold" : colors.toolbarBtnInactive
                }`}
              >
                Regali
              </button>
            </div>

            {/* Desktop Zoom Controls (Hidden on small mobile, accessible via floating thumb pad) */}
            <div className="hidden md:flex items-center gap-1">
              <div className={`h-4 w-px ${isDark ? "bg-slate-800" : "bg-slate-300"} mx-0.5`} />
              <Button
                size="icon"
                variant="outline"
                onClick={handleFitToWidth}
                className={`h-7 w-7 ${colors.actionBtn}`}
                title="Prilagodi širini"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </Button>
              <Button
                size="icon"
                variant="outline"
                onClick={handleZoomIn}
                className={`h-7 w-7 ${colors.actionBtn}`}
                title="Povećaj"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </Button>
              <Button
                size="icon"
                variant="outline"
                onClick={handleZoomOut}
                className={`h-7 w-7 ${colors.actionBtn}`}
                title="Smanji"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </Button>
              <Button
                size="icon"
                variant="outline"
                onClick={handleResetView}
                className={`h-7 w-7 ${colors.actionBtn}`}
                title="Resetuj Pogled"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </Button>
            </div>

            {/* CAD Reference Overlay Toggle */}
            <Button
              size="sm"
              variant={cadOpacity > 0 ? "default" : "outline"}
              onClick={() => setCadOpacity((prev) => (prev > 0 ? 0 : 0.35))}
              className={`h-7 px-2 text-[10.5px] sm:text-[11px] font-semibold transition-all shrink-0 ${
                cadOpacity > 0
                  ? "bg-indigo-500 text-white font-bold hover:bg-indigo-400"
                  : colors.actionBtn
              }`}
              title="Prikaži ili sakrij referentnu CAD sliku u pozadini"
            >
              <Layers className="w-3.5 h-3.5 sm:mr-1" />
              <span className="hidden sm:inline">CAD</span>
            </Button>

            {/* Edit Mode Toggle Button */}
            <Button
              size="sm"
              variant={isEditMode ? "default" : "outline"}
              onClick={() =>
                setIsEditMode((prev) => {
                  const next = !prev;
                  if (next) setIsSidebarCollapsed(false);
                  return next;
                })
              }
              className={`h-7 px-2 text-[10.5px] sm:text-[11px] font-semibold transition-all shrink-0 ${
                isEditMode
                  ? "bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 ring-2 ring-amber-500/30"
                  : colors.actionBtn
              }`}
              title="Uključi vizuelno uređivanje skladišta"
            >
              <Edit3 className="w-3.5 h-3.5 mr-1 text-amber-400" />
              <span>{isEditMode ? "Uređivanje UKLJ." : "Uređivanje"}</span>
              {customElements.length > 0 && (
                <span className="ml-1 px-1 rounded bg-slate-950/40 text-[9px] font-mono">
                  {customElements.length}
                </span>
              )}
            </Button>

            {/* Inspector Toggle Button */}
            <Button
              size="sm"
              variant={isInspectorOpen ? "default" : "outline"}
              onClick={() => setIsInspectorOpen((prev) => !prev)}
              className={`h-7 px-2 text-[10.5px] sm:text-[11px] font-medium transition-all shrink-0 ${
                isInspectorOpen
                  ? "bg-cyan-500 text-slate-950 font-bold hover:bg-cyan-400"
                  : colors.actionBtn
              }`}
              title="Inspektor"
            >
              <PanelRight className="w-3.5 h-3.5 mr-1" />
              <span className="hidden sm:inline">Inspektor</span>
              {selectedBay && (
                <span className={`ml-1 px-1 py-0.2 rounded ${isDark ? "bg-slate-950 text-cyan-300" : "bg-cyan-100 text-cyan-800 font-bold"} font-mono text-[9px]`}>
                  {selectedBay.aisle}-{selectedBay.bay}{selectedSlotLetter || "A"}
                </span>
              )}
            </Button>

            {/* Excel Export */}
            <Button
              size="sm"
              onClick={onExport}
              className="text-[10.5px] sm:text-[11px] h-7 px-2 sm:px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium shrink-0"
              title="Eksportuj u Excel"
            >
              <Download className="w-3 h-3 sm:mr-1" />
              <span className="hidden sm:inline">Excel</span>
            </Button>

            {/* Fullscreen Workspace Toggle Button */}
            <Tooltip content={isFullscreen ? "Izađi iz Fullscreena (ESC)" : "Puni Ekran (Fullscreen)"}>
              <Button
                size="icon"
                variant="outline"
                onClick={onToggleFullscreen}
                aria-label="Fullscreen Toggle"
                className={`h-7 w-7 ${colors.actionBtn} shrink-0 ${
                  isFullscreen ? "border-cyan-500 text-cyan-400 ring-1 ring-cyan-500/30" : ""
                }`}
                title={isFullscreen ? "Izađi iz punog ekrana (ESC)" : "Puni ekran"}
              >
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </Button>
            </Tooltip>
          </div>
        </div>

        {/* Row 2: Slim Stat Metrics Strip (Horizontal scroll on mobile) */}
        <div className={`flex items-center justify-between gap-1.5 pt-1 border-t ${isDark ? "border-slate-800/60" : "border-slate-200"} overflow-x-auto no-scrollbar flex-nowrap text-xs font-mono`}>
          <div className="flex items-center gap-1.5 flex-nowrap shrink-0">
            {/* Ukupan Kapacitet */}
            <div className={`flex items-center gap-1 px-2 py-0.5 rounded-lg ${colors.metricCardBg} border shrink-0`}>
              <Warehouse className="w-3 h-3 text-cyan-400" />
              <span className={`text-[9.5px] sm:text-[10px] ${colors.metricLabel} uppercase`}>Ukupno:</span>
              <span className={`font-bold text-[10.5px] sm:text-xs ${colors.metricValue}`}>
                {new Intl.NumberFormat("bs-BA").format(warehouse?.totalCapacity || 0)} pal.
              </span>
            </div>

            {/* Skladišna (SK) */}
            <div className={`flex items-center gap-1 px-2 py-0.5 rounded-lg ${colors.metricCardBg} border shrink-0`}>
              <Database className="w-3 h-3 text-purple-400" />
              <span className={`text-[9.5px] sm:text-[10px] ${colors.metricLabel} uppercase`}>SK:</span>
              <span className="font-bold text-[10.5px] sm:text-xs text-purple-400">
                {new Intl.NumberFormat("bs-BA").format(warehouse?.storageCapacity || 0)}
              </span>
              <span className="text-[9px] text-purple-400 bg-purple-500/10 px-1 py-0.2 rounded">
                {(((warehouse?.storageCapacity || 0) / (warehouse?.totalCapacity || 1)) * 100).toFixed(0)}%
              </span>
            </div>

            {/* Komisiona (KOM) */}
            <div className={`flex items-center gap-1 px-2 py-0.5 rounded-lg ${colors.metricCardBg} border shrink-0`}>
              <Box className="w-3 h-3 text-amber-400" />
              <span className={`text-[9.5px] sm:text-[10px] ${colors.metricLabel} uppercase`}>KOM:</span>
              <span className="font-bold text-[10.5px] sm:text-xs text-amber-400">
                {new Intl.NumberFormat("bs-BA").format(warehouse?.pickingCapacity || 0)}
              </span>
            </div>

            {/* Pod & Rampe */}
            <div className={`flex items-center gap-1 px-2 py-0.5 rounded-lg ${colors.metricCardBg} border shrink-0`}>
              <Truck className="w-3 h-3 text-emerald-400" />
              <span className={`text-[9.5px] sm:text-[10px] ${colors.metricLabel} uppercase`}>Rampe:</span>
              <span className="font-bold text-[10.5px] sm:text-xs text-emerald-400">
                {new Intl.NumberFormat("bs-BA").format(warehouse?.floorCapacity || 0)} pal.
              </span>
              <span className="text-[9px] text-emerald-400 bg-emerald-500/10 px-1 py-0.2 rounded">
                {(warehouse?.rampDoors || warehouse?.ramps || []).length} dok.
              </span>
            </div>
          </div>

          <div className={`text-[10px] ${colors.legendText} font-sans hidden xl:inline shrink-0`}>
            Hodnici <span className="text-cyan-400 font-mono font-bold">1..16</span> (▲▼) &bull; Segmenti <span className="text-cyan-400 font-mono font-bold">1..64</span> &bull; Prolazi <span className="text-amber-400 font-mono font-bold">(N6+)</span>
          </div>
        </div>
      </div>

      {/* Split Workspace: Canvas (70% ili 100%) + Collapsable Inspector & Editor (30% ili 0%) */}
      <div className="flex-1 min-h-0 w-full flex flex-row relative overflow-hidden">
        {/* SVG Drawing Canvas Area with Touch Gestures & Floating Controls */}
        <div
          className={`${
            isSidebarCollapsed ? "w-full" : "w-full md:w-[70%]"
          } h-full min-w-0 relative transition-[width] duration-300 ease-in-out ${
            isSpacePressed
              ? "cursor-grab active:cursor-grabbing"
              : isEditMode
              ? draggingElementId
                ? "cursor-move"
                : activeEditTool === "select"
                ? "cursor-default"
                : "cursor-crosshair"
              : "cursor-grab active:cursor-grabbing"
          } select-none overflow-hidden flex items-center justify-center touch-none p-0 m-0`}
          style={{ backgroundColor: colors.canvasBg, touchAction: "none" }}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
        >
          {/* Visual Edit Mode Floating Toolbar inside Canvas Pane */}
          {isEditMode && (
            <LdcEditModeToolbar
              activeTool={activeEditTool}
              setActiveTool={setActiveEditTool}
              cadOpacity={cadOpacity}
              setCadOpacity={setCadOpacity}
              snapGrid={snapGrid}
              setSnapGrid={setSnapGrid}
              elementsCount={customElements.length}
              onAddPreset={handleAddPreset}
              onExportCode={() => setIsCodeModalOpen(true)}
              onSave={handleSaveCustomElements}
              canUndo={canUndo}
              canRedo={canRedo}
              onUndo={handleUndo}
              onRedo={handleRedo}
              onReset={handleResetLayout}
              onClearAll={() => {
                if (confirm("Da li sigurno želite ukloniti sve dodane elemente?")) {
                  commitHistory([]);
                  setSelectedEditElementId(null);
                }
              }}
              isSaved={isSavedNotice}
              onPublishCloud={handlePublishCloud}
              isPublishingCloud={isPublishingCloud}
              isPublishedCloud={isPublishedCloudNotice}
              onOpenGenerator={() => setIsGeneratorModalOpen(true)}
              layoutSource={layoutSource}
              onImportWarehouse={handleImportWarehouse}
              hideStatic={hideStaticLayout}
              setHideStatic={setHideStaticLayout}
            />
          )}

          {/* Edge Collapse / Expand Button (70%/30% <-> 100%/0%) */}
          <button
            type="button"
            onClick={() => setIsSidebarCollapsed((prev) => !prev)}
            title={
              isSidebarCollapsed
                ? "Otvori Inspector / Editor panel (30%)"
                : "Sakrij panel (0%) i proširi mapu na full width"
            }
            className={`hidden md:flex items-center gap-1 absolute right-0 top-1/2 -translate-y-1/2 z-30 px-1.5 py-3 rounded-l-xl border border-r-0 shadow-lg backdrop-blur-md text-[10px] font-mono font-bold transition-all cursor-pointer ${
              isDark
                ? "bg-slate-900/95 border-slate-700 text-cyan-300 hover:bg-slate-800 hover:text-white"
                : "bg-white/95 border-slate-300 text-cyan-700 hover:bg-slate-100"
            }`}
          >
            {isSidebarCollapsed ? (
              <>
                <ChevronLeft className="w-3.5 h-3.5" />
                <span className="[writing-mode:vertical-rl] rotate-180 tracking-wider">PANEL</span>
              </>
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )}
          </button>
        {/* Floating Quick Navigation & Inspector Controls (Thumb-friendly on mobile) */}
        <div className="absolute right-2.5 bottom-2.5 z-20 flex items-center gap-1 p-1 rounded-xl bg-slate-900/90 dark:bg-slate-950/90 border border-slate-700/60 dark:border-slate-800 shadow-2xl backdrop-blur-md">
          <Button
            size="icon"
            variant="ghost"
            onClick={handleZoomIn}
            className="h-7 w-7 text-slate-300 hover:text-white hover:bg-slate-800"
            title="Povećaj (+)"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={handleZoomOut}
            className="h-7 w-7 text-slate-300 hover:text-white hover:bg-slate-800"
            title="Smanji (-)"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={handleFitToWidth}
            className="h-7 w-7 text-slate-300 hover:text-white hover:bg-slate-800"
            title="Prilagodi širini"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={handleResetView}
            className="h-7 w-7 text-slate-300 hover:text-white hover:bg-slate-800"
            title="Resetuj pogled"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </Button>
          <div className="h-4 w-px bg-slate-700 mx-0.5" />
          <Button
            size="sm"
            variant={isInspectorOpen ? "default" : "ghost"}
            onClick={() => setIsInspectorOpen((prev) => !prev)}
            className={`h-7 px-2 text-[11px] font-medium transition-all ${
              isInspectorOpen
                ? "bg-cyan-500 text-slate-950 font-bold hover:bg-cyan-400"
                : "text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
            title="Inspektor"
          >
            <PanelRight className="w-3.5 h-3.5 mr-1" />
            <span className="hidden sm:inline">Inspektor</span>
            {(selectedBay || selectedElement) && (
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse ml-0.5" />
            )}
          </Button>
        </div>
          {/* Blueprint Grid */}
          <div
            className="absolute inset-0 pointer-events-none opacity-25"
            style={{
              backgroundImage: `radial-gradient(circle at 1px 1px, ${colors.gridDot} 1px, transparent 0)`,
              backgroundSize: "20px 20px",
            }}
          />

          <svg
            ref={svgRef}
            viewBox="0 0 2520 1440"
            onClick={handleSvgClick}
            className="w-full h-full object-contain"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: "center center",
              transition: (isDragging || draggingElementId || resizingElementId) ? "none" : "transform 0.05s ease-out",
            }}
          >
            {/* CAD Reference Tracing Guide (Adjustable opacity via Edit Mode) */}
            {cadOpacity > 0 && (
              <image
                href={isDark ? "/ldc/cad-warehouse-full-dark.webp" : "/ldc/cad-warehouse-full-light.webp"}
                x="56"
                y="7"
                width="2420"
                height="1393"
                opacity={cadOpacity}
                preserveAspectRatio="none"
                className="pointer-events-none select-none"
              />
            )}
            {/* Zone Background Containers & Subtle Watermarks */}
            {!(isEditMode && hideStaticLayout) && (
              <g id="zoneBackgrounds" className="pointer-events-none select-none">
                <rect
                  x="64"
                  y="16"
                  width="1228"
                  height="1376"
                  fill={isDark ? "rgba(56, 189, 248, 0.015)" : "rgba(56, 189, 248, 0.025)"}
                />
                <rect
                  x="1293"
                  y="16"
                  width="717"
                  height="696"
                  fill={isDark ? "rgba(20, 184, 166, 0.02)" : "rgba(20, 184, 166, 0.035)"}
                />
                <rect
                  x="1293"
                  y="712"
                  width="717"
                  height="520"
                  fill={isDark ? "rgba(59, 130, 246, 0.02)" : "rgba(59, 130, 246, 0.035)"}
                />
                <rect
                  x="2010"
                  y="712"
                  width="462"
                  height="520"
                  fill={isDark ? "rgba(168, 85, 247, 0.02)" : "rgba(168, 85, 247, 0.035)"}
                />
                <text
                  x="140"
                  y="32"
                  fill={isDark ? "#38bdf8" : "#0284c7"}
                  fontSize="10"
                  fontWeight="bold"
                  fontFamily="sans-serif"
                  letterSpacing="1"
                  opacity="0.65"
                >
                  ZONA P — AMBIJENT / PREHRANA
                </text>
                <text
                  x="1650"
                  y="32"
                  fill={isDark ? "#2dd4bf" : "#0d9488"}
                  fontSize="10"
                  fontWeight="bold"
                  textAnchor="middle"
                  fontFamily="sans-serif"
                  letterSpacing="1"
                  opacity="0.65"
                >
                  ZONA V — VOĆE I POVRĆE
                </text>
              </g>
            )}

            {/* ========================================================= */}
            {/* UNIFIED CAD-ALIGNED DYNAMIC WAREHOUSE LAYER               */}
            {/* ========================================================= */}
            <g id="customElementsLayer">
              {customElements
                .filter((el) => {
                  if (displayMode === "ramps_only") {
                    return ["wall", "ramp", "buffer", "door", "room"].includes(el.type);
                  }
                  if (displayMode === "racks_only") {
                    return ["wall", "rack", "bay", "aisle_badge"].includes(el.type);
                  }
                  return true;
                })
                .map((el) => {
                  const isSelected = selectedEditElementId === el.id;
                  return (
                    <g
                      key={el.id}
                      id={el.id}
                      className={isEditMode ? "cursor-move" : "cursor-pointer"}
                      onMouseDown={(e) => handleElementMouseDown(e, el)}
                      onClick={(e) => {
                        if (isEditMode) {
                          e.stopPropagation();
                          setSelectedEditElementId(el.id);
                        }
                      }}
                    >
                      <LdcDynamicElementRenderer
                        el={el}
                        isDark={isDark}
                        colors={colors}
                        isEditMode={isEditMode}
                        selectedBay={selectedBay}
                        selectedElement={selectedElement}
                        isSelectedInEdit={isSelected}
                        isMatch={isMatch}
                        selectRackBay={selectRackBay}
                        onInspectElement={handleInspectElement}
                        rampDataMap={rampDataMap}
                        liveBuffersByDoor={liveBuffersByDoor}
                      />

                      {/* Selection & Drag Highlight (Draw.io style handles and dimension badge) */}
                      {isSelected && isEditMode && (
                        <g>
                          <rect
                            x={el.x - 2}
                            y={el.y - 2}
                            width={el.width + 4}
                            height={el.height + 4}
                            fill="none"
                            stroke="#06b6d4"
                            strokeWidth="1.5"
                            strokeDasharray="4,4"
                            className="pointer-events-none"
                          />
                          <g className="pointer-events-none select-none">
                            <rect
                              x={el.x}
                              y={el.y < 24 ? el.y + el.height + 4 : el.y - 22}
                              width={Math.max(90, Math.min(130, el.width))}
                              height="18"
                              rx="3"
                              fill="#0f172a"
                              stroke="#06b6d4"
                              strokeWidth="0.8"
                              opacity="0.95"
                            />
                            <text
                              x={el.x + Math.max(45, Math.min(65, el.width / 2))}
                              y={el.y < 24 ? el.y + el.height + 16 : el.y - 10}
                              fill="#38bdf8"
                              fontSize="9"
                              fontWeight="bold"
                              textAnchor="middle"
                              fontFamily="monospace"
                            >
                              {Math.round(el.x)}, {Math.round(el.y)} ({Math.round(el.width)}×{Math.round(el.height)})
                            </text>
                          </g>
                          <rect
                            x={el.x + el.width - 5}
                            y={el.y + el.height - 5}
                            width="10"
                            height="10"
                            rx="2"
                            fill="#06b6d4"
                            stroke="#ffffff"
                            strokeWidth="1.5"
                            className="cursor-se-resize"
                            onMouseDown={(e) => handleResizeMouseDown(e, el)}
                          />
                          <rect
                            x={el.x - 5}
                            y={el.y - 5}
                            width="10"
                            height="10"
                            rx="2"
                            fill="#06b6d4"
                            stroke="#ffffff"
                            strokeWidth="1.5"
                            className="pointer-events-none"
                          />
                        </g>
                      )}
                    </g>
                  );
                })}
            </g>
          </svg>
        </div>

        {/* Right Pane: 30% Collapsable Inspector & Editor Container (0% when collapsed) */}
        <aside
          className={`${
            isSidebarCollapsed
              ? "hidden md:flex md:w-0 md:min-w-0 md:border-l-0 md:opacity-0 md:pointer-events-none"
              : "fixed inset-x-2 bottom-2 z-40 max-h-[78vh] rounded-2xl border shadow-2xl md:static md:inset-auto md:max-h-none md:rounded-none md:shadow-none md:w-[30%] md:min-w-0 md:border-y-0 md:border-r-0 md:border-l opacity-100"
          } ${colors.inspectorBg} backdrop-blur-md transition-[width,opacity] duration-300 ease-in-out flex flex-col overflow-hidden`}
        >
          {/* Mobile Drag / Grab Handle Indicator */}
          <div className="w-12 h-1 rounded-full bg-slate-500/40 mx-auto my-1.5 md:hidden shrink-0" />

          {/* Sidebar Header with Collapse Toggle */}
          <div className={`flex items-center justify-between px-3 py-2 border-b ${colors.inspectorHeaderBorder} shrink-0`}>
            <div className="flex items-center gap-1.5 min-w-0">
              <PanelRight className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span className={`text-[11px] font-bold uppercase font-mono truncate ${isDark ? "text-slate-100" : "text-slate-900"}`}>
                {isEditMode ? "Editor & Inspektor" : "Inspektor Lokacije"}
              </span>
              {isEditMode && (
                <Badge variant="outline" className="text-[9px] font-mono border-amber-500/40 text-amber-400">
                  {customElements.length}
                </Badge>
              )}
            </div>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setIsSidebarCollapsed(true)}
              className={`h-6 px-2 text-[10px] font-mono ${colors.inspectorCloseBtn}`}
              title="Sakrij panel (0%) i raširi mapu na full width"
            >
              <PanelRightClose className="w-3.5 h-3.5 mr-1" />
              <span>Sakrij</span>
            </Button>
          </div>

          {/* Scrollable Body (Edit Mode Inspector OR View Mode Inspector) */}
          <div className="flex-1 min-h-0 overflow-y-auto p-3 flex flex-col justify-between">
            {isEditMode ? (
              selectedEditElementId ? (
                <LdcEditInspector
                  embedded={true}
                  element={customElements.find((e) => e.id === selectedEditElementId)}
                  allElements={customElements}
                  onUpdate={handleUpdateElement}
                  onAddRampBuffer={handleAddRampBufferSpot}
                  onDelete={handleDeleteElement}
                  onDuplicate={handleDuplicateElement}
                  onClose={() => setSelectedEditElementId(null)}
                />
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-3 text-slate-400 space-y-3">
                  <Edit3 className="w-7 h-7 text-amber-400/80" />
                  <div className="space-y-1">
                    <div className={`text-xs font-bold ${isDark ? "text-slate-200" : "text-slate-800"}`}>
                      Odaberite element za uređivanje
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Kliknite na bilo koji zid, regal, rampu, buffer ili X-Dock na mapi, ili dodajte novi element ispod:
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 w-full pt-1 font-mono text-[10.5px]">
                    <Button type="button" size="sm" variant="outline" onClick={() => handleAddPreset("wall_horizontal")} className={`h-7 text-[10px] ${colors.actionBtn}`}>
                      + Zid (H)
                    </Button>
                    <Button type="button" size="sm" variant="outline" onClick={() => handleAddPreset("wall_vertical")} className={`h-7 text-[10px] ${colors.actionBtn}`}>
                      + Zid (V)
                    </Button>
                    <Button type="button" size="sm" variant="outline" onClick={() => handleAddPreset("rack_vertical")} className={`h-7 text-[10px] ${colors.actionBtn}`}>
                      + Regal (V)
                    </Button>
                    <Button type="button" size="sm" variant="outline" onClick={() => handleAddPreset("rack_horizontal")} className={`h-7 text-[10px] ${colors.actionBtn}`}>
                      + Regal (H)
                    </Button>
                    <Button type="button" size="sm" variant="outline" onClick={() => handleAddPreset("buffer")} className={`h-7 text-[10px] ${colors.actionBtn}`}>
                      + X-Dock / Buffer
                    </Button>
                    <Button type="button" size="sm" variant="outline" onClick={() => handleAddPreset("room_custom")} className={`h-7 text-[10px] ${colors.actionBtn}`}>
                      + Prostorija
                    </Button>
                  </div>
                </div>
              )
            ) : (
              <>
          {selectedBay ? (
            <div className="space-y-3">
              {/* Header with Close [X] button */}
              <div className={`flex items-center justify-between border-b ${colors.inspectorHeaderBorder} pb-2`}>
                <div className="flex items-center gap-1.5">
                  <Columns className="w-4 h-4 text-cyan-400" />
                  <h3 className={`text-xs font-bold ${isDark ? "text-white" : "text-slate-900"} uppercase font-mono`}>
                    {selectedBay.aisle} &bull; Segment {selectedBay.bay}
                  </h3>
                </div>
                <div className="flex items-center gap-1">
                  <Badge
                    variant={selectedBay.isPassage ? "secondary" : "outline"}
                    className={`text-[10px] font-mono ${
                      selectedBay.isPassage
                        ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                        : selectedBay.isCrossbar
                        ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                        : selectedBay.isHalfSlot || selectedBay.isTwoSlot
                        ? "bg-sky-500/15 text-sky-400 border-sky-500/30"
                        : "border-cyan-500/40 text-cyan-400"
                    }`}
                  >
                    {selectedBay.isPassage
                      ? "PROLAZ (TUNEL)"
                      : selectedBay.isCrossbar
                      ? "PREČKA NIVO 2 & 4 (A-F)"
                      : selectedBay.isHalfSlot
                      ? "4 POLJA (A, B, C, D)"
                      : selectedBay.isTwoSlot
                      ? "2 POLJA (A, B)"
                      : "STANDARDNI REGAL (A, B, C)"}
                  </Badge>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => setIsInspectorOpen(false)}
                    className={`h-6 w-6 ${colors.inspectorCloseBtn} ml-1`}
                    title="Zatvori"
                  >
                    <X className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

              {/* Slot Selector (Polja A, B, C, D, E, F) */}
              <div className="space-y-1">
                <div className={`text-[10px] font-bold ${isDark ? "text-slate-400" : "text-slate-500"} uppercase font-mono`}>
                  Odabir Polja ({selectedBay.isCrossbar ? "Nivo 2: A-C | Nivo 4: A-F" : `Slot ${selectedBay.slots.join(", ")}`}):
                </div>
                <div className={`grid ${selectedBay.slots.length > 6 ? "grid-cols-4 sm:grid-cols-8" : selectedBay.slots.length > 4 ? "grid-cols-6" : "grid-cols-4"} gap-1 font-mono text-xs`}>
                  {selectedBay.slots.map((slot) => (
                    <button
                      key={slot}
                      onClick={() => {
                        setSelectedSlotLetter(slot);
                        selectRackBay(selectedBay.aisleNumber, selectedBay.bay, slot, selectedBay.zone, selectedBay.customOptions);
                      }}
                      className={`py-1 rounded border text-center font-bold transition-all ${
                        (selectedSlotLetter || "A") === slot
                          ? "bg-cyan-500 text-slate-950 border-cyan-400 shadow-sm"
                          : colors.inspectorSlotInactive
                      }`}
                    >
                      {selectedBay.isCrossbar ? slot : `Polje ${slot}`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Vertical Shelf Elevation Inspector (Levels 9 down to 2) */}
              <div className="space-y-1.5">
                <div className={`text-[10px] font-bold ${isDark ? "text-slate-400" : "text-slate-500"} uppercase font-mono flex justify-between`}>
                  <span>Vertikalna Elevacija (Nivoi 2 do 9)</span>
                  <span className="text-cyan-400 font-normal">Polje {selectedSlotLetter || "A"}</span>
                </div>

                <div className="space-y-1 font-mono text-[11px] max-h-72 overflow-y-auto pr-0.5">
                  {selectedBay.levels.map((lvl) => {
                    const isPicking = lvl.status === "PICKING";
                    const isPassage = lvl.status === "PASSAGE";
                    const isNone = lvl.status === "NONE";

                    return (
                      <div
                        key={lvl.level}
                        className={`p-1.5 rounded-lg border flex flex-col gap-0.5 transition-all ${
                          isPassage
                            ? isDark
                              ? "bg-amber-500/10 border-amber-500/40 text-amber-200"
                              : "bg-amber-50 border-amber-300 text-amber-900 font-medium"
                            : isPicking
                            ? isDark
                              ? "bg-cyan-500/10 border-cyan-500/40 text-cyan-200"
                              : "bg-cyan-50 border-cyan-300 text-cyan-900 font-medium"
                            : isNone
                            ? isDark
                              ? "bg-slate-950/40 border-slate-800/40 text-slate-500 opacity-60"
                              : "bg-slate-100/60 border-slate-200 text-slate-400 opacity-60"
                            : colors.inspectorCardBg
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-bold flex items-center gap-1">
                            <span className={`w-1.5 h-1.5 rounded-full ${isPassage ? "bg-amber-400" : isPicking ? "bg-cyan-400" : isNone ? "bg-slate-600" : "bg-purple-400"}`} />
                            {lvl.label}
                          </span>
                          <span className={`text-[9.5px] px-1 rounded ${isPassage ? "bg-amber-500/20 text-amber-400" : isPicking ? "bg-cyan-500/20 text-cyan-500 font-bold" : isNone ? "bg-slate-800/50 text-slate-500" : isDark ? "bg-slate-800 text-slate-400" : "bg-slate-200 text-slate-700"}`}>
                            {lvl.capacity}
                          </span>
                        </div>
                        <div className={`flex justify-between text-[10px] ${isDark ? "text-slate-400" : "text-slate-600"} font-sans`}>
                          <span className="truncate">{lvl.type}</span>
                          <span className="font-mono text-slate-400">{lvl.weightLimit}</span>
                        </div>
                        {!isPassage && !isNone && (
                          <div className={`text-[9px] ${isDark ? "text-slate-500" : "text-slate-400"} font-mono select-all`}>
                            WMS: {lvl.wmsCode}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Description & Technical Specs */}
              <div className={`p-2 rounded-lg ${colors.inspectorSpecBox} border text-[10.5px] space-y-1`}>
                <div className="flex justify-between">
                  <span>Zona:</span>
                  <span className={`font-bold ${isDark ? "text-white" : "text-slate-900"}`}>{selectedBay.zoneName} ({selectedBay.zone})</span>
                </div>
                <div className="flex justify-between">
                  <span>WMS Pozicija:</span>
                  <span className="font-bold text-cyan-400 font-mono">{selectedBay.locationCode}</span>
                </div>
                <p className={`text-[10px] ${isDark ? "text-slate-500 border-slate-800/60" : "text-slate-600 border-slate-200"} pt-1 leading-snug border-t`}>
                  {selectedBay.description}
                </p>
              </div>

              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setIsInspectorOpen(false);
                }}
                className={`w-full text-xs h-7 ${colors.actionBtn}`}
              >
                Zatvori inspektor
              </Button>
            </div>
          ) : selectedElement ? (
            <div className="space-y-3">
              <div className={`flex items-center justify-between border-b ${colors.inspectorHeaderBorder} pb-2`}>
                <div className="flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-cyan-400" />
                  <h3 className={`text-xs font-bold ${isDark ? "text-white" : "text-slate-900"} uppercase font-mono`}>{selectedElement.type}</h3>
                </div>
                <div className="flex items-center gap-1">
                  <Badge variant="outline" className="text-[10px] border-cyan-500/40 text-cyan-400 font-mono">
                    {selectedElement.code || selectedElement.doorNumber}
                  </Badge>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => setIsInspectorOpen(false)}
                    className={`h-6 w-6 ${colors.inspectorCloseBtn} ml-1`}
                    title="Zatvori"
                  >
                    <X className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

              {/* Buffer Spot & Cross-Dock Details + Live Red × Kolona Editor */}
              {(selectedElement.type?.includes("Buffer Spot") || selectedElement.type?.includes("Cross-Dock")) && (() => {
                const liveBuf = customElements.find(
                  (item) =>
                    item.type === "buffer" &&
                    (item.id === selectedElement.elementId || (selectedElement.code && item.code === selectedElement.code))
                );
                const curRows = Math.max(1, parseInt(liveBuf?.rows ?? selectedElement.rows, 10) || 5);
                const curCols = Math.max(1, parseInt(liveBuf?.cols ?? selectedElement.cols, 10) || 1);
                const totalCap = curRows * curCols;

                return (
                  <div className="space-y-2.5 font-mono text-xs">
                    <div className={`p-2.5 rounded-lg ${colors.inspectorSpecBox} border space-y-1.5`}>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Oznaka Pozicije:</span>
                        <span className="font-bold text-cyan-400">{selectedElement.code}</span>
                      </div>
                      {selectedElement.doorNumber && (
                        <div className="flex justify-between">
                          <span className="text-slate-400">Pripadajuća Vrata:</span>
                          <span className={`font-bold ${isDark ? "text-white" : "text-slate-900"}`}>Dok {selectedElement.doorNumber}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-slate-400">Mreža & Kapacitet:</span>
                        <span className="font-bold text-emerald-400">
                          {curRows} red. × {curCols} kol. = {totalCap} pal. mj.
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Zona / Režim:</span>
                        <span className={`font-bold ${isDark ? "text-slate-300" : "text-slate-700"}`}>
                          {selectedElement.zone} &bull; {selectedElement.direction}
                        </span>
                      </div>
                    </div>

                    {liveBuf && (
                      <div className={`p-2.5 rounded-lg ${colors.inspectorSpecBox} border border-emerald-500/30 space-y-2`}>
                        <div className="text-[10px] font-bold uppercase text-emerald-400">
                          Izmjena broja paletnih mjesta
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-400">Red (Redovi):</label>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleBufferGridChange(liveBuf.id, curRows - 1, curCols, { persist: true })}
                                className="h-7 w-7 rounded bg-slate-800 hover:bg-slate-700 text-white font-bold cursor-pointer"
                              >
                                -
                              </button>
                              <Input
                                type="number"
                                min="1"
                                max="50"
                                value={curRows}
                                onChange={(e) => handleBufferGridChange(liveBuf.id, e.target.value, curCols, { persist: true })}
                                className="h-7 text-xs text-center font-mono px-1"
                              />
                              <button
                                type="button"
                                onClick={() => handleBufferGridChange(liveBuf.id, curRows + 1, curCols, { persist: true })}
                                className="h-7 w-7 rounded bg-slate-800 hover:bg-slate-700 text-white font-bold cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-400">Kolona (Kolone):</label>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleBufferGridChange(liveBuf.id, curRows, curCols - 1, { persist: true })}
                                className="h-7 w-7 rounded bg-slate-800 hover:bg-slate-700 text-white font-bold cursor-pointer"
                              >
                                -
                              </button>
                              <Input
                                type="number"
                                min="1"
                                max="30"
                                value={curCols}
                                onChange={(e) => handleBufferGridChange(liveBuf.id, curRows, e.target.value, { persist: true })}
                                className="h-7 text-xs text-center font-mono px-1"
                              />
                              <button
                                type="button"
                                onClick={() => handleBufferGridChange(liveBuf.id, curRows, curCols + 1, { persist: true })}
                                className="h-7 w-7 rounded bg-slate-800 hover:bg-slate-700 text-white font-bold cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>
                        <div className="text-[10.5px] text-center font-bold text-emerald-400 bg-emerald-950/30 border border-emerald-500/20 rounded py-1">
                          Red: {curRows} × Kolona: {curCols} = {totalCap} paletnih mjesta
                        </div>
                      </div>
                    )}

                    <p className="text-[10.5px] text-slate-500 font-sans mt-1">{selectedElement.description}</p>
                  </div>
                );
              })()}

              {/* Ramp Door Multi-Buffer Breakdown + Inline Grid Editor */}
              {selectedElement.type?.includes("Ramp Door") && (() => {
                const doorNum = String(selectedElement.doorNumber || selectedElement.code || "");
                const liveDoorBufs = liveBuffersByDoor[doorNum] || [];
                const liveRampEl = customElements.find(
                  (item) =>
                    item.type === "ramp" &&
                    (item.id === selectedElement.elementId || String(item.doorNumber) === doorNum)
                );
                const spots =
                  liveDoorBufs.length > 0
                    ? liveDoorBufs.map((b) => {
                        const r = Math.max(1, parseInt(b.rows, 10) || 5);
                        const c = Math.max(1, parseInt(b.cols, 10) || 1);
                        return {
                          elementId: b.id,
                          code: b.code || b.label,
                          letter: b.letter || "",
                          rows: r,
                          cols: c,
                          capacity: r * c,
                          zone: b.zone,
                          type: b.direction,
                        };
                      })
                    : selectedElement.bufferSpots || [];
                const totalCap = spots.reduce((s, sp) => s + (Number(sp.capacity) || 0), 0);

                return (
                  <div className="space-y-2">
                    <div className={`text-[10px] font-bold ${isDark ? "text-slate-400" : "text-slate-500"} uppercase font-mono`}>
                      Buffer Pozicije Vrata {doorNum} ({totalCap} pal. mjesta):
                    </div>
                    {spots.length > 0 ? (
                      <div className="space-y-1.5 font-mono text-[11px] max-h-60 overflow-y-auto pr-0.5">
                        {spots.map((spot) => (
                          <div
                            key={spot.elementId || spot.code}
                            className={`p-2 rounded-lg ${colors.inspectorSpecBox} border space-y-1.5`}
                          >
                            <div className="flex items-center justify-between">
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedElement({
                                    type: "Buffer Spot",
                                    elementId: spot.elementId,
                                    code: spot.code,
                                    doorNumber: doorNum,
                                    letter: spot.letter,
                                    rows: spot.rows,
                                    cols: spot.cols,
                                    capacity: spot.capacity,
                                    zone: spot.zone,
                                    zoneName: selectedElement.zoneName,
                                    direction: spot.type,
                                    description: `Buffer staging pozicija za rampu ${doorNum}`,
                                  })
                                }
                                className="font-bold text-cyan-400 hover:underline cursor-pointer"
                              >
                                {spot.code}
                              </button>
                              <span className="text-[10px] font-bold text-emerald-400">
                                {spot.rows && spot.cols ? `${spot.rows}×${spot.cols} = ` : ""}
                                {spot.capacity} pal. mj.
                              </span>
                            </div>

                            {spot.elementId && (
                              <div className="grid grid-cols-2 gap-1.5">
                                <div className="flex items-center gap-1">
                                  <span className="text-[9.5px] text-slate-400">Red:</span>
                                  <Input
                                    type="number"
                                    min="1"
                                    max="50"
                                    value={spot.rows || 5}
                                    onChange={(e) =>
                                      handleBufferGridChange(spot.elementId, e.target.value, spot.cols || 1, {
                                        persist: true,
                                      })
                                    }
                                    className="h-6 text-[10.5px] text-center font-mono px-1"
                                  />
                                </div>
                                <div className="flex items-center gap-1">
                                  <span className="text-[9.5px] text-slate-400">Kol:</span>
                                  <Input
                                    type="number"
                                    min="1"
                                    max="30"
                                    value={spot.cols || 1}
                                    onChange={(e) =>
                                      handleBufferGridChange(spot.elementId, spot.rows || 5, e.target.value, {
                                        persist: true,
                                      })
                                    }
                                    className="h-6 text-[10.5px] text-center font-mono px-1"
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-[10.5px] text-slate-400 font-mono">
                        Ova rampa trenutno nema definisane buffer pozicije.
                      </div>
                    )}

                    {liveRampEl && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          handleAddRampBufferSpot(liveRampEl, { persist: true, selectInEditor: false })
                        }
                        className={`w-full h-7 text-[10.5px] font-mono ${colors.actionBtn}`}
                      >
                        + Dodaj buffer poziciju (2 × 5 = 10 pal.)
                      </Button>
                    )}
                  </div>
                );
              })()}

              {/* Room / Office / Facility Details */}
              {!selectedElement.type?.includes("Buffer Spot") &&
                !selectedElement.type?.includes("Cross-Dock") &&
                !selectedElement.type?.includes("Ramp Door") && (
                <div className="space-y-2 font-mono text-xs">
                  <div className={`p-2.5 rounded-lg ${colors.inspectorSpecBox} border space-y-1.5`}>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Naziv:</span>
                      <span className="font-bold text-cyan-400">{selectedElement.name || selectedElement.code}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Tip Prostorije:</span>
                      <span className={`font-bold ${isDark ? "text-white" : "text-slate-900"}`}>{selectedElement.type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Lokacija:</span>
                      <span className="font-bold text-amber-400">{selectedElement.zone || "Zona P - Donji ćošak"}</span>
                    </div>
                  </div>
                  <p className="text-[10.5px] text-slate-500 font-sans mt-2">{selectedElement.description}</p>
                </div>
              )}

              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setIsInspectorOpen(false);
                }}
                className={`w-full text-xs h-7 ${colors.actionBtn}`}
              >
                Zatvori detalje
              </Button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-3 text-slate-500 space-y-2 relative">
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setIsInspectorOpen(false)}
                className={`absolute top-0 right-0 h-6 w-6 ${colors.inspectorCloseBtn}`}
                title="Zatvori"
              >
                <X className="w-3.5 h-3.5" />
              </Button>
              <Layers className="w-7 h-7 text-slate-700 animate-pulse" />
              <span className={`text-xs font-medium ${isDark ? "text-slate-400" : "text-slate-600"}`}>Odaberite lokaciju na tlocrtu</span>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Kliknite na segment u regalu <span className="text-cyan-400 font-mono font-bold">(1..64)</span>,
                hodnik <span className="text-orange-400 font-mono font-bold">1..16</span>,
                ili rampu za prikaz vertikalnih nivoa (2 do 9).
              </p>
            </div>
          )}
              </>
            )}
          </div>
        </aside>
      </div>

      {/* Code Generator Modal */}
      <LdcEditCodeModal
        isOpen={isCodeModalOpen}
        onClose={() => setIsCodeModalOpen(false)}
        elements={customElements}
      />

      {/* Parametric Aisle Generator Modal */}
      <LdcAisleGeneratorModal
        isOpen={isGeneratorModalOpen}
        onClose={() => setIsGeneratorModalOpen(false)}
        onGenerate={handleGenerateAisles}
      />
    </div>
  );
}

export default LdcBlueprintCanvas;
