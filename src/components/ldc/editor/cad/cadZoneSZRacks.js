/**
 * CAD-usklađeni regali i hodnici Zona S (Svježi program: S1–S12)
 * i Zona Z (Hladnjača -27°C: Z1–Z11).
 */

const S_TINTS = {
  standard: { fill: "#f8fafc", stroke: "#cbd5e1", darkFill: "#1e293b", darkStroke: "#475569" },
  green9: { fill: "#dcfce7", stroke: "#22c55e", darkFill: "rgba(34, 197, 94, 0.20)", darkStroke: "#16a34a" },
  blueSlot: { fill: "#e0f2fe", stroke: "#38bdf8", darkFill: "rgba(56, 189, 248, 0.20)", darkStroke: "#0284c7" },
  amberTop: { fill: "#fef3c7", stroke: "#f59e0b", darkFill: "rgba(245, 158, 11, 0.22)", darkStroke: "#d97706" },
};

const Z_TINTS = {
  peach4: { fill: "#ffedd5", stroke: "#f97316", darkFill: "rgba(249, 115, 22, 0.22)", darkStroke: "#ea580c" },
  standard3: { fill: "#f8fafc", stroke: "#cbd5e1", darkFill: "#1e293b", darkStroke: "#475569" },
  passage: { fill: "#fef9c3", stroke: "#eab308", darkFill: "rgba(250, 204, 21, 0.25)", darkStroke: "#eab308" },
  blueSlot: { fill: "#e0f2fe", stroke: "#38bdf8", darkFill: "rgba(56, 189, 248, 0.20)", darkStroke: "#0284c7" },
};

function makeRack({
  id,
  zone,
  aisleNum,
  rackNum = 1,
  orientation = "vertical",
  flipped = false,
  bays,
  slotsCount = 3,
  levelsCount = 5,
  x,
  y,
  width,
  height,
  tint = Z_TINTS.standard3,
  label,
}) {
  const resolvedTint = tint || Z_TINTS.standard3;
  return {
    id,
    type: "rack",
    zone,
    label: label || `Hodnik ${zone}${aisleNum}`,
    aisle: `${zone}${aisleNum}`,
    aisleNumber: aisleNum,
    rackNumber: rackNum,
    orientation,
    flipped,
    baysCount: bays.length,
    customBays: bays,
    levelsCount,
    slotsCount,
    bayGap: 0.6,
    x: Math.round(x),
    y: Math.round(y),
    width: Math.round(width),
    height: Math.round(height),
    fill: resolvedTint.fill,
    stroke: resolvedTint.stroke,
    darkFill: resolvedTint.darkFill,
    darkStroke: resolvedTint.darkStroke,
    strokeWidth: 0.8,
    rx: 1,
  };
}

export function buildCadZoneSZRacks() {
  const elements = [];

  // =========================================================================
  // 1. ZONA S (SVJEŽI PROGRAM / MESO: S1–S12, y = 730..1180)
  // =========================================================================
  const S_TOP_Y = 730;
  const S_TOT_H = 450;
  const S_BAY_H = S_TOT_H / 14; // ~32.14px

  const sEvenDesc = Array.from({ length: 14 }, (_, i) => 28 - i * 2); // 28..2
  const sEvenAsc = Array.from({ length: 14 }, (_, i) => 2 + i * 2); // 2..28
  const sOddDesc = Array.from({ length: 14 }, (_, i) => 27 - i * 2); // 27..1
  const sOddAsc = Array.from({ length: 14 }, (_, i) => 1 + i * 2); // 1..27

  const sAisles = [
    { num: 1, x: 1326, dir: "up" },
    { num: 2, x: 1385, dir: "down" },
    { num: 3, x: 1444, dir: "up" },
    { num: 4, x: 1502, dir: "down" },
    { num: 5, x: 1561, dir: "up" },
    { num: 6, x: 1620, dir: "down" },
    { num: 7, x: 1679, dir: "up" },
    { num: 8, x: 1737, dir: "down" },
    { num: 9, x: 1802, dir: "up" },
    { num: 10, x: 1860, dir: "down" },
    { num: 11, x: 1919, dir: "up" },
    { num: 12, x: 1978, dir: "down" },
  ];

  sAisles.forEach((sa) => {
    elements.push({
      id: `aisle_s_${sa.num}`,
      type: "aisle_badge",
      zone: "S",
      aisleNumber: sa.num,
      code: `S${sa.num}`,
      label: `Hodnik S${sa.num}`,
      direction: sa.dir,
      x: sa.x - 10,
      y: S_TOP_Y,
      width: 20,
      height: S_TOT_H,
      fill: "#2563eb",
      stroke: "#1d4ed8",
      textColor: "#ffffff",
    });
  });

  // Lijevi zidni regal S1 (ispod Step/Lifta: y=794..1180, 12 polja 25..3)
  elements.push(
    makeRack({
      id: "s_wall_left",
      zone: "S",
      aisleNum: 1,
      rackNum: 0,
      flipped: true,
      bays: [25, 23, 21, 19, 17, 15, 13, 11, 9, 7, 5, 3],
      slotsCount: 3,
      x: 1296,
      y: Math.round(S_TOP_Y + 2 * S_BAY_H),
      width: 18,
      height: Math.round(12 * S_BAY_H),
      tint: S_TINTS.standard,
      label: "Zidni Regal S1",
    })
  );

  // S1/S2 dvostruki blok (ispod Lifta, počinje na index 2 -> y=794..1180)
  elements.push(
    makeRack({
      id: "s_1_2_L",
      zone: "S",
      aisleNum: 1,
      rackNum: 1,
      flipped: false,
      bays: [24, 22, 20, 18, 16, 14, 12, 10, 8, 6, 4, 2],
      slotsCount: 3,
      x: 1337,
      y: Math.round(S_TOP_Y + 2 * S_BAY_H),
      width: 18,
      height: Math.round(12 * S_BAY_H),
      tint: S_TINTS.standard,
    }),
    makeRack({
      id: "s_1_2_R",
      zone: "S",
      aisleNum: 2,
      rackNum: 1,
      flipped: true,
      bays: [6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28],
      slotsCount: 3,
      x: 1356,
      y: Math.round(S_TOP_Y + 2 * S_BAY_H),
      width: 18,
      height: Math.round(12 * S_BAY_H),
      tint: S_TINTS.standard,
    })
  );

  // S2/S3, S3/S4, S4/S5, S5/S6 (standard 14-bay double racks)
  const addFullSDouble = ({ idBase, leftAisle, rightAisle, leftX, leftBays, rightBays, leftSlots = 3, rightSlots = 3 }) => {
    elements.push(
      makeRack({
        id: `${idBase}_L`,
        zone: "S",
        aisleNum: leftAisle,
        rackNum: 1,
        flipped: false,
        bays: leftBays,
        slotsCount: leftSlots,
        x: leftX,
        y: S_TOP_Y,
        width: 18,
        height: S_TOT_H,
        tint: leftSlots === 9 ? S_TINTS.green9 : S_TINTS.standard,
      }),
      makeRack({
        id: `${idBase}_R`,
        zone: "S",
        aisleNum: rightAisle,
        rackNum: 2,
        flipped: true,
        bays: rightBays,
        slotsCount: rightSlots,
        x: leftX + 19,
        y: S_TOP_Y,
        width: 18,
        height: S_TOT_H,
        tint: rightSlots === 9 ? S_TINTS.green9 : S_TINTS.standard,
      })
    );
  };

  addFullSDouble({ idBase: "s_2_3", leftAisle: 2, rightAisle: 3, leftX: 1396, leftBays: sOddAsc, rightBays: sOddDesc });
  addFullSDouble({ idBase: "s_3_4", leftAisle: 3, rightAisle: 4, leftX: 1455, leftBays: sEvenDesc, rightBays: sEvenAsc });
  addFullSDouble({ idBase: "s_4_5", leftAisle: 4, rightAisle: 5, leftX: 1513, leftBays: sOddAsc, rightBays: sOddDesc });
  addFullSDouble({ idBase: "s_5_6", leftAisle: 5, rightAisle: 6, leftX: 1572, leftBays: sEvenDesc, rightBays: sEvenAsc });

  // S6/S7 (lijevo 3 polja, desno zeleni 9 polja)
  addFullSDouble({
    idBase: "s_6_7",
    leftAisle: 6,
    rightAisle: 7,
    leftX: 1631,
    leftBays: sOddAsc,
    rightBays: sOddDesc,
    leftSlots: 3,
    rightSlots: 9,
  });

  // S7/S8 (lijevo 3 polja, desno zeleni 9 polja)
  addFullSDouble({
    idBase: "s_7_8",
    leftAisle: 7,
    rightAisle: 8,
    leftX: 1690,
    leftBays: sEvenDesc,
    rightBays: sEvenAsc,
    leftSlots: 3,
    rightSlots: 9,
  });

  // Ostrvo oko nosivog zida između S8 i S9 (y=762..1180, 13 polja)
  elements.push(
    makeRack({
      id: "s_8_pillar_L",
      zone: "S",
      aisleNum: 8,
      rackNum: 2,
      flipped: false,
      bays: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25],
      slotsCount: 9,
      x: 1748,
      y: Math.round(S_TOP_Y + S_BAY_H),
      width: 18,
      height: Math.round(13 * S_BAY_H),
      tint: S_TINTS.green9,
      label: "S8 (9 polja)",
    }),
    makeRack({
      id: "s_9_pillar_R",
      zone: "S",
      aisleNum: 9,
      rackNum: 0,
      flipped: true,
      bays: [27, 25, 23, 21, 19, 17, 15, 13, 11, 9, 7, 5, 3],
      slotsCount: 3,
      x: 1772,
      y: Math.round(S_TOP_Y + S_BAY_H),
      width: 18,
      height: Math.round(13 * S_BAY_H),
      tint: S_TINTS.standard,
      label: "S9 (3 polja)",
    })
  );

  // S9/S10, S10/S11, S11/S12
  addFullSDouble({ idBase: "s_9_10", leftAisle: 9, rightAisle: 10, leftX: 1813, leftBays: sEvenDesc, rightBays: sEvenAsc });
  addFullSDouble({
    idBase: "s_10_11",
    leftAisle: 10,
    rightAisle: 11,
    leftX: 1872,
    leftBays: sOddAsc,
    rightBays: sOddDesc,
    leftSlots: 3,
    rightSlots: 9,
  });
  addFullSDouble({
    idBase: "s_11_12",
    leftAisle: 11,
    rightAisle: 12,
    leftX: 1931,
    leftBays: sEvenDesc,
    rightBays: sEvenAsc,
    leftSlots: 3,
    rightSlots: 9,
  });

  // Istočni zidni regal Zone S (desno od S12, y=716..1198, 16 polja, zeleni 9 polja)
  elements.push(
    makeRack({
      id: "s_wall_right",
      zone: "S",
      aisleNum: 12,
      rackNum: 3,
      flipped: false,
      bays: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31],
      slotsCount: 9,
      x: 1990,
      y: 716,
      width: 18,
      height: 482,
      tint: S_TINTS.green9,
      label: "Istočni Zidni Regal S12 (9 polja)",
    })
  );

  // =========================================================================
  // 2. ZONA Z (HLADNJAČA -27°C: Z1–Z11, y = 717..1222)
  // =========================================================================
  const Z_TOP_Y = 717;
  const Z_VERT_H = 420; // 717..1137

  // Lijevi zidni regal Zone Z (okrenut udesno ka Z1: 31..1, 16 polja, 3 polja)
  elements.push(
    makeRack({
      id: "z_wall_left",
      zone: "Z",
      aisleNum: 1,
      rackNum: 0,
      flipped: true,
      bays: [31, 29, 27, 25, 23, 21, 19, 17, 15, 13, 11, 9, 7, 5, 3, 1],
      slotsCount: 3,
      x: 2014,
      y: Z_TOP_Y,
      width: 18,
      height: 476,
      tint: Z_TINTS.standard3,
      label: "Zapadni Zidni Regal Z1",
    })
  );

  // Hodnici Z1–Z10 (ljubičasti bedževi)
  const zAisles = [
    { num: 1, x: 2048, dir: "up", w: 28, subLabel: "3,4m" },
    { num: 2, x: 2099, dir: "up", w: 12 },
    { num: 3, x: 2135, dir: "up", w: 12 },
    { num: 4, x: 2188, dir: "up", w: 28, subLabel: "3,24m" },
    { num: 5, x: 2241, dir: "up", w: 12 },
    { num: 6, x: 2275, dir: "up", w: 12 },
    { num: 7, x: 2314, dir: "up", w: 12 },
    { num: 8, x: 2363, dir: "up", w: 28, subLabel: "3,84m" },
    { num: 9, x: 2417, dir: "up", w: 12 },
    { num: 10, x: 2440, dir: "up", w: 12 },
  ];

  zAisles.forEach((za) => {
    elements.push({
      id: `aisle_z_${za.num}`,
      type: "aisle_badge",
      zone: "Z",
      aisleNumber: za.num,
      code: `Z${za.num}`,
      label: za.subLabel ? `Hodnik Z${za.num} (${za.subLabel})` : `Hodnik Z${za.num}`,
      subLabel: za.subLabel,
      direction: za.dir,
      x: Math.round(za.x - za.w / 2),
      y: Z_TOP_Y,
      width: za.w,
      height: Z_VERT_H,
      fill: "#9333ea",
      stroke: "#7e22ce",
      textColor: "#ffffff",
    });
  });

  const zPeachBaysEven = [20, 18, 16, 14, 12, 10, 8, 6, 4, 2];
  const zPeachBaysOdd = [19, 17, 15, 13, 11, 9, 7, 5, 3, 1];

  // Blokovi sa 4 polja (boja breskve) u Zoni Z
  [
    { id: "z_r1", aisle: 1, x: 2066, bays: zPeachBaysEven, flipped: false },
    { id: "z_r2", aisle: 2, x: 2106, bays: zPeachBaysOdd, flipped: false },
    { id: "z_r4", aisle: 4, x: 2208, bays: zPeachBaysEven, flipped: false },
    { id: "z_r5", aisle: 5, x: 2248, bays: zPeachBaysOdd, flipped: false },
    { id: "z_r6", aisle: 6, x: 2282, bays: zPeachBaysEven, flipped: false },
    { id: "z_r8", aisle: 8, x: 2385, bays: zPeachBaysEven, flipped: false },
    { id: "z_r9", aisle: 9, x: 2423, bays: zPeachBaysOdd, flipped: false },
  ].forEach((blk) => {
    elements.push(
      makeRack({
        id: blk.id,
        zone: "Z",
        aisleNum: blk.aisle,
        rackNum: 1,
        flipped: blk.flipped,
        bays: blk.bays,
        slotsCount: 4,
        x: blk.x,
        y: Z_TOP_Y,
        width: 24,
        height: Z_VERT_H,
        tint: Z_TINTS.peach4,
        label: `Regal Z${blk.aisle} (4 polja)`,
      })
    );
  });

  // 3-poljni bijeli regali kod Z3 i Z7 (sa presjekom na sredini)
  elements.push(
    makeRack({
      id: "z_r3_top",
      zone: "Z",
      aisleNum: 3,
      rackNum: 1,
      flipped: false,
      bays: [26, 24, 22, 20],
      slotsCount: 3,
      x: 2142,
      y: Z_TOP_Y,
      width: 22,
      height: 118,
      tint: Z_TINTS.standard3,
    }),
    makeRack({
      id: "z_r3_bot",
      zone: "Z",
      aisleNum: 3,
      rackNum: 2,
      flipped: false,
      bays: [18, 16, 14, 12, 10, 8, 6, 4, 2],
      slotsCount: 3,
      x: 2142,
      y: 846,
      width: 22,
      height: 291,
      tint: Z_TINTS.standard3,
    }),
    makeRack({
      id: "z_r7_top",
      zone: "Z",
      aisleNum: 7,
      rackNum: 1,
      flipped: false,
      bays: [26, 24, 22, 20],
      slotsCount: 3,
      x: 2320,
      y: Z_TOP_Y,
      width: 22,
      height: 118,
      tint: Z_TINTS.standard3,
    }),
    makeRack({
      id: "z_r7_bot",
      zone: "Z",
      aisleNum: 7,
      rackNum: 2,
      flipped: false,
      bays: [18, 16, 14, 12, 10, 8, 6, 4, 2],
      slotsCount: 3,
      x: 2320,
      y: 846,
      width: 22,
      height: 291,
      tint: Z_TINTS.standard3,
    })
  );

  // Istočni zidni regal Zone Z (okrenut ulijevo ka Z10: 32..2)
  elements.push(
    makeRack({
      id: "z_wall_right",
      zone: "Z",
      aisleNum: 10,
      rackNum: 2,
      flipped: false,
      bays: [32, 30, 28, 26, 24, 22, 20, 18, 16, 14, 12, 10, 8, 6, 4, 2],
      slotsCount: 3,
      x: 2448,
      y: Z_TOP_Y,
      width: 20,
      height: 476,
      tint: Z_TINTS.standard3,
      label: "Istočni Zidni Regal Z10",
    })
  );

  // Južni horizontalni regali duž hodnika Z11 (y = 1196..1224)
  elements.push(
    {
      id: "aisle_z_11",
      type: "aisle_badge",
      zone: "Z",
      aisleNumber: 11,
      code: "Z11",
      label: "Hodnik Z11 (Južni poprečni)",
      direction: "left",
      x: 2036,
      y: 1172,
      width: 400,
      height: 16,
      fill: "#9333ea",
      stroke: "#7e22ce",
      textColor: "#ffffff",
    },
    makeRack({
      id: "z_bot_1",
      zone: "Z",
      aisleNum: 11,
      rackNum: 1,
      orientation: "horizontal",
      flipped: false,
      bays: [17, 15],
      slotsCount: 3,
      x: 2036,
      y: 1196,
      width: 54,
      height: 28,
      tint: Z_TINTS.standard3,
      label: "Južni Regal Z11 (17–15)",
    }),
    makeRack({
      id: "z_bot_2",
      zone: "Z",
      aisleNum: 11,
      rackNum: 2,
      orientation: "horizontal",
      flipped: false,
      bays: [13, 11, 9, 7],
      slotsCount: 3,
      x: 2145,
      y: 1196,
      width: 108,
      height: 28,
      tint: Z_TINTS.standard3,
      label: "Južni Regal Z11 (13–7)",
    }),
    makeRack({
      id: "z_bot_3",
      zone: "Z",
      aisleNum: 11,
      rackNum: 3,
      orientation: "horizontal",
      flipped: false,
      bays: [5],
      slotsCount: 2,
      x: 2254,
      y: 1196,
      width: 22,
      height: 28,
      tint: Z_TINTS.blueSlot,
      label: "Južni Regal Z11 (5)",
    }),
    makeRack({
      id: "z_bot_4",
      zone: "Z",
      aisleNum: 11,
      rackNum: 4,
      orientation: "horizontal",
      flipped: false,
      bays: [3, 1],
      slotsCount: 3,
      x: 2348,
      y: 1196,
      width: 54,
      height: 28,
      tint: Z_TINTS.standard3,
      label: "Južni Regal Z11 (3–1)",
    })
  );

  return elements;
}
