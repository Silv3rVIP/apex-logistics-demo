/**
 * LDC Layout CAD & SVG Blueprint Coordinates and Layout Definitions
 * Autoritativne koordinate i konfiguracije segmenata, regala, rampi i prolaza LDC Tuzla.
 */

export const TOP_INBOUND_RAMP_CONFIG = {
      // Zone P Inbound (101 - 112) - Realigned with exact coordinates from AutoCAD blueprint
      "101": { rampX: 265,  rampW: 16, spotW: 10, leftLetters: ["A"],                rightLetters: ["B"],                leftX: 241, rightX: 282 },
      "102": { rampX: 364,  rampW: 16, spotW: 10, leftLetters: [],                   rightLetters: ["A"],                leftX: 0,   rightX: 381 },
      "103": { rampX: 462,  rampW: 16, spotW: 10, leftLetters: [],                   rightLetters: ["A"],                leftX: 0,   rightX: 479 },
      "104": { rampX: 578,  rampW: 16, spotW: 10, leftLetters: ["A"],                rightLetters: ["B"],                leftX: 531, rightX: 596 },
      "105": { rampX: 695,  rampW: 16, spotW: 10, leftLetters: ["A"],                rightLetters: ["B"],                leftX: 636, rightX: 711 },
      "106": { rampX: 810,  rampW: 16, spotW: 10, leftLetters: ["A"],                rightLetters: ["B", "C"],           leftX: 763, rightX: 827 },
      "107": { rampX: 984,  rampW: 16, spotW: 10, leftLetters: ["A", "B", "C"],      rightLetters: ["D", "E"],           leftX: 949, rightX: 1001 },
      "108": { rampX: 1024, rampW: 16, spotW: 10, leftLetters: [],                   rightLetters: ["A", "B", "C"],      leftX: 0,   rightX: 1042 },
      "109": { rampX: 1077, rampW: 16, spotW: 10, leftLetters: [],                   rightLetters: ["A", "B"],           leftX: 0,   rightX: 1094 },
      "110": { rampX: 1118, rampW: 16, spotW: 10, leftLetters: [],                   rightLetters: ["A", "B"],           leftX: 0,   rightX: 1135 },
      "111": { rampX: 1158, rampW: 16, spotW: 10, leftLetters: [],                   rightLetters: ["A", "B", "C"],      leftX: 0,   rightX: 1176 },
      "112": { rampX: 1210, rampW: 16, spotW: 10, leftLetters: [],                   rightLetters: ["A", "B", "C"],      leftX: 0,   rightX: 1227 },
      // OTPIS area (Komora za otpis, Pretprostor za otpis, OTP.1, OTP.2, OTP.3): x = 1310 .. 1380
      // Zone V (Voće i povrće Prijem 113 - 115)
      "113": { rampX: 1410, rampW: 16, spotW: 10, leftLetters: ["A", "B"],           rightLetters: ["C", "D", "E"],      leftX: 1387, rightX: 1429 },
      "114": { rampX: 1475, rampW: 16, spotW: 10, leftLetters: [],                   rightLetters: ["A", "B", "C"],      leftX: 0,    rightX: 1494 },
      "115": { rampX: 1530, rampW: 16, spotW: 10, leftLetters: [],                   rightLetters: ["A", "B", "C"],      leftX: 0,    rightX: 1549 },
      // Zone V (Voće i povrće Izlaz / Cross-dock 116 - 121)
      "116": { rampX: 1585, rampW: 16, spotW: 10, leftLetters: [],                   rightLetters: ["A", "B", "C"],      leftX: 0,    rightX: 1604 },
      "117": { rampX: 1640, rampW: 16, spotW: 10, leftLetters: [],                   rightLetters: ["A", "B", "C"],      leftX: 0,    rightX: 1659 },
      "118": { rampX: 1695, rampW: 16, spotW: 10, leftLetters: [],                   rightLetters: ["A", "B", "C"],      leftX: 0,    rightX: 1714 },
      "119": { rampX: 1750, rampW: 16, spotW: 10, leftLetters: [],                   rightLetters: ["A", "B", "C"],      leftX: 0,    rightX: 1769 },
      "120": { rampX: 1805, rampW: 16, spotW: 10, leftLetters: [],                   rightLetters: ["A", "B", "C"],      leftX: 0,    rightX: 1824 },
      "121": { rampX: 1860, rampW: 16, spotW: 10, leftLetters: [],                   rightLetters: ["A", "B", "C"],      leftX: 0,    rightX: 1879 },
    };;

export const OUTBOUND_RAMP_CONFIG = {
      // Zone P (201 - 219) - Prehrana / Ambijent (8-pallet buffer spots: 10x10px squares, 80px high)
      "201": { leftX: 98,   rampX: 130, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B", "C"], rightLetters: [], type: "IZLAZ" },
      "202": { leftX: 148,  rampX: 180, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B", "C"], rightLetters: ["D", "E"], rightX: 198, type: "IZLAZ" },
      "203": { leftX: 221,  rampX: 243, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B"],      rightLetters: [], type: "IZLAZ" },
      // GAP ~18px
      "204": { leftX: 277,  rampX: 299, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B"],      rightLetters: ["C", "D"], rightX: 317, type: "IZLAZ" },
      "205": { leftX: 340,  rampX: 362, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B"],      rightLetters: [], type: "IZLAZ" },
      // GAP ~20px
      "206": { leftX: 398,  rampX: 430, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B", "C"], rightLetters: ["D", "E"], rightX: 448, type: "IZLAZ" },
      "207": { leftX: 471,  rampX: 503, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B", "C"], rightLetters: [], type: "IZLAZ" },
      // GAP ~21px
      "208": { leftX: 540,  rampX: 562, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B"],      rightLetters: [], type: "IZLAZ" },
      "209": { leftX: 581,  rampX: 603, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B"],      rightLetters: ["C", "D"], rightX: 621, type: "IZLAZ" },
      // GAP ~22px
      "210": { leftX: 663,  rampX: 695, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B", "C"], rightLetters: ["D", "E"], rightX: 713, type: "IZLAZ" },
      "211": { leftX: 736,  rampX: 768, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B", "C"], rightLetters: [], type: "IZLAZ" },
      // GAP ~22px
      "212": { leftX: 806,  rampX: 828, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B"],      rightLetters: ["C", "D"], rightX: 846, type: "IZLAZ" },
      "213": { leftX: 868,  rampX: 890, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B"],      rightLetters: [], type: "IZLAZ" },
      // GAP ~22px
      "214": { leftX: 928,  rampX: 950, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B"],      rightLetters: ["C", "D"], rightX: 968, type: "IZLAZ" },
      "215": { leftX: 990,  rampX: 1022,rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B", "C"], rightLetters: [], type: "IZLAZ" },
      // GAP ~18px
      "216": { leftX: 1044, rampX: 1066,rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B"],      rightLetters: [], type: "IZLAZ" },
      "217": { leftX: 1088, rampX: 1110,rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B"],      rightLetters: [], type: "IZLAZ" },
      "218": { leftX: 1132, rampX: 1154,rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B"],      rightLetters: [], type: "IZLAZ" },
      "219": { leftX: 1176, rampX: 1208,rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B", "C"], rightLetters: [], type: "IZLAZ" },

      // Zone S (220 - 230) - Svježe i meso (8-pallet buffer spots: 10x10px squares, 80px high)
      "220": { leftX: 1290, rampX: 1342, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B", "C", "D", "E"], rightLetters: [], type: "ULAZ" },
      "221": { leftX: 1368, rampX: 1400, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B", "C"], rightLetters: [], type: "ULAZ" },
      "222": { leftX: 1426, rampX: 1458, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B", "C"], rightLetters: [], type: "ULAZ" },
      "223": { leftX: 1484, rampX: 1516, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B", "C"], rightLetters: [], type: "IZLAZ" },
      "224": { leftX: 1542, rampX: 1574, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B", "C"], rightLetters: [], type: "IZLAZ" },
      "225": { leftX: 1600, rampX: 1632, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B", "C"], rightLetters: [], type: "IZLAZ" },
      "226": { leftX: 1658, rampX: 1690, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B", "C"], rightLetters: [], type: "IZLAZ" },
      "227": { leftX: 1716, rampX: 1748, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B", "C"], rightLetters: [], type: "IZLAZ" },
      "228": { leftX: 1774, rampX: 1806, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B", "C"], rightLetters: [], type: "IZLAZ" },
      "229": { leftX: 1832, rampX: 1864, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B", "C"], rightLetters: [], type: "IZLAZ" },
      "230": { leftX: 1890, rampX: 1922, rampW: 16, spotW: 10, spotCapacity: 8, leftLetters: ["A", "B", "C"], rightLetters: ["D", "E", "F"], rightX: 1940, type: "IZLAZ" },

      // Zone Z (231 - 236) - Hladnjača smrznutog asortimana (5-pallet buffer spots: 10x10px squares, 50px high)
      "231": { leftX: 2084, rampX: 2096, rampW: 16, spotW: 10, spotCapacity: 5, leftLetters: ["A"],           rightLetters: ["B", "C"], rightX: 2114, type: "ULAZ" },
      "232": { leftX: 2142, rampX: 2164, rampW: 16, spotW: 10, spotCapacity: 5, leftLetters: ["A", "B"],      rightLetters: [], type: "ULAZ" },
      "233": { leftX: 2188, rampX: 2210, rampW: 16, spotW: 10, spotCapacity: 5, leftLetters: ["A", "B"],      rightLetters: [], type: "IZLAZ" },
      "234": { leftX: 2234, rampX: 2256, rampW: 16, spotW: 10, spotCapacity: 5, leftLetters: ["A", "B"],      rightLetters: [], type: "IZLAZ" },
      "235": { leftX: 2280, rampX: 2302, rampW: 16, spotW: 10, spotCapacity: 5, leftLetters: ["A", "B"],      rightLetters: [], type: "IZLAZ" },
      "236": { leftX: 2326, rampX: 2348, rampW: 16, spotW: 10, spotCapacity: 5, leftLetters: ["A", "B"],      rightLetters: ["C", "D"], rightX: 2366, type: "IZLAZ" },
    };

export const ZONE_P_BUFFER_BLOCKS = [
    // 101a: Vertical block under Zebra walkway
    {
      code: "101A",
      label: "101A",
      doorNumber: "101",
      letter: "A",
      capacity: 10,
      type: "vertical",
      x: 238,
      y: 28,
      width: 23,
      height: 56,
      cols: 2,
      rows: 5,
    },
    // 101b: Dual-band horizontal block between Ramp 101 and Ramp 102
    {
      code: "101B",
      label: "101B",
      doorNumber: "101",
      letter: "B",
      capacity: 32,
      type: "horizontal_dual",
      x: 282,
      y: 28,
      width: 80,
      height: 56,
      cols: 8,
      rowsPerBand: 2,
      bandHeight: 22,
      laneGap: 12,
    },
    // 102a: Dual-band horizontal block between Ramp 102 and Ramp 103
    {
      code: "102A",
      label: "102A",
      doorNumber: "102",
      letter: "A",
      capacity: 28,
      type: "horizontal_dual",
      x: 381,
      y: 28,
      width: 80,
      height: 56,
      cols: 7,
      rowsPerBand: 2,
      bandHeight: 22,
      laneGap: 12,
    },
    // 103a: Dual-band horizontal block between Ramp 103 and Ramp 104 (1st block)
    {
      code: "103A",
      label: "103A",
      doorNumber: "103",
      letter: "A",
      capacity: 16,
      type: "horizontal_dual",
      x: 479,
      y: 28,
      width: 46,
      height: 56,
      cols: 4,
      rowsPerBand: 2,
      bandHeight: 22,
      laneGap: 12,
    },
    // 104a: Dual-band horizontal block between Ramp 103 and Ramp 104 (2nd block)
    {
      code: "104A",
      label: "104A",
      doorNumber: "104",
      letter: "A",
      capacity: 16,
      type: "horizontal_dual",
      x: 531,
      y: 28,
      width: 46,
      height: 56,
      cols: 4,
      rowsPerBand: 2,
      bandHeight: 22,
      laneGap: 12,
    },
    // 104b: Dual-band horizontal block between Ramp 104 and Ramp 105 (1st block)
    {
      code: "104B",
      label: "104B",
      doorNumber: "104",
      letter: "B",
      capacity: 12,
      type: "horizontal_dual",
      x: 596,
      y: 28,
      width: 34,
      height: 56,
      cols: 3,
      rowsPerBand: 2,
      bandHeight: 22,
      laneGap: 12,
    },
    // 105a: Dual-band horizontal block between Ramp 104 and Ramp 105 (2nd block)
    {
      code: "105A",
      label: "105A",
      doorNumber: "105",
      letter: "A",
      capacity: 20,
      type: "horizontal_dual",
      x: 636,
      y: 28,
      width: 58,
      height: 56,
      cols: 5,
      rowsPerBand: 2,
      bandHeight: 22,
      laneGap: 12,
    },
    // 105b: Dual-band horizontal block between Ramp 105 and Ramp 106 (1st block)
    {
      code: "105B",
      label: "105B",
      doorNumber: "105",
      letter: "B",
      capacity: 16,
      type: "horizontal_dual",
      x: 711,
      y: 28,
      width: 46,
      height: 56,
      cols: 4,
      rowsPerBand: 2,
      bandHeight: 22,
      laneGap: 12,
    },
    // 106a: Dual-band horizontal block between Ramp 105 and Ramp 106 (2nd block)
    {
      code: "106A",
      label: "106A",
      doorNumber: "106",
      letter: "A",
      capacity: 16,
      type: "horizontal_dual",
      x: 763,
      y: 28,
      width: 46,
      height: 56,
      cols: 4,
      rowsPerBand: 2,
      bandHeight: 22,
      laneGap: 12,
    },
    // 106b: Dual-band horizontal block between Ramp 106 and Ramp 107 (1st block)
    {
      code: "106B",
      label: "106B",
      doorNumber: "106",
      letter: "B",
      capacity: 16,
      type: "horizontal_dual",
      x: 827,
      y: 28,
      width: 46,
      height: 56,
      cols: 4,
      rowsPerBand: 2,
      bandHeight: 22,
      laneGap: 12,
    },
    // 106c: Dual-band horizontal block between Ramp 106 and Ramp 107 (2nd block)
    {
      code: "106C",
      label: "106C",
      doorNumber: "106",
      letter: "C",
      capacity: 16,
      type: "horizontal_dual",
      x: 886,
      y: 28,
      width: 46,
      height: 56,
      cols: 4,
      rowsPerBand: 2,
      bandHeight: 22,
      laneGap: 12,
    },
    // 107a-c: Vertical 3-column block between 106c and Ramp 107
    {
      code: "107A_C",
      doorNumber: "107",
      type: "vertical_columns",
      x: 949,
      y: 28,
      width: 34,
      height: 56,
      columns: [
        { code: "107A", label: "107A", letter: "A", rows: 5, capacity: 5 },
        { code: "107B", label: "107B", letter: "B", rows: 5, capacity: 5 },
        { code: "107C", label: "107C", letter: "C", rows: 5, capacity: 5 },
      ],
    },
    // 107d-e: Vertical 2-column block between Ramp 107 and Ramp 108
    {
      code: "107D_E",
      doorNumber: "107",
      type: "vertical_columns",
      x: 1001,
      y: 28,
      width: 23,
      height: 56,
      columns: [
        { code: "107D", label: "107D", letter: "D", rows: 5, capacity: 5 },
        { code: "107E", label: "107E", letter: "E", rows: 4, offsetTop: 1, capacity: 4 },
      ],
    },
    // 108a-c: Vertical 3-column block between Ramp 108 and Ramp 109
    {
      code: "108A_C",
      doorNumber: "108",
      type: "vertical_columns",
      x: 1042,
      y: 28,
      width: 34,
      height: 56,
      columns: [
        { code: "108A", label: "108A", letter: "A", rows: 4, offsetTop: 1, capacity: 4 },
        { code: "108B", label: "108B", letter: "B", rows: 5, capacity: 5 },
        { code: "108C", label: "108C", letter: "C", rows: 5, capacity: 5 },
      ],
    },
    // 109a-b: Vertical 2-column block between Ramp 109 and Ramp 110
    {
      code: "109A_B",
      doorNumber: "109",
      type: "vertical_columns",
      x: 1094,
      y: 28,
      width: 23,
      height: 56,
      columns: [
        { code: "109A", label: "109A", letter: "A", rows: 5, capacity: 5 },
        { code: "109B", label: "109B", letter: "B", rows: 5, capacity: 5 },
      ],
    },
    // 110a-b: Vertical 2-column block between Ramp 110 and Ramp 111
    {
      code: "110A_B",
      doorNumber: "110",
      type: "vertical_columns",
      x: 1135,
      y: 28,
      width: 23,
      height: 56,
      columns: [
        { code: "110A", label: "110A", letter: "A", rows: 5, capacity: 5 },
        { code: "110B", label: "110B", letter: "B", rows: 5, capacity: 5 },
      ],
    },
    // 111a-c: Vertical 3-column block between Ramp 111 and Ramp 112
    {
      code: "111A_C",
      doorNumber: "111",
      type: "vertical_columns",
      x: 1176,
      y: 28,
      width: 34,
      height: 56,
      columns: [
        { code: "111A", label: "111A", letter: "A", rows: 5, capacity: 5 },
        { code: "111B", label: "111B", letter: "B", rows: 5, capacity: 5 },
        { code: "111C", label: "111C", letter: "C", rows: 5, capacity: 5 },
      ],
    },
    // 112a-c: Vertical 3-column block to the right of Ramp 112
    {
      code: "112A_C",
      doorNumber: "112",
      type: "vertical_columns",
      x: 1227,
      y: 28,
      width: 34,
      height: 56,
      columns: [
        { code: "112A", label: "112A", letter: "A", rows: 5, capacity: 5 },
        { code: "112B", label: "112B", letter: "B", rows: 5, capacity: 5 },
        { code: "112C", label: "112C", letter: "C", rows: 5, capacity: 5 },
      ],
    },
  ];

export const INTER_ZONE_DOORS = [
    // 1. Zone P <-> Zone V (Top partition wall x=1280, connects Zone P corridor to Zone V)
    {
      id: "door-p-v",
      code: "VRATA P-V",
      name: "Prolazna vrata Zona P / Zona V",
      zone: "P / V",
      zoneName: "Prolaz Ambijent / Voće i povrće",
      x: 1277,
      y: 100,
      w: 6,
      h: 40,
      orientation: "vertical",
      labelPos: "left",
      description: "Industrijska brza rolo vrata između Zone P (Prehrana) i Zone V (Voće i povrće).",
    },
    // 2. Zone P <-> Zone S (Bottom dividing wall x=1280, directly above Komora za otpis)
    {
      id: "door-p-s",
      code: "VRATA P-S",
      name: "Prolazna vrata Zona P / Zona S",
      zone: "P / S",
      zoneName: "Glavni prolaz Ambijent / Svježi program",
      x: 1277,
      y: 1170,
      w: 6,
      h: 55,
      orientation: "vertical",
      labelPos: "left",
      description: "Glavna termoizolovana industrijska prolazna vrata između Zone P (Ambijent) i Zone S (Svježi program).",
    },
    // 3. Zone V <-> Zone S (Horizontal wall y=730, above Hodnik 3 in Zone S)
    {
      id: "door-v-s-1",
      code: "VRATA V-S.1",
      name: "Prolazna klizna vrata V / S (Zapad)",
      zone: "V / S",
      zoneName: "Prolaz Voće / Svježi program",
      x: 1420,
      y: 727,
      w: 36,
      h: 6,
      orientation: "horizontal",
      labelPos: "top",
      description: "Termoizolovana automatska klizna vrata između Zone V (Voće) i Zone S (Svježi program).",
    },
    // 4. Zone V <-> Zone S (Horizontal wall y=730, above Hodnik 7/8 in Zone S)
    {
      id: "door-v-s-2",
      code: "VRATA V-S.2",
      name: "Prolazna klizna vrata V / S (Istok)",
      zone: "V / S",
      zoneName: "Prolaz Voće / Svježi program",
      x: 1700,
      y: 727,
      w: 36,
      h: 6,
      orientation: "horizontal",
      labelPos: "top",
      description: "Termoizolovana automatska klizna vrata između Zone V (Voće) i Zone S (Svježi program).",
    },
    // 5. Zone V <-> Zone Z (Horizontal wall y=730, above Hodnik 1 in Zone Z)
    {
      id: "door-v-z",
      code: "VRATA V-Z",
      name: "Prolazna klizna vrata V / Z",
      zone: "V / Z",
      zoneName: "Prolaz Voće / Smrznuto (-27°C)",
      x: 2085,
      y: 727,
      w: 36,
      h: 6,
      orientation: "horizontal",
      labelPos: "top",
      description: "Duboko smrznuta termoizolovana prolazna vrata s grijačima okvira između Zone V (Voće) i Zone Z (Smrznuto).",
    },
    // 6. Zone S <-> Zone Z (Vertical wall x=2074, northern corner at y=730)
    {
      id: "door-s-z-top",
      code: "VRATA S-Z (SJEVER)",
      name: "Prolazna vrata S / Z (Sjever)",
      zone: "S / Z",
      zoneName: "Prolaz Svježe / Smrznuto",
      x: 2071,
      y: 736,
      w: 6,
      h: 40,
      orientation: "vertical",
      labelPos: "right",
      description: "Hermetička industrijska vrata s grijačima okvira između hladnjače svježeg i smrznutog programa na sjeveru.",
    },
    // 7. Zone S <-> Zone Z (Vertical wall x=2074, southern communication above Veterinar)
    {
      id: "door-s-z-bot",
      code: "VRATA S-Z (JUG)",
      name: "Prolazna vrata S / Z (Jug)",
      zone: "S / Z",
      zoneName: "Prolaz Svježe / Smrznuto",
      x: 2071,
      y: 1205,
      w: 6,
      h: 43,
      orientation: "vertical",
      labelPos: "right",
      description: "Hermetička industrijska vrata s grijačima okvira na južnoj komunikaciji Zone S i Zone Z.",
    },
    // 8. Zone S <-> Bottom Ramp Buffers (Cold chamber wall at y=1250)
    {
      id: "door-s-ramp-1",
      code: "VRATA S-DOK.1",
      name: "Klizna vrata komore S - Dokovi 220-222",
      zone: "S / Rampe",
      zoneName: "Izlaz komore S na rampe",
      x: 1396,
      y: 1247,
      w: 32,
      h: 6,
      orientation: "horizontal",
      labelPos: "top",
      description: "Termoizolovana industrijska klizna vrata komore S prema prijemnim rampama 220-222.",
    },
    {
      id: "door-s-ramp-2",
      code: "VRATA S-DOK.2",
      name: "Klizna vrata komore S - Dokovi 223-225",
      zone: "S / Rampe",
      zoneName: "Izlaz komore S na rampe",
      x: 1560,
      y: 1247,
      w: 32,
      h: 6,
      orientation: "horizontal",
      labelPos: "top",
      description: "Termoizolovana industrijska klizna vrata komore S prema otpremnim rampama 223-225.",
    },
    {
      id: "door-s-ramp-3",
      code: "VRATA S-DOK.3",
      name: "Klizna vrata komore S - Dokovi 226-228",
      zone: "S / Rampe",
      zoneName: "Izlaz komore S na rampe",
      x: 1730,
      y: 1247,
      w: 32,
      h: 6,
      orientation: "horizontal",
      labelPos: "top",
      description: "Termoizolovana industrijska klizna vrata komore S prema otpremnim rampama 226-228.",
    },
    {
      id: "door-s-ramp-4",
      code: "VRATA S-DOK.4",
      name: "Klizna vrata komore S - Dokovi 229-230",
      zone: "S / Rampe",
      zoneName: "Izlaz komore S na rampe",
      x: 1910,
      y: 1247,
      w: 32,
      h: 6,
      orientation: "horizontal",
      labelPos: "top",
      description: "Termoizolovana industrijska klizna vrata komore S prema otpremnim rampama 229-230 i kancelarijama.",
    },
    // 9. Zone Z <-> Bottom Ramp Buffers (Cold chamber wall at y=1250)
    {
      id: "door-z-ramp-1",
      code: "VRATA Z-DOK.1",
      name: "Klizna vrata komore Z - Dokovi 231-233",
      zone: "Z / Rampe",
      zoneName: "Izlaz komore Z na rampe",
      x: 2170,
      y: 1247,
      w: 32,
      h: 6,
      orientation: "horizontal",
      labelPos: "top",
      description: "Termoizolovana klizna vrata komore dubokog smrzavanja (-27°C) prema rampama 231-233.",
    },
    {
      id: "door-z-ramp-2",
      code: "VRATA Z-DOK.2",
      name: "Klizna vrata komore Z - Dokovi 234-236",
      zone: "Z / Rampe",
      zoneName: "Izlaz komore Z na rampe",
      x: 2306,
      y: 1247,
      w: 32,
      h: 6,
      orientation: "horizontal",
      labelPos: "top",
      description: "Termoizolovana klizna vrata komore dubokog smrzavanja (-27°C) prema rampama 234-236.",
    },
  ];

/**
 * Provjera da li je segment prolaz/tunel u zoni P (od nivoa 6).
 */
export function isPassageSegment(aisle, seg) {
  if (aisle === 1) {
    return seg === 30 || seg === 52;
  }
  if (aisle % 2 === 1) {
    return seg === 29 || seg === 30 || seg === 51 || seg === 52;
  }
  if (aisle % 2 === 0) {
    return seg === 13 || seg === 14 || seg === 35 || seg === 36;
  }
  return false;
}

/**
 * Segmenti sa 4 picking slota (A, B, C, D - polovljena polja).
 */
export function isFourSlotSegment(aisle, seg) {
  return aisle === 1 && (seg === 29 || seg === 51);
}

/**
 * Segmenti sa 2 slota (A, B).
 */
export function isTwoSlotSegment(aisle, seg) {
  if (aisle % 2 === 1) {
    return seg === 31 || seg === 32;
  }
  if (aisle % 2 === 0) {
    return seg === 33 || seg === 34;
  }
  return false;
}

/**
 * Segmenti sa dodanom prečkom za nivo 2.
 */
export function isCrossbarSegment(aisle, seg) {
  if (aisle === 15 || aisle === 16) return false;
  if (aisle % 2 === 1) {
    return seg >= 53 && seg <= 64;
  }
  if (aisle % 2 === 0) {
    return seg >= 1 && seg <= 12;
  }
  return false;
}

/**
 * Provjera da li je segment izbrisan/izostavljen u Zoni P.
 */
export function isDeletedSegment(aisle, seg) {
  if (aisle === 1 && seg === 1) return true;
  if (aisle === 15 && ((seg >= 1 && seg <= 10) || [58, 60, 62, 64].includes(seg))) return true;
  if (aisle === 16 && ((seg >= 1 && seg <= 8) || (seg >= 55 && seg <= 64))) return true;
  return false;
}

export const CROSS_DOCK_TRACKS = [
  { id: 'xdock-1', x: 1010, width: 26, colW: 13 },
  { id: 'xdock-2', x: 1052, width: 26, colW: 13 },
  { id: 'xdock-3', x: 1094, width: 26, colW: 13 },
];

export const CROSS_DOCK_BLOCKS_CONFIG = [
  { id: 'b1', y: 150, rows: 8, cellH: 21 },
  { id: 'b2', y: 348, rows: 12, cellH: 21 },
  { id: 'b3', y: 650, rows: 12, cellH: 21 },
  { id: 'b4', y: 932, rows: 8, cellH: 21 },
];

/**
 * Generiše 2D Blueprint model za Zonu P.
 */
export function buildZonePBlueprint(options = {}) {
  const rackColWidth = options.rackColWidth ?? 20;
  const aisleCorridorWidth = options.aisleCorridorWidth ?? 14;
  const startX = options.startX ?? 65;
  const startY = options.startY ?? 150;
  const rackHeight = options.rackHeight ?? 980;
  const segHeight = rackHeight / 32;

  let currentX = startX;

  const wallRack0 = {
    id: 'P_Wall_Left',
    x: currentX,
    y: startY,
    width: rackColWidth,
    height: rackHeight,
    facingAisle: 1,
    facingSide: 'left',
    segments: Array.from({ length: 32 }, (_, i) => 1 + i * 2),
    isUp: true,
  };
  currentX += rackColWidth + 2;

  const aisles = [];
  for (let a = 1; a <= 16; a++) {
    const isUp = a % 2 === 1;
    const aisleX = currentX;
    const aisle = {
      aisleNum: a,
      aisleLabel: 'P' + a,
      dir: isUp ? 'up' : 'down',
      x: aisleX,
      y: startY,
      width: aisleCorridorWidth,
      height: rackHeight,
      leftSegments: isUp
        ? Array.from({ length: 32 }, (_, i) => 1 + i * 2)
        : Array.from({ length: 32 }, (_, i) => 64 - i * 2),
      rightSegments: isUp
        ? Array.from({ length: 32 }, (_, i) => 2 + i * 2)
        : Array.from({ length: 32 }, (_, i) => 63 - i * 2),
    };
    currentX += aisleCorridorWidth + 2;

    let rightRack = null;
    if (a < 16) {
      const leftColSegments = isUp
        ? Array.from({ length: 32 }, (_, i) => 2 + i * 2)
        : Array.from({ length: 32 }, (_, i) => 63 - i * 2);

      const nextIsUp = !isUp;
      const rightColSegments = nextIsUp
        ? Array.from({ length: 32 }, (_, i) => 1 + i * 2)
        : Array.from({ length: 32 }, (_, i) => 64 - i * 2);

      rightRack = {
        id: 'P_DoubleRack_' + a + '_' + (a + 1),
        x: currentX,
        y: startY,
        width: rackColWidth * 2,
        height: rackHeight,
        leftCol: {
          x: currentX,
          y: startY,
          width: rackColWidth,
          height: rackHeight,
          facingAisle: a,
          facingSide: 'right',
          segments: leftColSegments,
          isUp,
        },
        rightCol: {
          x: currentX + rackColWidth,
          y: startY,
          width: rackColWidth,
          height: rackHeight,
          facingAisle: a + 1,
          facingSide: 'left',
          segments: rightColSegments,
          isUp: nextIsUp,
        },
      };
      currentX += rackColWidth * 2 + 2;
    } else {
      rightRack = {
        id: 'P_Wall_Right',
        x: currentX,
        y: startY,
        width: rackColWidth,
        height: rackHeight,
        leftCol: {
          x: currentX,
          y: startY,
          width: rackColWidth,
          height: rackHeight,
          facingAisle: 16,
          facingSide: 'right',
          segments: Array.from({ length: 32 }, (_, i) => 63 - i * 2),
          isUp: false,
        },
      };
      currentX += rackColWidth + 2;
    }

    aisles.push({
      ...aisle,
      rackRight: rightRack,
    });
  }

  return {
    wallRack0,
    aisles,
    segHeight,
    totalWidth: currentX - startX,
  };
}

export const ZONE_P_BLUEPRINT = buildZonePBlueprint();
