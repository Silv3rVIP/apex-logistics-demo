/**
 * CAD-usklađeni regali i hodnici Zone V (Komora VIP — Voće i Povrće: V1–V13).
 */

const V_YELLOW = {
  fill: "#fff2cc",
  stroke: "#d6b656",
  darkFill: "rgba(234, 179, 8, 0.20)",
  darkStroke: "#ca8a04",
};

const V_BLUE = {
  fill: "#ddebf7",
  stroke: "#8ea9db",
  darkFill: "rgba(59, 130, 246, 0.22)",
  darkStroke: "#3b82f6",
};

function makeVRack({
  id,
  aisleNum,
  rackNum = 1,
  orientation = "vertical",
  flipped = false,
  bays,
  slotsCount = 1,
  x,
  y,
  width,
  height,
  isBlue = false,
  label,
}) {
  const palette = isBlue ? V_BLUE : V_YELLOW;
  return {
    id,
    type: "rack",
    zone: "V",
    label: label || `Hodnik V${aisleNum}`,
    aisle: `V${aisleNum}`,
    aisleNumber: aisleNum,
    rackNumber: rackNum,
    orientation,
    flipped,
    baysCount: bays.length,
    customBays: bays,
    levelsCount: 4,
    slotsCount,
    bayGap: 0.5,
    x: Math.round(x),
    y: Math.round(y),
    width: Math.round(width),
    height: Math.round(height),
    fill: palette.fill,
    stroke: palette.stroke,
    darkFill: palette.darkFill,
    darkStroke: palette.darkStroke,
    strokeWidth: 0.8,
    rx: 1,
  };
}

export function buildCadZoneVRacks() {
  const elements = [];

  // 1. Horizontalni regali V1–V4 (lijevi trakt Zone V)
  const evenHoriz = [18, 16, 14, 12, 10, 8, 6, 4, 2];
  const oddHoriz = [17, 15, 13, 11, 9, 7, 5, 3, 1];
  const hGroups = [
    { aisle: 1, topY: 230, botY: 270, badgeY: 256 },
    { aisle: 2, topY: 341, botY: 382, badgeY: 368 },
    { aisle: 3, topY: 463, botY: 504, badgeY: 490 },
    { aisle: 4, topY: 575, botY: 662, badgeY: 632 },
  ];

  hGroups.forEach((g) => {
    elements.push(
      makeVRack({
        id: `v_h${g.aisle}_top`,
        aisleNum: g.aisle,
        rackNum: 1,
        orientation: "horizontal",
        flipped: true,
        bays: evenHoriz,
        slotsCount: 1,
        x: 1300,
        y: g.topY,
        width: 108,
        height: 27,
        label: `Regal V${g.aisle} (Gornji)`,
      }),
      makeVRack({
        id: `v_h${g.aisle}_bot`,
        aisleNum: g.aisle,
        rackNum: 2,
        orientation: "horizontal",
        flipped: false,
        bays: oddHoriz,
        slotsCount: 1,
        x: 1300,
        y: g.botY,
        width: 108,
        height: 27,
        label: `Regal V${g.aisle} (Donji)`,
      }),
      {
        id: `aisle_v_${g.aisle}`,
        type: "aisle_badge",
        zone: "V",
        aisleNumber: g.aisle,
        code: `V${g.aisle}`,
        label: `Hodnik V${g.aisle}`,
        direction: "right",
        x: 1300,
        y: g.badgeY,
        width: 108,
        height: 14,
        fill: "#18A194",
        stroke: "#0f766e",
        textColor: "#ffffff",
      }
    );
  });

  // 2. Vertikalni hodnici V5–V12 (bedževi i koridori)
  const vAisles = [
    { num: 5, x: 1464, dir: "down" },
    { num: 6, x: 1522, dir: "up" },
    { num: 7, x: 1592, dir: "down" },
    { num: 8, x: 1662, dir: "up" },
    { num: 9, x: 1733, dir: "down" },
    { num: 10, x: 1804, dir: "up" },
    { num: 11, x: 1875, dir: "down" },
    { num: 12, x: 1951, dir: "up" },
  ];

  vAisles.forEach((va) => {
    elements.push({
      id: `aisle_v_${va.num}`,
      type: "aisle_badge",
      zone: "V",
      aisleNumber: va.num,
      code: `V${va.num}`,
      label: `Hodnik V${va.num}`,
      direction: va.dir,
      x: va.x - 8,
      y: 245,
      width: 16,
      height: 382,
      fill: "#18A194",
      stroke: "#0f766e",
      textColor: "#ffffff",
    });
  });

  // 3. Lijevi blok uz Hodnik V5 (okrenut udesno -> flipped: true)
  const v5LeftSegments = [
    { id: "s1", y: 252, h: 30, bays: [2, 4, 6] },
    { id: "s2", y: 308, h: 80, bays: [14, 16, 18, 20, 22, 24, 26, 28] },
    { id: "s3", y: 440, h: 70, bays: [32, 34, 36, 38, 40, 42, 44] },
    { id: "s4", y: 556, h: 70, bays: [54, 56, 58, 60, 62, 64, 66] },
  ];
  v5LeftSegments.forEach((s) => {
    elements.push(
      makeVRack({
        id: `v_5L_${s.id}`,
        aisleNum: 5,
        rackNum: 0,
        flipped: true,
        bays: s.bays,
        slotsCount: 1,
        x: 1425,
        y: s.y,
        width: 20,
        height: s.h,
      })
    );
  });

  // 4. Dvostruki blokovi V5/V6..V11/V12
  const addDoubleVSegments = (idBase, leftAisle, rightAisle, leftX, segments) => {
    segments.forEach((seg, idx) => {
      elements.push(
        makeVRack({
          id: `${idBase}_L_${idx}`,
          aisleNum: leftAisle,
          rackNum: 1,
          flipped: false,
          bays: seg.leftBays,
          slotsCount: 1,
          x: leftX,
          y: seg.y,
          width: 18,
          height: seg.h,
          isBlue: seg.isBlue,
        }),
        makeVRack({
          id: `${idBase}_R_${idx}`,
          aisleNum: rightAisle,
          rackNum: 2,
          flipped: true,
          bays: seg.rightBays,
          slotsCount: 1,
          x: leftX + 19,
          y: seg.y,
          width: 18,
          height: seg.h,
          isBlue: seg.isBlue,
        })
      );
    });
  };

  // V5/V6 (žuti)
  addDoubleVSegments("v_5_6", 5, 6, 1476, [
    { y: 252, h: 30, leftBays: [1, 3, 5], rightBays: [65, 63, 61], isBlue: false },
    { y: 298, h: 80, leftBays: [13, 15, 17, 19, 21, 23, 25, 27], rightBays: [53, 51, 49, 47, 45, 43, 41, 39], isBlue: false },
    { y: 440, h: 80, leftBays: [31, 33, 35, 37, 39, 41, 43, 45], rightBays: [35, 33, 31, 29, 27, 25, 23, 21], isBlue: false },
    { y: 546, h: 80, leftBays: [51, 53, 55, 57, 59, 61, 63, 65], rightBays: [15, 13, 11, 9, 7, 5, 3, 1], isBlue: false },
  ]);

  // 5-segmentni obrazac (V6/V7, V8/V9, V10/V11)
  const fiveSegPattern = [
    { y: 252, h: 80, leftBays: [2, 4, 6, 8, 10, 12, 14, 16], rightBays: [66, 64, 62, 60, 58, 56, 54, 52], isBlue: true },
    { y: 360, h: 30, leftBays: [24, 26, 28], rightBays: [44, 42, 40], isBlue: true },
    { y: 440, h: 30, leftBays: [32, 34, 36], rightBays: [36, 34, 32], isBlue: false },
    { y: 488, h: 80, leftBays: [40, 42, 44, 46, 48, 50, 52, 54], rightBays: [28, 26, 24, 22, 20, 18, 16, 14], isBlue: false },
    { y: 596, h: 30, leftBays: [62, 64, 66], rightBays: [6, 4, 2], isBlue: false },
  ];
  addDoubleVSegments("v_6_7", 6, 7, 1534, fiveSegPattern);
  addDoubleVSegments("v_8_9", 8, 9, 1674, fiveSegPattern);
  addDoubleVSegments("v_10_11", 10, 11, 1816, fiveSegPattern);

  // 2-segmentni obrazac (V7/V8, V9/V10)
  const twoSegPattern = [
    {
      y: 252,
      h: 138,
      leftBays: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27],
      rightBays: [65, 63, 61, 59, 57, 55, 53, 51, 49, 47, 45, 43, 41, 39],
      isBlue: true,
    },
    {
      y: 440,
      h: 186,
      leftBays: [29, 31, 33, 35, 37, 39, 41, 43, 45, 47, 49, 51, 53, 55, 57, 59, 61, 63, 65],
      rightBays: [37, 35, 33, 31, 29, 27, 25, 23, 21, 19, 17, 15, 13, 11, 9, 7, 5, 3, 1],
      isBlue: false,
    },
  ];
  addDoubleVSegments("v_7_8", 7, 8, 1604, twoSegPattern);
  addDoubleVSegments("v_9_10", 9, 10, 1745, twoSegPattern);

  // V11/V12 (bez prvih 2 gornja reda)
  addDoubleVSegments("v_11_12", 11, 12, 1887, [
    {
      y: 272,
      h: 118,
      leftBays: [5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27],
      rightBays: [61, 59, 57, 55, 53, 51, 49, 47, 45, 43, 41, 39],
      isBlue: true,
    },
    {
      y: 440,
      h: 186,
      leftBays: [29, 31, 33, 35, 37, 39, 41, 43, 45, 47, 49, 51, 53, 55, 57, 59, 61, 63, 65],
      rightBays: [37, 35, 33, 31, 29, 27, 25, 23, 21, 19, 17, 15, 13, 11, 9, 7, 5, 3, 1],
      isBlue: false,
    },
  ]);

  // 5. Istočni zidni regal Zone V (okrenut ulijevo ka V12, 14 stalaža sa A, B, C)
  elements.push(
    makeVRack({
      id: "v_east_wall",
      aisleNum: 12,
      rackNum: 3,
      flipped: false,
      bays: [28, 26, 24, 22, 20, 18, 16, 14, 12, 10, 8, 6, 4, 2],
      slotsCount: 3,
      x: 1986,
      y: 180,
      width: 20,
      height: 492,
      label: "Istočni Zidni Regal V12",
    })
  );

  // 6. Južni horizontalni regali V13 + bedž V13
  elements.push(
    {
      id: "aisle_v_13",
      type: "aisle_badge",
      zone: "V",
      aisleNumber: 13,
      code: "V13",
      label: "Hodnik V13 (Južni poprečni)",
      direction: "left",
      x: 1470,
      y: 632,
      width: 270,
      height: 16,
      fill: "#18A194",
      stroke: "#0f766e",
      textColor: "#ffffff",
    },
    makeVRack({
      id: "v_bot_1",
      aisleNum: 13,
      rackNum: 1,
      orientation: "horizontal",
      flipped: false,
      bays: [33, 31, 29, 27],
      slotsCount: 1,
      x: 1476,
      y: 656,
      width: 48,
      height: 28,
      label: "Južni Regal V13 (1)",
    }),
    makeVRack({
      id: "v_bot_2",
      aisleNum: 13,
      rackNum: 2,
      orientation: "horizontal",
      flipped: false,
      bays: [25, 23, 21, 19, 17, 15, 13, 11],
      slotsCount: 1,
      x: 1546,
      y: 656,
      width: 96,
      height: 28,
      label: "Južni Regal V13 (2)",
    }),
    makeVRack({
      id: "v_bot_3",
      aisleNum: 13,
      rackNum: 3,
      orientation: "horizontal",
      flipped: false,
      bays: [9, 7, 5, 3, 1],
      slotsCount: 1,
      x: 1698,
      y: 656,
      width: 62,
      height: 28,
      label: "Južni Regal V13 (3)",
    })
  );

  return elements;
}
