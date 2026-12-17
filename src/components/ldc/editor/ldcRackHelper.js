/**
 * LDC Rack Geometry & Numbering Helper
 * Računa listu brojeva polja (bays), njihove koordinate, dimenzije i nivoe za skladišne regale.
 */

export function getRackBays(element) {
  if (!element) return [];
  if (Array.isArray(element.customBays) && element.customBays.length > 0) {
    return element.customBays;
  }
  const count = Math.max(1, parseInt(element.baysCount, 10) || 8);
  const scheme = element.numberingScheme || (element.orientation === "horizontal" ? "seq_asc" : "even_desc");
  const bays = [];

  for (let i = 0; i < count; i++) {
    let num = i + 1;
    if (scheme === "even_desc") {
      num = (count - i) * 2;
    } else if (scheme === "even_asc") {
      num = (i + 1) * 2;
    } else if (scheme === "odd_desc") {
      num = (count - i) * 2 - 1;
    } else if (scheme === "odd_asc") {
      num = (i + 1) * 2 - 1;
    } else if (scheme === "seq_desc") {
      num = count - i;
    } else if (scheme === "seq_asc") {
      num = i + 1;
    } else if (element.startNumber !== undefined && element.step !== undefined) {
      num = element.startNumber + i * element.step;
    }
    bays.push(num);
  }
  return bays;
}

export function getRackBayGeometry(element, index) {
  const count = Math.max(1, parseInt(element.baysCount, 10) || 8);
  const isHoriz = element.orientation === "horizontal";

  if (isHoriz) {
    const bayWidth = element.width / count;
    return {
      x: element.x + index * bayWidth,
      y: element.y,
      width: bayWidth,
      height: element.height,
    };
  } else {
    const bayHeight = element.height / count;
    return {
      x: element.x,
      y: element.y + index * bayHeight,
      width: element.width,
      height: bayHeight,
    };
  }
}

/**
 * Računa kompletnu geometriju svih stalaža (bays) i polja (slots) za dati regal.
 * Za uspravne regale (orientation !== "horizontal"):
 * - Standard (!flipped): zaglavlje s lijeve strane (-90°), polja (A, B, C...) s desne odozdo prema gore (-90°).
 * - Kontra rafa (flipped): zaglavlje s desne strane (+90°), polja (A, B, C...) s lijeve odozgo prema dolje (+90°).
 */
export function computeRackLayout(el) {
  const bays = getRackBays(el);
  const isVertical = el.orientation !== "horizontal";
  const isFlipped = Boolean(el.flipped);
  const count = bays.length;
  const aisleCode = el.aisle || `P${el.aisleNumber || 1}`;
  const rawSlotsCount = parseInt(el.slotsCount, 10);
  const slotsCount = isNaN(rawSlotsCount) ? 3 : Math.max(1, Math.min(14, rawSlotsCount));
  const isThreeRow = slotsCount === 9 || slotsCount === 12 || slotsCount === 14;
  const isSingleSlot = slotsCount === 1;

  const currentStrokeWidth = el.strokeWidth !== undefined ? Number(el.strokeWidth) : 1;
  const currentRx = el.rx !== undefined ? Number(el.rx) : 1;
  const bayGap = el.bayGap !== undefined ? Number(el.bayGap) : (count > 1 ? 1.0 : 0);
  const availW = isVertical ? el.width : Math.max(10, el.width - (count - 1) * bayGap);
  const availH = isVertical ? Math.max(10, el.height - (count - 1) * bayGap) : el.height;
  const bayW = isVertical ? el.width : availW / count;
  const bayH = isVertical ? availH / count : el.height;
  const halfSw = Math.min(bayW * 0.15, bayH * 0.15, currentStrokeWidth / 2);
  const rowGap = Math.max(0.8, currentStrokeWidth * 0.3);
  const rotateDeg = isVertical ? (isFlipped ? 90 : -90) : 0;

  const items = bays.map((bayNum, bIdx) => {
    const bayX = isVertical ? el.x : el.x + bIdx * (bayW + bayGap);
    const bayY = isVertical ? el.y + bIdx * (bayH + bayGap) : el.y;

    if (isSingleSlot) {
      return {
        bayNum,
        bIdx,
        bayX,
        bayY,
        bayW,
        bayH,
        header: {
          x: bayX + halfSw,
          y: bayY + halfSw,
          width: Math.max(2, bayW - halfSw * 2),
          height: Math.max(2, bayH - halfSw * 2),
          textX: bayX + bayW / 2,
          textY: bayY + bayH / 2,
          fontSize: Math.max(6, Math.min(14, Math.round(Math.min(bayW * 0.5, bayH * 0.55)))),
          rotateDeg,
          title: `${el.label || "Stalaža"} ${bayNum} (1 polje / paletno mjesto, ${el.levelsCount || 5} nivoa)`,
        },
        slots: [],
      };
    }

    if (isThreeRow) {
      const isFourPlusEight = slotsCount === 12 || slotsCount === 14;
      const row2Letters = isFourPlusEight
        ? ["A", "B", "C", "D", "E", "F", "G", "H"]
        : ["A", "B", "C", "D", "E", "F"];
      const row3Letters = isFourPlusEight ? ["A", "B", "C", "D"] : ["A", "B", "C"];
      const headerTitle = `${el.label || "Stalaža"} ${bayNum} (${isFourPlusEight ? "12 polja: 8 gornja + 4 donja" : "9 polja: 6 gornja + 3 donja"}, 2 komisione visine, ${el.levelsCount || 5} nivoa)`;

      if (isVertical) {
        const availTotalW = Math.max(16, bayW - 2 * rowGap);
        const c1W = Math.max(7, Math.round(availTotalW * 0.30));
        const remW = availTotalW - c1W;
        const c2W = Math.round(remW * 0.5);
        const c3W = remW - c2W;
        const c1X = isFlipped ? bayX + c3W + rowGap + c2W + rowGap : bayX;
        const c2X = isFlipped ? bayX + c3W + rowGap : bayX + c1W + rowGap;
        const c3X = isFlipped ? bayX : c2X + c2W + rowGap;

        const slots = [];
        const addVerticalColSlots = (letters, colX, colW, level, levelLabel) => {
          const n = letters.length;
          const slotGap = n > 1 ? Math.max(0.8, currentStrokeWidth * 0.3) : 0;
          const slotH = (bayH - (n - 1) * slotGap) / n;
          letters.forEach((letter, sIdx) => {
            const posIdx = isFlipped ? sIdx : (n - 1 - sIdx);
            const slotY = bayY + posIdx * (slotH + slotGap);
            slots.push({
              key: `r${level === 2 ? 2 : 3}_${letter}`,
              level,
              letter,
              sIdx,
              x: colX + halfSw,
              y: slotY + halfSw,
              width: Math.max(1.5, colW - halfSw * 2),
              height: Math.max(1.5, slotH - halfSw * 2),
              textX: colX + colW / 2,
              textY: slotY + slotH / 2,
              fontSize: Math.max(4.5, Math.min(8.5, Math.round(Math.min(slotH * 0.7, colW * 0.72) * 2) / 2)),
              rotateDeg,
              title: `${el.label || "Stalaža"} ${bayNum}, Polje ${letter} (${levelLabel})`,
            });
          });
        };

        addVerticalColSlots(row2Letters, c2X, c2W, 2, "Nivo 2 - Gornja Komisiona Horizontala");
        addVerticalColSlots(row3Letters, c3X, c3W, 1, "Nivo 1 - Donja Komisiona Horizontala");

        return {
          bayNum,
          bIdx,
          bayX,
          bayY,
          bayW,
          bayH,
          header: {
            x: c1X + halfSw,
            y: bayY + halfSw,
            width: Math.max(2, c1W - halfSw * 2),
            height: Math.max(2, bayH - halfSw * 2),
            textX: c1X + c1W / 2,
            textY: bayY + bayH / 2,
            fontSize: Math.max(6, Math.min(10, Math.round(Math.min(c1W * 0.72, bayH * 0.65)))),
            rotateDeg,
            title: headerTitle,
          },
          slots,
        };
      }

      const availTotalH = Math.max(16, bayH - 2 * rowGap);
      const r1H = Math.max(7, Math.round(availTotalH * 0.30));
      const remH = availTotalH - r1H;
      const r2H = Math.round(remH * 0.5);
      const r3H = remH - r2H;
      const r1Y = isFlipped ? bayY + r3H + rowGap + r2H + rowGap : bayY;
      const r2Y = isFlipped ? bayY + r3H + rowGap : bayY + r1H + rowGap;
      const r3Y = isFlipped ? bayY : r2Y + r2H + rowGap;

      const slots = [];
      const addHorizRowSlots = (letters, rowY, rowH, level, levelLabel) => {
        const n = letters.length;
        const slotGap = n > 1 ? Math.max(0.8, currentStrokeWidth * 0.3) : 0;
        const slotW = (bayW - (n - 1) * slotGap) / n;
        letters.forEach((letter, sIdx) => {
          const slotX = bayX + sIdx * (slotW + slotGap);
          slots.push({
            key: `r${level === 2 ? 2 : 3}_${letter}`,
            level,
            letter,
            sIdx,
            x: slotX + halfSw,
            y: rowY + halfSw,
            width: Math.max(1.5, slotW - halfSw * 2),
            height: Math.max(1.5, rowH - halfSw * 2),
            textX: slotX + slotW / 2,
            textY: rowY + rowH / 2,
            fontSize: Math.max(5, Math.min(8.5, Math.round(Math.min(slotW * 0.7, rowH * 0.72)))),
            rotateDeg: 0,
            title: `${el.label || "Stalaža"} ${bayNum}, Polje ${letter} (${levelLabel})`,
          });
        });
      };

      addHorizRowSlots(row2Letters, r2Y, r2H, 2, "Nivo 2 - Gornja Komisiona Horizontala");
      addHorizRowSlots(row3Letters, r3Y, r3H, 1, "Nivo 1 - Donja Komisiona Horizontala");

      return {
        bayNum,
        bIdx,
        bayX,
        bayY,
        bayW,
        bayH,
        header: {
          x: bayX + halfSw,
          y: r1Y + halfSw,
          width: Math.max(2, bayW - halfSw * 2),
          height: Math.max(2, r1H - halfSw * 2),
          textX: bayX + bayW / 2,
          textY: r1Y + r1H / 2,
          fontSize: Math.max(6.5, Math.min(10, Math.round(r1H * 0.72))),
          rotateDeg: 0,
          title: headerTitle,
        },
        slots,
      };
    }

    // Standard 2-dijelni prikaz (Zaglavlje + Polja A, B, C...)
    const slotLetters = ["A", "B", "C", "D", "E", "F", "G", "H"].slice(0, slotsCount);
    const headerTitle = `${el.label || "Stalaža"} ${bayNum} (${slotsCount} polja: ${slotLetters.join(", ")}, ${el.levelsCount || 5} nivoa)`;

    if (isVertical) {
      const availTotalW = Math.max(14, bayW - rowGap);
      const headerW = Math.max(8, Math.round(availTotalW * 0.38));
      const slotsW = availTotalW - headerW;
      const headerX = isFlipped ? bayX + slotsW + rowGap : bayX;
      const slotsX = isFlipped ? bayX : bayX + headerW + rowGap;

      const slotGap = slotLetters.length > 1 ? Math.max(0.8, currentStrokeWidth * 0.3) : 0;
      const availSlotsH = Math.max(2, bayH - (slotLetters.length - 1) * slotGap);
      const slotH = availSlotsH / slotLetters.length;

      const slots = slotLetters.map((letter, sIdx) => {
        const posIdx = isFlipped ? sIdx : (slotLetters.length - 1 - sIdx);
        const slotY = bayY + posIdx * (slotH + slotGap);
        return {
          key: `slot_${letter}`,
          level: 1,
          letter,
          sIdx,
          x: slotsX + halfSw,
          y: slotY + halfSw,
          width: Math.max(1.5, slotsW - halfSw * 2),
          height: Math.max(1.5, slotH - halfSw * 2),
          textX: slotsX + slotsW / 2,
          textY: slotY + slotH / 2,
          fontSize: Math.max(4.5, Math.min(10, Math.round(Math.min(slotH * 0.65, slotsW * 0.72) * 2) / 2)),
          rotateDeg,
          title: `${el.label || "Stalaža"} ${bayNum}, Polje ${letter} (${el.levelsCount || 5} nivoa)`,
        };
      });

      return {
        bayNum,
        bIdx,
        bayX,
        bayY,
        bayW,
        bayH,
        header: {
          x: headerX + halfSw,
          y: bayY + halfSw,
          width: Math.max(2, headerW - halfSw * 2),
          height: Math.max(2, bayH - halfSw * 2),
          textX: headerX + headerW / 2,
          textY: bayY + bayH / 2,
          fontSize: Math.max(6, Math.min(11, Math.round(Math.min(headerW * 0.72, bayH * 0.65)))),
          rotateDeg,
          title: headerTitle,
        },
        slots,
      };
    }

    const availTotalH = Math.max(14, bayH - rowGap);
    const headerH = Math.max(8, Math.round(availTotalH * 0.38));
    const slotsH = availTotalH - headerH;
    const headerY = isFlipped ? bayY + slotsH + rowGap : bayY;
    const slotsY = isFlipped ? bayY : bayY + headerH + rowGap;

    const slotGap = slotLetters.length > 1 ? Math.max(0.8, currentStrokeWidth * 0.3) : 0;
    const availSlotsW = Math.max(2, bayW - (slotLetters.length - 1) * slotGap);
    const slotW = availSlotsW / slotLetters.length;

    const slots = slotLetters.map((letter, sIdx) => {
      const slotX = bayX + sIdx * (slotW + slotGap);
      return {
        key: `slot_${letter}`,
        level: 1,
        letter,
        sIdx,
        x: slotX + halfSw,
        y: slotsY + halfSw,
        width: Math.max(1.5, slotW - halfSw * 2),
        height: Math.max(1.5, slotsH - halfSw * 2),
        textX: slotX + slotW / 2,
        textY: slotsY + slotsH / 2,
        fontSize: Math.max(6, Math.min(10, Math.round(Math.min(slotW * 0.65, slotsH * 0.72)))),
        rotateDeg: 0,
        title: `${el.label || "Stalaža"} ${bayNum}, Polje ${letter} (${el.levelsCount || 5} nivoa)`,
      };
    });

    return {
      bayNum,
      bIdx,
      bayX,
      bayY,
      bayW,
      bayH,
      header: {
        x: bayX + halfSw,
        y: headerY + halfSw,
        width: Math.max(2, bayW - halfSw * 2),
        height: Math.max(2, headerH - halfSw * 2),
        textX: bayX + bayW / 2,
        textY: headerY + headerH / 2,
        fontSize: Math.max(7, Math.min(11, Math.round(headerH * 0.72))),
        rotateDeg: 0,
        title: headerTitle,
      },
      slots,
    };
  });

  return {
    bays,
    aisleCode,
    isVertical,
    slotsCount,
    isThreeRow,
    isSingleSlot,
    currentStrokeWidth,
    currentRx,
    items,
  };
}

/**
 * Računa ažurirana svojstva za buffer / X-Dock paletnu mrežu (redovi × kolone = kapacitet).
 */
export function computeBufferGridPatch(el, nextRows, nextCols, options = {}) {
  const rows = Math.max(1, Math.min(50, parseInt(nextRows, 10) || 1));
  const cols = Math.max(1, Math.min(30, parseInt(nextCols, 10) || 1));
  const oldRows = Math.max(1, parseInt(el?.rows, 10) || 5);
  const oldCols = Math.max(1, parseInt(el?.cols, 10) || 1);

  let width = el?.width ?? cols * 12;
  let height = el?.height ?? rows * 12;

  if (options.cellSize && options.cellSize > 0) {
    width = Math.max(8, Math.round(cols * options.cellSize));
    height = Math.max(8, Math.round(rows * options.cellSize));
  } else if (options.autoResize) {
    const cellW = Math.max(4, width / oldCols);
    const cellH = Math.max(4, height / oldRows);
    width = Math.max(8, Math.round(cols * cellW));
    height = Math.max(8, Math.round(rows * cellH));
  }

  return {
    rows,
    cols,
    capacity: rows * cols,
    width,
    height,
  };
}
