/**
 * CAD-usklađeni regali i hodnici Zone P (Ambijent / Prehrana: P0–P16).
 * Svaka kolona je podijeljena u autentične blokove po broju polja (9, 4, 3, 2)
 * i bojama iz CAD nacrta (zelena 9-poljna prečka, žuti prolaz, plava 2/4-poljna).
 */

const START_Y = 114;
const TOTAL_H = 1030;
const SEG_H = TOTAL_H / 32; // ~32.1875px po stalaži

const TINTS = {
  standard: {
    fill: "#f8fafc",
    stroke: "#cbd5e1",
    darkFill: "#1e293b",
    darkStroke: "#475569",
  },
  green9: {
    fill: "#dcfce7",
    stroke: "#22c55e",
    darkFill: "rgba(34, 197, 94, 0.20)",
    darkStroke: "#16a34a",
  },
  passage: {
    fill: "#fef9c3",
    stroke: "#eab308",
    darkFill: "rgba(250, 204, 21, 0.25)",
    darkStroke: "#eab308",
  },
  blueSlot: {
    fill: "#e0f2fe",
    stroke: "#38bdf8",
    darkFill: "rgba(56, 189, 248, 0.20)",
    darkStroke: "#0284c7",
  },
  orangeSpecial: {
    fill: "#fed7aa",
    stroke: "#ea580c",
    darkFill: "rgba(234, 88, 12, 0.25)",
    darkStroke: "#ea580c",
  },
};

function makeRackBlock({
  id,
  aisleNum,
  rackNum,
  x,
  startIdx,
  endIdx,
  bays,
  slotsCount,
  flipped,
  tintKey = "standard",
  label,
}) {
  const count = endIdx - startIdx + 1;
  const tint = TINTS[tintKey] || TINTS.standard;
  return {
    id,
    type: "rack",
    zone: "P",
    label: label || `Hodnik P${aisleNum}`,
    aisle: `P${aisleNum}`,
    aisleNumber: aisleNum,
    rackNumber: rackNum,
    orientation: "vertical",
    flipped,
    baysCount: count,
    customBays: bays,
    levelsCount: 9,
    slotsCount,
    bayGap: 0.6,
    x: Math.round(x),
    y: Math.round(START_Y + startIdx * SEG_H),
    width: 18,
    height: Math.round(count * SEG_H),
    fill: tint.fill,
    stroke: tint.stroke,
    darkFill: tint.darkFill,
    darkStroke: tint.darkStroke,
    strokeWidth: 0.8,
    rx: 1,
  };
}

function buildStandardPColumn({ idPrefix, aisleNum, rackNum, x, fullBays, flipped, isWall0 = false, stopIdx = 31 }) {
  const blocks = [];
  // 0..5: 9 polja (zeleni)
  blocks.push(
    makeRackBlock({
      id: `${idPrefix}_top9`,
      aisleNum,
      rackNum,
      x,
      startIdx: 0,
      endIdx: 5,
      bays: fullBays.slice(0, 6),
      slotsCount: 9,
      flipped,
      tintKey: "green9",
      label: `P${aisleNum} (Prečka N2+N4)`,
    })
  );

  // 6: prolaz / 4 polja
  blocks.push(
    makeRackBlock({
      id: `${idPrefix}_pass1`,
      aisleNum,
      rackNum,
      x,
      startIdx: 6,
      endIdx: 6,
      bays: fullBays.slice(6, 7),
      slotsCount: 4,
      flipped,
      tintKey: isWall0 ? "blueSlot" : "passage",
      label: isWall0 ? `P${aisleNum} (4 polja)` : `P${aisleNum} (Prolaz N6+)`,
    })
  );

  // 7..15: 3 polja (standard)
  blocks.push(
    makeRackBlock({
      id: `${idPrefix}_mid1`,
      aisleNum,
      rackNum,
      x,
      startIdx: 7,
      endIdx: 15,
      bays: fullBays.slice(7, 16),
      slotsCount: 3,
      flipped,
      tintKey: "standard",
    })
  );

  // 16: 2 polja (plavi)
  blocks.push(
    makeRackBlock({
      id: `${idPrefix}_two`,
      aisleNum,
      rackNum,
      x,
      startIdx: 16,
      endIdx: 16,
      bays: fullBays.slice(16, 17),
      slotsCount: 2,
      flipped,
      tintKey: "blueSlot",
      label: `P${aisleNum} (2 polja)`,
    })
  );

  // 17: prolaz (žuti)
  blocks.push(
    makeRackBlock({
      id: `${idPrefix}_pass2`,
      aisleNum,
      rackNum,
      x,
      startIdx: 17,
      endIdx: 17,
      bays: fullBays.slice(17, 18),
      slotsCount: 4,
      flipped,
      tintKey: "passage",
      label: `P${aisleNum} (Prolaz N6+)`,
    })
  );

  // 18..stopIdx: 3 polja (standard)
  blocks.push(
    makeRackBlock({
      id: `${idPrefix}_bot`,
      aisleNum,
      rackNum,
      x,
      startIdx: 18,
      endIdx: stopIdx,
      bays: fullBays.slice(18, stopIdx + 1),
      slotsCount: 3,
      flipped,
      tintKey: "standard",
    })
  );

  return blocks;
}

export function buildCadZonePRacks() {
  const elements = [];

  const oddDesc = Array.from({ length: 32 }, (_, i) => 63 - i * 2); // 63..1
  const evenDesc = Array.from({ length: 32 }, (_, i) => 64 - i * 2); // 64..2
  const oddAsc = Array.from({ length: 32 }, (_, i) => 1 + i * 2); // 1..63
  const evenAsc = Array.from({ length: 32 }, (_, i) => 2 + i * 2); // 2..64

  // 1. Lijevi zidni regal (P0 -> okrenut udesno ka Hodniku 1, bay 1 izostavljen -> stopIdx=30)
  elements.push(
    ...buildStandardPColumn({
      idPrefix: "p_wall0",
      aisleNum: 1,
      rackNum: 0,
      x: 67,
      fullBays: oddDesc,
      flipped: true,
      isWall0: true,
      stopIdx: 30,
    })
  );

  // 2. Hodnici 1..16 i dvostruki regali
  for (let a = 1; a <= 16; a++) {
    const aisleCenter = 96 + (a - 1) * 58.85;
    const isUp = a % 2 === 1;

    // Bedž i linija hodnika
    elements.push({
      id: `aisle_p_${a}`,
      type: "aisle_badge",
      zone: "P",
      aisleNumber: a,
      code: `P${a}`,
      label: `Hodnik P${a}`,
      direction: isUp ? "up" : "down",
      x: Math.round(aisleCenter - 11),
      y: START_Y,
      width: 22,
      height: TOTAL_H,
      fill: "#f4ad48",
      stroke: "#d97706",
      textColor: "#000000",
    });

    if (a < 15) {
      const leftX = Math.round(aisleCenter + 11);
      const rightX = leftX + 19;

      // Lijeva polovina dvostrukog regala (okrenuta ulijevo ka hodniku a)
      elements.push(
        ...buildStandardPColumn({
          idPrefix: `p_a${a}_L`,
          aisleNum: a,
          rackNum: 1,
          x: leftX,
          fullBays: isUp ? evenDesc : oddAsc,
          flipped: false,
        })
      );

      // Desna polovina dvostrukog regala (okrenuta udesno ka hodniku a+1)
      elements.push(
        ...buildStandardPColumn({
          idPrefix: `p_a${a}_R`,
          aisleNum: a + 1,
          rackNum: 2,
          x: rightX,
          fullBays: isUp ? evenAsc : oddDesc,
          flipped: true,
        })
      );
    } else if (a === 15) {
      const leftX = Math.round(aisleCenter + 11);
      const rightX = leftX + 19;

      // H15 lijeva polovina (seg 64..12 -> stopIdx=26)
      // Top narandžasti (60..54, idx 2..5)
      elements.push(
        makeRackBlock({
          id: "p_a15_L_top",
          aisleNum: 15,
          rackNum: 1,
          x: leftX,
          startIdx: 2,
          endIdx: 5,
          bays: evenDesc.slice(2, 6),
          slotsCount: 3,
          flipped: false,
          tintKey: "orangeSpecial",
          label: "P15 (Specijalni blok)",
        }),
        makeRackBlock({
          id: "p_a15_L_pass1",
          aisleNum: 15,
          rackNum: 1,
          x: leftX,
          startIdx: 6,
          endIdx: 6,
          bays: [52],
          slotsCount: 4,
          flipped: false,
          tintKey: "passage",
        }),
        makeRackBlock({
          id: "p_a15_L_mid",
          aisleNum: 15,
          rackNum: 1,
          x: leftX,
          startIdx: 7,
          endIdx: 15,
          bays: evenDesc.slice(7, 16),
          slotsCount: 3,
          flipped: false,
          tintKey: "standard",
        }),
        makeRackBlock({
          id: "p_a15_L_two",
          aisleNum: 15,
          rackNum: 1,
          x: leftX,
          startIdx: 16,
          endIdx: 16,
          bays: [32],
          slotsCount: 2,
          flipped: false,
          tintKey: "blueSlot",
        }),
        makeRackBlock({
          id: "p_a15_L_pass2",
          aisleNum: 15,
          rackNum: 1,
          x: leftX,
          startIdx: 17,
          endIdx: 17,
          bays: [30],
          slotsCount: 4,
          flipped: false,
          tintKey: "passage",
        }),
        makeRackBlock({
          id: "p_a15_L_bot",
          aisleNum: 15,
          rackNum: 1,
          x: leftX,
          startIdx: 18,
          endIdx: 26,
          bays: evenDesc.slice(18, 27),
          slotsCount: 3,
          flipped: false,
          tintKey: "standard",
        })
      );

      // H15 desna polovina (okrenuta ka H16: 5..53 -> idx 2..26)
      elements.push(
        makeRackBlock({
          id: "p_a15_R_top",
          aisleNum: 16,
          rackNum: 1,
          x: rightX,
          startIdx: 2,
          endIdx: 5,
          bays: oddAsc.slice(2, 6),
          slotsCount: 3,
          flipped: true,
          tintKey: "orangeSpecial",
          label: "P16 (Specijalni blok)",
        }),
        makeRackBlock({
          id: "p_a15_R_pass1",
          aisleNum: 16,
          rackNum: 1,
          x: rightX,
          startIdx: 6,
          endIdx: 6,
          bays: [13],
          slotsCount: 4,
          flipped: true,
          tintKey: "passage",
        }),
        makeRackBlock({
          id: "p_a15_R_mid",
          aisleNum: 16,
          rackNum: 1,
          x: rightX,
          startIdx: 7,
          endIdx: 15,
          bays: oddAsc.slice(7, 16),
          slotsCount: 3,
          flipped: true,
          tintKey: "standard",
        }),
        makeRackBlock({
          id: "p_a15_R_two",
          aisleNum: 16,
          rackNum: 1,
          x: rightX,
          startIdx: 16,
          endIdx: 16,
          bays: [33],
          slotsCount: 2,
          flipped: true,
          tintKey: "blueSlot",
        }),
        makeRackBlock({
          id: "p_a15_R_pass2",
          aisleNum: 16,
          rackNum: 1,
          x: rightX,
          startIdx: 17,
          endIdx: 17,
          bays: [35],
          slotsCount: 4,
          flipped: true,
          tintKey: "passage",
        }),
        makeRackBlock({
          id: "p_a15_R_bot",
          aisleNum: 16,
          rackNum: 1,
          x: rightX,
          startIdx: 18,
          endIdx: 26,
          bays: oddAsc.slice(18, 27),
          slotsCount: 3,
          flipped: true,
          tintKey: "standard",
        })
      );
    } else if (a === 16) {
      // Zidni regal desno od H16 (okrenut ulijevo ka P16)
      const wallRightX = Math.round(aisleCenter + 11);
      elements.push(
        makeRackBlock({
          id: "p_wall16_top",
          aisleNum: 16,
          rackNum: 2,
          x: wallRightX,
          startIdx: 2,
          endIdx: 5,
          bays: evenAsc.slice(2, 6),
          slotsCount: 3,
          flipped: false,
          tintKey: "orangeSpecial",
          label: "Zidni Regal P16",
        }),
        makeRackBlock({
          id: "p_wall16_pass1",
          aisleNum: 16,
          rackNum: 2,
          x: wallRightX,
          startIdx: 6,
          endIdx: 6,
          bays: [14],
          slotsCount: 4,
          flipped: false,
          tintKey: "passage",
        }),
        makeRackBlock({
          id: "p_wall16_mid",
          aisleNum: 16,
          rackNum: 2,
          x: wallRightX,
          startIdx: 7,
          endIdx: 15,
          bays: evenAsc.slice(7, 16),
          slotsCount: 3,
          flipped: false,
          tintKey: "standard",
        }),
        makeRackBlock({
          id: "p_wall16_two",
          aisleNum: 16,
          rackNum: 2,
          x: wallRightX,
          startIdx: 16,
          endIdx: 16,
          bays: [34],
          slotsCount: 2,
          flipped: false,
          tintKey: "blueSlot",
        }),
        makeRackBlock({
          id: "p_wall16_pass2",
          aisleNum: 16,
          rackNum: 2,
          x: wallRightX,
          startIdx: 17,
          endIdx: 17,
          bays: [36],
          slotsCount: 4,
          flipped: false,
          tintKey: "passage",
        }),
        makeRackBlock({
          id: "p_wall16_bot",
          aisleNum: 16,
          rackNum: 2,
          x: wallRightX,
          startIdx: 18,
          endIdx: 26,
          bays: evenAsc.slice(18, 27),
          slotsCount: 3,
          flipped: false,
          tintKey: "standard",
        })
      );
    }
  }

  return elements;
}
