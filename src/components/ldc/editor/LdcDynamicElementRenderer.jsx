"use client";

import React from "react";
import { computeRackLayout } from "./ldcRackHelper";

/**
 * Renderuje pojedinačni CAD element u objedinjenom dinamičkom sloju (/ldc-layout).
 * Podržava tipove: wall, room, door, ramp, buffer, aisle_badge, rack, bay.
 */
export function LdcDynamicElementRenderer({
  el,
  isDark = true,
  colors = {},
  isEditMode = false,
  selectedBay = null,
  selectedElement = null,
  isSelectedInEdit = false,
  isMatch = () => false,
  selectRackBay = () => {},
  onInspectElement = () => {},
  rampDataMap = {},
  liveBuffersByDoor = {},
}) {
  if (!el) return null;

  const resolveFill = (defaultLight, defaultDark) => {
    if (el.fill === "none") return "transparent";
    if (isDark) return el.darkFill || el.fill || defaultDark;
    return el.fill || defaultLight;
  };

  const resolveStroke = (defaultLight, defaultDark) => {
    if (el.stroke === "none") return "none";
    if (isDark) return el.darkStroke || el.stroke || defaultDark;
    return el.stroke || defaultLight;
  };

  if (el.type === "wall") {
    return (
      <rect
        x={el.x}
        y={el.y}
        width={el.width}
        height={el.height}
        fill={resolveFill("#eab308", "#ca8a04")}
        stroke={resolveStroke("#ca8a04", "#eab308")}
        strokeWidth={el.strokeWidth !== undefined ? el.strokeWidth : 1}
        rx={el.rx || 0}
      />
    );
  }

  if (el.type === "room") {
    const isMatched = isMatch(el.label) || isMatch(el.code);
    const isActive =
      !isEditMode &&
      selectedElement &&
      ((el.code && selectedElement.code === el.code) || (el.label && selectedElement.name === el.label));

    const fill = isActive
      ? isDark
        ? "rgba(14, 165, 233, 0.35)"
        : "rgba(56, 189, 248, 0.35)"
      : isMatched
      ? isDark
        ? "rgba(234, 179, 8, 0.3)"
        : "rgba(250, 204, 21, 0.35)"
      : resolveFill("#cbd5e1", "#334155");

    const stroke = isActive ? "#38bdf8" : isMatched ? "#eab308" : resolveStroke("#94a3b8", "#64748b");
    const labelText = String(el.label || "");
    const words = labelText.split(" ");
    const lines = [];
    if (labelText.length > 12 && el.width < 110 && words.length > 1) {
      const mid = Math.ceil(words.length / 2);
      lines.push(words.slice(0, mid).join(" "));
      lines.push(words.slice(mid).join(" "));
    } else {
      lines.push(labelText);
    }

    const isVerticalLabel = el.height > el.width * 2.5 && el.width <= 70;
    const baseFontSize = isVerticalLabel
      ? Math.max(5.5, Math.min(9, Math.round(el.width * 0.2)))
      : Math.max(4.5, Math.min(10, Math.round(Math.min(el.width / 10, el.height * 0.4))));
    const textFill = el.textColor || (isDark ? "#f8fafc" : "#0f172a");

    return (
      <g
        onClick={(e) => {
          if (!isEditMode) {
            e.stopPropagation();
            onInspectElement({
              type: "Kancelarija / Prostorija",
              code: el.code || el.label,
              name: el.label,
              zone: `Zona ${el.zone || "P"}`,
              description: el.description || el.label,
            });
          }
        }}
      >
        <title>{el.label || el.code}</title>
        <rect
          x={el.x}
          y={el.y}
          width={el.width}
          height={el.height}
          fill={fill}
          stroke={stroke}
          strokeWidth={isActive || isMatched ? 1.4 : el.strokeWidth !== undefined ? el.strokeWidth : 1}
          rx={el.rx !== undefined ? el.rx : 2}
        />
        {isVerticalLabel ? (
          <text
            x={el.x + el.width / 2}
            y={el.y + el.height / 2}
            fill={textFill}
            fontSize={baseFontSize}
            fontWeight="bold"
            textAnchor="middle"
            dominantBaseline="central"
            transform={`rotate(-90 ${el.x + el.width / 2} ${el.y + el.height / 2})`}
            className="select-none pointer-events-none"
          >
            {labelText}
          </text>
        ) : (
          lines.map((ln, idx) => {
            const offsetY = (idx - (lines.length - 1) / 2) * (baseFontSize + 2);
            return (
              <text
                key={idx}
                x={el.x + el.width / 2}
                y={el.y + el.height / 2 + offsetY}
                fill={textFill}
                fontSize={baseFontSize}
                fontWeight="bold"
                textAnchor="middle"
                dominantBaseline="central"
                className="select-none pointer-events-none"
              >
                {ln}
              </text>
            );
          })
        )}
      </g>
    );
  }

  if (el.type === "door") {
    const isVert = el.orientation === "vertical";
    const isActive = !isEditMode && selectedElement?.code === el.code;
    const cx = el.x + el.width / 2;
    const cy = el.y + el.height / 2;
    const labelText = (el.label || el.code || "").replace("VRATA ", "");
    const fontSize = labelText.length > 8 ? 3.8 : 4.5;

    return (
      <g
        onClick={(e) => {
          if (!isEditMode) {
            e.stopPropagation();
            onInspectElement({
              type: "Vrata / Ulaz",
              code: el.code,
              name: el.label || el.code,
              zone: el.zone,
              description: el.description || `Prolaz ${el.code}`,
            });
          }
        }}
      >
        <title>{`${el.code} (${el.zone})`}</title>
        <rect x={el.x} y={el.y} width={el.width} height={el.height} fill={colors.canvasBg || "#07090e"} />
        <rect
          x={el.x}
          y={el.y}
          width={el.width}
          height={el.height}
          fill={isActive ? "#4ade80" : resolveFill("#22c55e", "#22c55e")}
          stroke={resolveStroke("#15803d", "#15803d")}
          strokeWidth={el.strokeWidth !== undefined ? Number(el.strokeWidth) : 0.4}
        />
        <text
          x={cx}
          y={cy}
          fill="#ffffff"
          fontSize={fontSize}
          fontWeight="bold"
          textAnchor="middle"
          dominantBaseline="central"
          transform={isVert ? `rotate(-90 ${cx} ${cy})` : undefined}
          fontFamily="monospace"
          className="select-none pointer-events-none"
        >
          {labelText}
        </text>
      </g>
    );
  }

  if (el.type === "ramp") {
    const isTop = el.position === "top";
    const isOut = el.direction === "IZLAZ";
    const isMatched = isMatch(el.doorNumber) || isMatch(el.label);
    const isSelected =
      !isEditMode &&
      selectedElement?.doorNumber &&
      String(selectedElement.doorNumber) === String(el.doorNumber) &&
      selectedElement?.type?.includes("Ramp");

    const cx = el.x + el.width / 2;
    const cy = el.y + el.height / 2;
    const badgeFill = isSelected ? "#38bdf8" : isMatched ? "#facc15" : resolveFill("#bfdbfe", "#0284c7");
    const badgeStroke = isSelected ? "#0284c7" : isMatched ? "#eab308" : resolveStroke("#3b82f6", "#38bdf8");
    const textFill = isSelected ? "#ffffff" : isMatched ? "#000000" : isDark ? "#ffffff" : "#0f172a";
    const arrowFill = isOut ? (isDark ? "#fed7aa" : "#f97316") : isDark ? "#86efac" : "#22c55e";

    return (
      <g
        onClick={(e) => {
          if (!isEditMode) {
            e.stopPropagation();
            const master = rampDataMap[String(el.doorNumber)] || {};
            const liveBufs = liveBuffersByDoor[String(el.doorNumber)] || [];
            const liveSpots =
              liveBufs.length > 0
                ? liveBufs.map((b) => {
                    const r = Math.max(1, parseInt(b.rows, 10) || 5);
                    const c = Math.max(1, parseInt(b.cols, 10) || 1);
                    return {
                      elementId: b.id,
                      code: b.code || b.label,
                      letter: b.letter || "",
                      rows: r,
                      cols: c,
                      capacity: r * c,
                      zone: b.zone || el.zone,
                      type: b.direction || el.direction,
                    };
                  })
                : master.bufferSpots ?? el.bufferSpots ?? [];
            const totalCap =
              liveSpots.length > 0
                ? liveSpots.reduce((sum, s) => sum + (Number(s.capacity) || 0), 0)
                : master.totalCapacity ?? el.totalCapacity ?? 0;
            onInspectElement({
              type: `Ramp Door (${isOut ? "Otprema - IZLAZ" : el.direction === "ULAZ" ? "Prijem - ULAZ" : el.direction})`,
              elementId: el.id,
              doorNumber: el.doorNumber,
              code: el.doorNumber,
              direction: el.direction,
              zone: el.zone,
              zoneName: el.zoneName || master.zoneName || `Zona ${el.zone}`,
              totalCapacity: totalCap,
              bufferSpots: liveSpots,
            });
          }
        }}
      >
        <title>{`Rampa ${el.doorNumber} (${el.direction})`}</title>
        {/* Wall Cutout Mask */}
        <rect x={el.x - 0.5} y={el.y} width={el.width + 1} height={el.height + 2} fill={colors.canvasBg || "#07090e"} />

        {/* Direction Arrow in Vestibule */}
        {isTop ? (
          <polygon
            points={
              isOut
                ? `${cx}, ${el.y + el.height + 2} ${cx + 5}, ${el.y + el.height + 9} ${cx - 5}, ${el.y + el.height + 9}`
                : `${cx}, ${el.y + el.height + 9} ${cx + 5}, ${el.y + el.height + 2} ${cx - 5}, ${el.y + el.height + 2}`
            }
            fill={arrowFill}
          />
        ) : (
          <polygon
            points={
              isOut
                ? `${cx}, ${el.y - 2} ${cx + 5}, ${el.y - 9} ${cx - 5}, ${el.y - 9}`
                : `${cx}, ${el.y - 9} ${cx + 5}, ${el.y - 2} ${cx - 5}, ${el.y - 2}`
            }
            fill={arrowFill}
          />
        )}

        {/* Ramp Door Badge */}
        <rect
          x={el.x}
          y={el.y}
          width={el.width}
          height={el.height}
          rx="2"
          fill={badgeFill}
          stroke={badgeStroke}
          strokeWidth={el.strokeWidth !== undefined ? Number(el.strokeWidth) : 0.8}
        />
        <text
          x={cx}
          y={cy}
          fill={textFill}
          fontSize={String(el.doorNumber).length > 3 ? "5" : "7.2"}
          fontWeight="bold"
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily="monospace"
          className="select-none pointer-events-none"
        >
          {el.doorNumber}
        </text>

        {/* Rubber Dock Bumpers */}
        {isTop ? (
          <>
            <rect x={el.x + 1} y={el.y - 3.5} width="3" height="3.5" rx="0.6" fill={isDark ? "#334155" : "#475569"} />
            <rect x={el.x + el.width - 4} y={el.y - 3.5} width="3" height="3.5" rx="0.6" fill={isDark ? "#334155" : "#475569"} />
          </>
        ) : (
          <>
            <rect x={el.x + 1} y={el.y + el.height} width="3" height="3.5" rx="0.6" fill={isDark ? "#334155" : "#475569"} />
            <rect x={el.x + el.width - 4} y={el.y + el.height} width="3" height="3.5" rx="0.6" fill={isDark ? "#334155" : "#475569"} />
          </>
        )}
      </g>
    );
  }

  if (el.type === "buffer") {
    const cols = Math.max(1, el.cols || 1);
    const rows = Math.max(1, el.rows || 5);
    const cellW = el.width / cols;
    const cellH = el.height / rows;
    const isMatched = isMatch(el.code) || (el.doorNumber && isMatch(el.doorNumber));
    const isSelected =
      !isEditMode &&
      ((selectedElement?.code && selectedElement.code === el.code) ||
        (selectedElement?.type?.includes("Ramp") && el.doorNumber && String(selectedElement.doorNumber) === String(el.doorNumber)));

    const cellFill = isSelected
      ? isDark
        ? "rgba(14, 165, 233, 0.28)"
        : "rgba(56, 189, 248, 0.35)"
      : isMatched
      ? isDark
        ? "rgba(234, 179, 8, 0.25)"
        : "rgba(250, 204, 21, 0.35)"
      : resolveFill("#f8fafc", "#1e293b");
    const cellStroke = isSelected
      ? "#38bdf8"
      : isMatched
      ? "#eab308"
      : el.stroke === "none"
      ? "none"
      : isDark
      ? "#475569"
      : "#cbd5e1";
    const outerStroke = isSelected ? "#38bdf8" : isMatched ? "#facc15" : resolveStroke("#475569", "#64748b");
    const cellStrokeW = el.strokeWidth !== undefined ? Math.min(Number(el.strokeWidth), 0.8) : 0.35;
    const outerStrokeW = isSelected ? 1.2 : el.strokeWidth !== undefined ? Number(el.strokeWidth) : 0.7;

    return (
      <g
        onClick={(e) => {
          if (!isEditMode) {
            e.stopPropagation();
            const totalCap = cols * rows;
            onInspectElement({
              type: el.direction === "CROSS-DOCK" ? "Cross-Dock (Podna zona)" : `Buffer Spot (${el.direction || "ULAZ"})`,
              elementId: el.id,
              code: el.code,
              doorNumber: el.doorNumber,
              letter: el.letter,
              rows,
              cols,
              capacity: totalCap,
              zone: el.zone,
              direction: el.direction || "CROSS-DOCK",
              description: `Buffer / podna paletna pozicija ${el.code} (${rows} red. × ${cols} kol. = ${totalCap} paletnih mjesta)`,
            });
          }
        }}
      >
        <title>{`${el.code} (${rows} red. × ${cols} kol. = ${cols * rows} paletnih mjesta)`}</title>
        {Array.from({ length: rows }).map((_, r) =>
          Array.from({ length: cols }).map((__, c) => (
            <rect
              key={`${r}_${c}`}
              x={el.x + c * cellW}
              y={el.y + r * cellH}
              width={cellW}
              height={cellH}
              fill={cellFill}
              stroke={cellStroke}
              strokeWidth={cellStrokeW}
            />
          ))
        )}
        <rect x={el.x} y={el.y} width={el.width} height={el.height} fill="none" stroke={outerStroke} strokeWidth={outerStrokeW} />

        {el.labelPos === "top" && el.code && (
          <g>
            <rect
              x={el.x - 0.5}
              y={el.y - 8}
              width={el.width + 1}
              height={7}
              rx="1"
              fill={isSelected ? "#38bdf8" : isMatched ? "#facc15" : isDark ? "#c2410c" : "#fed7aa"}
              stroke={isSelected ? "#0284c7" : isMatched ? "#ca8a04" : isDark ? "#ea580c" : "#f97316"}
              strokeWidth="0.4"
            />
            <text
              x={el.x + el.width / 2}
              y={el.y - 3}
              fill={isSelected ? "#ffffff" : isMatched ? "#000000" : isDark ? "#ffffff" : "#7c2d12"}
              fontSize="3.4"
              fontWeight="bold"
              textAnchor="middle"
              fontFamily="sans-serif"
              className="select-none pointer-events-none"
            >
              {el.code}
            </text>
          </g>
        )}

        {el.labelPos === "bottom" && el.code && (
          <text
            x={el.x + el.width / 2}
            y={el.y + el.height + 6.5}
            fill={isSelected ? "#38bdf8" : isMatched ? "#facc15" : isDark ? "#94a3b8" : "#475569"}
            fontSize="4.2"
            fontWeight="bold"
            textAnchor="middle"
            fontFamily="sans-serif"
            className="select-none pointer-events-none"
          >
            {el.code}
          </text>
        )}
      </g>
    );
  }

  if (el.type === "aisle_badge") {
    const isVert = el.height > el.width;
    const isUp = el.direction === "up";
    const isLeft = el.direction === "left";
    const isMatched = isMatch(el.code) || isMatch(String(el.aisleNumber));
    const badgeFill = isMatched ? "#eab308" : el.fill || "#f4ad48";
    const badgeStroke = isMatched ? "#ca8a04" : el.stroke || "#d97706";
    const textColor = isMatched ? "#000000" : el.textColor || "#ffffff";
    const cx = el.x + el.width / 2;
    const cy = el.y + el.height / 2;

    const handleClickAisle = (e) => {
      if (!isEditMode) {
        e.stopPropagation();
        onInspectElement({
          type: "Hodnik (Aisle)",
          code: el.code,
          name: el.label || `Hodnik ${el.code}`,
          zone: `Zona ${el.zone}`,
          direction: el.direction,
          description: `Radni hodnik ${el.code} u Zoni ${el.zone}${el.subLabel ? ` (širina: ${el.subLabel})` : ""}.`,
        });
      }
    };

    if (!isVert) {
      return (
        <g onClick={handleClickAisle}>
          <title>{el.label || el.code}</title>
          <line
            x1={el.x + 4}
            y1={cy}
            x2={el.x + el.width - 4}
            y2={cy}
            stroke={badgeFill}
            strokeOpacity="0.45"
            strokeWidth="0.9"
            strokeDasharray="4 3"
          />
          <rect x={el.x + el.width - 14} y={cy - 6} width="14" height="12" rx="2" fill={badgeFill} stroke={badgeStroke} strokeWidth="0.7" />
          <text
            x={el.x + el.width - 7}
            y={cy}
            fill={textColor}
            fontSize="7"
            fontWeight="bold"
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily="monospace"
            className="select-none pointer-events-none"
          >
            {el.aisleNumber}
          </text>
          <polygon
            points={isLeft ? `${el.x + el.width - 21},${cy} ${el.x + el.width - 16},${cy - 3} ${el.x + el.width - 16},${cy + 3}` : `${el.x + el.width + 5},${cy} ${el.x + el.width},${cy - 3} ${el.x + el.width},${cy + 3}`}
            fill="#ef4444"
          />
        </g>
      );
    }

    return (
      <g onClick={handleClickAisle}>
        <title>{el.label || el.code}</title>
        {isMatched && (
          <rect
            x={el.x}
            y={el.y}
            width={el.width}
            height={el.height}
            fill="rgba(234, 179, 8, 0.14)"
            stroke="#eab308"
            strokeWidth="0.7"
            rx="2"
          />
        )}
        <line
          x1={cx}
          y1={el.y + 18}
          x2={cx}
          y2={el.y + el.height - 18}
          stroke={isDark ? "#475569" : "#94a3b8"}
          strokeOpacity="0.55"
          strokeWidth="0.8"
          strokeDasharray="4 4"
        />
        {/* Top Badge (for P, V, S) */}
        {el.zone !== "Z" && (
          <g transform={`translate(${cx - 6.5}, ${el.y + 10})`}>
            <rect x="0" y="0" width="13" height="12" rx="2" fill={badgeFill} stroke={badgeStroke} strokeWidth="0.7" />
            <text
              x="6.5"
              y="6"
              fill={textColor}
              fontSize="7"
              fontWeight="bold"
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily="monospace"
              className="select-none pointer-events-none"
            >
              {el.aisleNumber}
            </text>
            <polygon
              points={isUp ? "6.5,14 10.5,20 2.5,20" : "6.5,20 10.5,14 2.5,14"}
              fill="#ef4444"
            />
          </g>
        )}

        {/* Bottom Badge */}
        <g transform={`translate(${cx - 6.5}, ${el.zone === "Z" ? el.y + el.height + 4 : el.y + el.height - 24})`}>
          {el.subLabel && (
            <text
              x="6.5"
              y="-14"
              fill={isDark ? "#e2e8f0" : "#0f172a"}
              fontSize="7"
              fontWeight="bold"
              textAnchor="middle"
              fontFamily="sans-serif"
              className="select-none pointer-events-none"
            >
              {el.subLabel}
            </text>
          )}
          <polygon
            points={isUp ? "6.5,-8 10.5,-2 2.5,-2" : "6.5,-2 10.5,-8 2.5,-8"}
            fill="#ef4444"
          />
          <rect x="0" y="0" width="13" height="12" rx="2" fill={badgeFill} stroke={badgeStroke} strokeWidth="0.7" />
          <text
            x="6.5"
            y="6"
            fill={textColor}
            fontSize="7"
            fontWeight="bold"
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily="monospace"
            className="select-none pointer-events-none"
          >
            {el.aisleNumber}
          </text>
        </g>
      </g>
    );
  }

  if (el.type === "rack") {
    const layout = computeRackLayout(el);
    const {
      aisleCode,
      slotsCount,
      isThreeRow,
      isSingleSlot,
      currentStrokeWidth,
      currentRx,
      items,
    } = layout;

    const currentStroke = resolveStroke("#cbd5e1", "#475569");
    const isTransparent = el.fill === "none";
    const bayFill = isTransparent ? "transparent" : resolveFill("#f1f5f9", "#1e293b");
    const slotFill = isTransparent ? "transparent" : isDark ? "#0f172a" : "#ffffff";

    return (
      <g>
        {!isTransparent && el.fill && (
          <rect
            x={el.x}
            y={el.y}
            width={el.width}
            height={el.height}
            fill={bayFill}
            stroke="none"
            rx={currentRx}
          />
        )}

        {items.map((bay) => {
          const { bayNum, bIdx, header, slots } = bay;
          const isBaySelected = !isEditMode && selectedBay?.aisle === aisleCode && selectedBay?.bay === bayNum;
          const isBayMatched = isMatch(`${aisleCode}-${bayNum}`) || isMatch(String(bayNum));

          const hdrFill = isBaySelected
            ? "#0284c7"
            : isBayMatched
            ? "#eab308"
            : bayFill;
          const hdrStroke = isBaySelected
            ? "#0369a1"
            : isBayMatched
            ? "#ca8a04"
            : currentStroke;
          const hdrText = isBaySelected
            ? "#ffffff"
            : isBayMatched
            ? "#000000"
            : isDark
            ? "#38bdf8"
            : "#0369a1";

          return (
            <g key={`${el.id}_bay_${bayNum}_${bIdx}`}>
              <g
                className={isEditMode ? "" : "cursor-pointer transition-all hover:brightness-110"}
                onClick={(e) => {
                  if (!isEditMode) {
                    e.stopPropagation();
                    selectRackBay(el.aisleNumber || 1, bayNum, isSingleSlot ? "" : "A", el.zone || "P", {
                      levelsCount: el.levelsCount || 5,
                      slotsCount,
                      aisleCode,
                    });
                  }
                }}
              >
                <title>{header.title}</title>
                <rect
                  x={header.x}
                  y={header.y}
                  width={header.width}
                  height={header.height}
                  rx={currentRx}
                  fill={hdrFill}
                  stroke={hdrStroke}
                  strokeWidth={currentStrokeWidth}
                />
                <text
                  x={header.textX}
                  y={header.textY}
                  fill={hdrText}
                  fontSize={header.fontSize}
                  fontWeight="bold"
                  textAnchor="middle"
                  dominantBaseline="central"
                  transform={header.rotateDeg ? `rotate(${header.rotateDeg} ${header.textX} ${header.textY})` : undefined}
                  className="select-none font-mono tracking-tight pointer-events-none"
                >
                  {bayNum}
                </text>
              </g>

              {slots.map((slot) => {
                const isSlotActive = isThreeRow
                  ? isBaySelected && selectedBay?.selectedSlot === slot.letter && (selectedBay?.selectedLevel === slot.level || !selectedBay?.selectedLevel)
                  : isBaySelected && (selectedBay?.selectedSlot === slot.letter || (!selectedBay?.selectedSlot && slot.sIdx === 0));

                return (
                  <g
                    key={`${el.id}_bay_${bayNum}_${slot.key}`}
                    className={isEditMode ? "" : "cursor-pointer transition-all hover:brightness-110"}
                    onClick={(e) => {
                      if (!isEditMode) {
                        e.stopPropagation();
                        selectRackBay(el.aisleNumber || 1, bayNum, slot.letter, el.zone || "P", {
                          levelsCount: el.levelsCount || 5,
                          slotsCount,
                          level: slot.level,
                          aisleCode,
                        });
                      }
                    }}
                  >
                    <title>{slot.title}</title>
                    <rect
                      x={slot.x}
                      y={slot.y}
                      width={slot.width}
                      height={slot.height}
                      rx={currentRx}
                      fill={isSlotActive ? "#0284c7" : slotFill}
                      stroke={isSlotActive ? "#0369a1" : currentStroke}
                      strokeWidth={currentStrokeWidth}
                    />
                    <text
                      x={slot.textX}
                      y={slot.textY}
                      fill={isSlotActive ? "#ffffff" : isDark ? "#38bdf8" : "#0284c7"}
                      fontSize={slot.fontSize}
                      fontWeight="bold"
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform={slot.rotateDeg ? `rotate(${slot.rotateDeg} ${slot.textX} ${slot.textY})` : undefined}
                      className="select-none font-mono tracking-tight pointer-events-none"
                    >
                      {slot.letter}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}

        {/* Oznaka regala prikazuje se samo kad je selektovan u editoru ili kad ima showLabel */}
        {(el.showLabel || (isEditMode && isSelectedInEdit)) && el.label && (
          <text
            x={el.x + el.width / 2}
            y={el.y - 4}
            fill={isDark ? "#94a3b8" : "#475569"}
            fontSize="7.5"
            fontWeight="bold"
            textAnchor="middle"
            className="select-none font-mono tracking-tight pointer-events-none"
          >
            {el.label}
          </text>
        )}
      </g>
    );
  }

  // Fallback ("bay")
  return (
    <g>
      <rect
        x={el.x}
        y={el.y}
        width={el.width}
        height={el.height}
        fill={resolveFill("#fff2cc", "#1e293b")}
        stroke={resolveStroke("#d6b656", "#475569")}
        strokeWidth={el.strokeWidth !== undefined ? el.strokeWidth : 1}
        rx={el.rx || 0}
      />
      {el.label && (
        <text
          x={el.x + el.width / 2}
          y={el.y + el.height / 2 + 3}
          fill={isDark ? "#f8fafc" : "#0f172a"}
          fontSize="8.5"
          fontWeight="bold"
          textAnchor="middle"
        >
          {el.label}
        </text>
      )}
    </g>
  );
}
