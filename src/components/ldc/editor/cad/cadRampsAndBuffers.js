/**
 * CAD-usklađene rampe (101–121, OTP.1–5, 201–236), buffer staging blokovi
 * i Cross-Dock podne paletne mreže (LDC Tuzla).
 * Koordinate poravnate 1:1 sa cad-warehouse-full-{light,dark}.webp.
 */

export function buildCadRampsAndBuffers() {
  const elements = [];

  // =========================================================================
  // 1. GORNJE RAMPE ZONA P & ZONA V (101–121 + OTP.1–OTP.3)
  // =========================================================================
  const topRamps = [
    { doorNumber: "101", x: 267, zone: "P", zoneName: "Ambijent / Prehrana", dir: "ULAZ" },
    { doorNumber: "102", x: 367, zone: "P", zoneName: "Ambijent / Prehrana", dir: "ULAZ" },
    { doorNumber: "103", x: 467, zone: "P", zoneName: "Ambijent / Prehrana", dir: "ULAZ" },
    { doorNumber: "104", x: 585, zone: "P", zoneName: "Ambijent / Prehrana", dir: "ULAZ" },
    { doorNumber: "105", x: 702, zone: "P", zoneName: "Ambijent / Prehrana", dir: "ULAZ" },
    { doorNumber: "106", x: 820, zone: "P", zoneName: "Ambijent / Prehrana", dir: "ULAZ" },
    { doorNumber: "107", x: 997, zone: "P", zoneName: "Ambijent / Prehrana", dir: "ULAZ" },
    { doorNumber: "108", x: 1037, zone: "P", zoneName: "Ambijent / Prehrana", dir: "ULAZ" },
    { doorNumber: "109", x: 1090, zone: "P", zoneName: "Ambijent / Prehrana", dir: "ULAZ" },
    { doorNumber: "110", x: 1131, zone: "P", zoneName: "Ambijent / Prehrana", dir: "ULAZ" },
    { doorNumber: "111", x: 1173, zone: "P", zoneName: "Ambijent / Prehrana", dir: "ULAZ" },
    { doorNumber: "112", x: 1225, zone: "P", zoneName: "Ambijent / Prehrana", dir: "ULAZ" },
    // Zone V (113–115 Prijem, 116–121 Cross-dock / Otprema)
    { doorNumber: "113", x: 1458, zone: "V", zoneName: "Voće i Povrće (Komora VIP)", dir: "ULAZ" },
    { doorNumber: "114", x: 1513, zone: "V", zoneName: "Voće i Povrće (Komora VIP)", dir: "ULAZ" },
    { doorNumber: "115", x: 1567, zone: "V", zoneName: "Voće i Povrće (Komora VIP)", dir: "ULAZ" },
    { doorNumber: "116", x: 1620, zone: "V", zoneName: "Voće i Povrće (Komora VIP)", dir: "IZLAZ" },
    { doorNumber: "117", x: 1672, zone: "V", zoneName: "Voće i Povrće (Komora VIP)", dir: "IZLAZ" },
    { doorNumber: "118", x: 1725, zone: "V", zoneName: "Voće i Povrće (Komora VIP)", dir: "IZLAZ" },
    { doorNumber: "119", x: 1778, zone: "V", zoneName: "Voće i Povrće (Komora VIP)", dir: "IZLAZ" },
    { doorNumber: "120", x: 1831, zone: "V", zoneName: "Voće i Povrće (Komora VIP)", dir: "IZLAZ" },
    { doorNumber: "121", x: 1884, zone: "V", zoneName: "Voće i Povrće (Komora VIP)", dir: "IZLAZ" },
  ];

  topRamps.forEach((r) => {
    elements.push({
      id: `ramp_${r.doorNumber}`,
      type: "ramp",
      zone: r.zone,
      zoneName: r.zoneName,
      doorNumber: r.doorNumber,
      code: r.doorNumber,
      label: `Rampa ${r.doorNumber}`,
      direction: r.dir,
      position: "top",
      x: r.x,
      y: 12,
      width: 17,
      height: 18,
      fill: "#bfdbfe",
      stroke: "#3b82f6",
      darkFill: "#0284c7",
      darkStroke: "#38bdf8",
    });
  });

  // Otpis rampe (OTP.1–OTP.3 gore, OTP.4–OTP.5 dole)
  [
    { doorNumber: "OTP.1", x: 1298, y: 12, pos: "top", zone: "V" },
    { doorNumber: "OTP.2", x: 1327, y: 12, pos: "top", zone: "V" },
    { doorNumber: "OTP.3", x: 1356, y: 12, pos: "top", zone: "V" },
    { doorNumber: "OTP.4", x: 1300, y: 1380, pos: "bottom", zone: "S" },
    { doorNumber: "OTP.5", x: 1326, y: 1380, pos: "bottom", zone: "S" },
  ].forEach((o) => {
    elements.push({
      id: `ramp_${o.doorNumber.replace(".", "_")}`,
      type: "ramp",
      zone: o.zone,
      zoneName: "Zona Otpisa",
      doorNumber: o.doorNumber,
      code: o.doorNumber,
      label: `Rampa ${o.doorNumber}`,
      direction: "OTPREMA/POVRAT",
      position: o.pos,
      x: o.x,
      y: o.y,
      width: 18,
      height: 17,
      fill: "#fed7aa",
      stroke: "#ea580c",
      darkFill: "#c2410c",
      darkStroke: "#ea580c",
    });
  });

  // =========================================================================
  // 2. GORNJI BUFFER BLOKOVI ZONA P (101A–112C)
  // =========================================================================
  const zonePTopBuffers = [
    { code: "101A", door: "101", letter: "A", x: 238, y: 34, w: 23, h: 56, cols: 2, rows: 5, cap: 10 },
    { code: "101B_T", label: "101B", door: "101", letter: "B", x: 286, y: 34, w: 77, h: 22, cols: 8, rows: 2, cap: 16 },
    { code: "101B_B", label: "101B", door: "101", letter: "B", x: 286, y: 68, w: 77, h: 22, cols: 8, rows: 2, cap: 16 },
    { code: "102A_T", label: "102A", door: "102", letter: "A", x: 386, y: 34, w: 76, h: 22, cols: 7, rows: 2, cap: 14 },
    { code: "102A_B", label: "102A", door: "102", letter: "A", x: 386, y: 68, w: 76, h: 22, cols: 7, rows: 2, cap: 14 },
    { code: "103A_T", label: "103A", door: "103", letter: "A", x: 486, y: 34, w: 44, h: 22, cols: 4, rows: 2, cap: 8 },
    { code: "103A_B", label: "103A", door: "103", letter: "A", x: 486, y: 68, w: 44, h: 22, cols: 4, rows: 2, cap: 8 },
    { code: "104A_T", label: "104A", door: "104", letter: "A", x: 536, y: 34, w: 44, h: 22, cols: 4, rows: 2, cap: 8 },
    { code: "104A_B", label: "104A", door: "104", letter: "A", x: 536, y: 68, w: 44, h: 22, cols: 4, rows: 2, cap: 8 },
    { code: "104B_T", label: "104B", door: "104", letter: "B", x: 604, y: 34, w: 34, h: 22, cols: 3, rows: 2, cap: 6 },
    { code: "104B_B", label: "104B", door: "104", letter: "B", x: 604, y: 68, w: 34, h: 22, cols: 3, rows: 2, cap: 6 },
    { code: "105A_T", label: "105A", door: "105", letter: "A", x: 643, y: 34, w: 55, h: 22, cols: 5, rows: 2, cap: 10 },
    { code: "105A_B", label: "105A", door: "105", letter: "A", x: 643, y: 68, w: 55, h: 22, cols: 5, rows: 2, cap: 10 },
    { code: "105B_T", label: "105B", door: "105", letter: "B", x: 721, y: 34, w: 44, h: 22, cols: 4, rows: 2, cap: 8 },
    { code: "105B_B", label: "105B", door: "105", letter: "B", x: 721, y: 68, w: 44, h: 22, cols: 4, rows: 2, cap: 8 },
    { code: "106A_T", label: "106A", door: "106", letter: "A", x: 771, y: 34, w: 44, h: 22, cols: 4, rows: 2, cap: 8 },
    { code: "106A_B", label: "106A", door: "106", letter: "A", x: 771, y: 68, w: 44, h: 22, cols: 4, rows: 2, cap: 8 },
    { code: "106B_T", label: "106B", door: "106", letter: "B", x: 839, y: 34, w: 44, h: 22, cols: 4, rows: 2, cap: 8 },
    { code: "106B_B", label: "106B", door: "106", letter: "B", x: 839, y: 68, w: 44, h: 22, cols: 4, rows: 2, cap: 8 },
    { code: "106C_T", label: "106C", door: "106", letter: "C", x: 896, y: 34, w: 44, h: 22, cols: 4, rows: 2, cap: 8 },
    { code: "106C_B", label: "106C", door: "106", letter: "C", x: 896, y: 68, w: 44, h: 22, cols: 4, rows: 2, cap: 8 },
    // Vertikalni blokovi 107–112
    { code: "107A", door: "107", letter: "A", x: 960, y: 34, w: 11, h: 56, cols: 1, rows: 5, cap: 5 },
    { code: "107B", door: "107", letter: "B", x: 971, y: 34, w: 11, h: 56, cols: 1, rows: 5, cap: 5 },
    { code: "107C", door: "107", letter: "C", x: 982, y: 34, w: 11, h: 56, cols: 1, rows: 5, cap: 5 },
    { code: "107D", door: "107", letter: "D", x: 1015, y: 34, w: 10, h: 56, cols: 1, rows: 5, cap: 5 },
    { code: "107E", door: "107", letter: "E", x: 1025, y: 45, w: 10, h: 45, cols: 1, rows: 4, cap: 4 },
    { code: "108A", door: "108", letter: "A", x: 1056, y: 45, w: 10, h: 45, cols: 1, rows: 4, cap: 4 },
    { code: "108B", door: "108", letter: "B", x: 1066, y: 45, w: 10, h: 45, cols: 1, rows: 4, cap: 4 },
    { code: "108C", door: "108", letter: "C", x: 1076, y: 45, w: 10, h: 45, cols: 1, rows: 4, cap: 4 },
    { code: "109A", door: "109", letter: "A", x: 1109, y: 34, w: 10, h: 56, cols: 1, rows: 5, cap: 5 },
    { code: "109B", door: "109", letter: "B", x: 1119, y: 34, w: 10, h: 56, cols: 1, rows: 5, cap: 5 },
    { code: "110A", door: "110", letter: "A", x: 1150, y: 34, w: 10, h: 56, cols: 1, rows: 5, cap: 5 },
    { code: "110B", door: "110", letter: "B", x: 1160, y: 34, w: 10, h: 56, cols: 1, rows: 5, cap: 5 },
    { code: "111A", door: "111", letter: "A", x: 1192, y: 34, w: 10, h: 56, cols: 1, rows: 5, cap: 5 },
    { code: "111B", door: "111", letter: "B", x: 1202, y: 34, w: 10, h: 56, cols: 1, rows: 5, cap: 5 },
    { code: "111C", door: "111", letter: "C", x: 1212, y: 34, w: 10, h: 56, cols: 1, rows: 5, cap: 5 },
    { code: "112A", door: "112", letter: "A", x: 1244, y: 34, w: 11, h: 56, cols: 1, rows: 5, cap: 5 },
    { code: "112B", door: "112", letter: "B", x: 1255, y: 34, w: 11, h: 56, cols: 1, rows: 5, cap: 5 },
    { code: "112C", door: "112", letter: "C", x: 1266, y: 34, w: 11, h: 56, cols: 1, rows: 5, cap: 5 },
  ];

  zonePTopBuffers.forEach((b) => {
    elements.push({
      id: `buf_${b.code}`,
      type: "buffer",
      zone: "P",
      code: b.label || b.code,
      label: b.label || b.code,
      doorNumber: b.door,
      letter: b.letter,
      capacity: b.cap,
      cols: b.cols,
      rows: b.rows,
      direction: "ULAZ",
      labelPos: "bottom",
      x: b.x,
      y: b.y,
      width: b.w,
      height: b.h,
      fill: "#f8fafc",
      stroke: "#475569",
      darkFill: "#1e293b",
      darkStroke: "#64748b",
    });
  });

  // =========================================================================
  // 3. GORNJI BUFFER BLOKOVI ZONA V (113A–121C)
  // =========================================================================
  const zoneVTopBuffers = [
    { code: "113A", door: "113", letter: "A", x: 1434, y: 44, w: 10, h: 52, dir: "ULAZ" },
    { code: "113B", door: "113", letter: "B", x: 1444, y: 44, w: 10, h: 52, dir: "ULAZ" },
    { code: "113C", door: "113", letter: "C", x: 1477, y: 44, w: 10, h: 52, dir: "ULAZ" },
    { code: "113D", door: "113", letter: "D", x: 1487, y: 44, w: 10, h: 52, dir: "ULAZ" },
    { code: "113E", door: "113", letter: "E", x: 1497, y: 44, w: 10, h: 52, dir: "ULAZ" },
    ...[
      { door: "114", x: 1532, dir: "ULAZ" },
      { door: "115", x: 1586, dir: "ULAZ" },
      { door: "116", x: 1639, dir: "IZLAZ" },
      { door: "117", x: 1691, dir: "IZLAZ" },
      { door: "118", x: 1744, dir: "IZLAZ" },
      { door: "119", x: 1797, dir: "IZLAZ" },
      { door: "120", x: 1850, dir: "IZLAZ" },
      { door: "121", x: 1903, dir: "IZLAZ" },
    ].flatMap((d) =>
      ["A", "B", "C"].map((ltr, idx) => ({
        code: `${d.door}${ltr}`,
        door: d.door,
        letter: ltr,
        x: d.x + idx * 10,
        y: 44,
        w: 10,
        h: 52,
        dir: d.dir,
      }))
    ),
  ];

  zoneVTopBuffers.forEach((b) => {
    elements.push({
      id: `buf_${b.code}`,
      type: "buffer",
      zone: "V",
      code: b.code,
      label: b.code,
      doorNumber: b.door,
      letter: b.letter,
      capacity: 5,
      cols: 1,
      rows: 5,
      direction: b.dir,
      labelPos: "bottom",
      x: b.x,
      y: b.y,
      width: b.w,
      height: b.h,
      fill: "#f8fafc",
      stroke: "#475569",
      darkFill: "#1e293b",
      darkStroke: "#64748b",
    });
  });

  // =========================================================================
  // 4. DONJE RAMPE (201–236) + BUFFER STUPCI
  // =========================================================================
  const bottomRamps = [
    // Zona P (201–219)
    { doorNumber: "201", x: 173, left: ["A", "B", "C"], right: [], zone: "P", cap: 8, dir: "IZLAZ" },
    { doorNumber: "202", x: 226, left: ["A", "B", "C"], right: ["D", "E"], zone: "P", cap: 8, dir: "IZLAZ" },
    { doorNumber: "203", x: 267, left: ["A", "B"], right: [], zone: "P", cap: 8, dir: "IZLAZ" },
    { doorNumber: "204", x: 349, left: ["A", "B"], right: ["C", "D"], zone: "P", cap: 8, dir: "IZLAZ" },
    { doorNumber: "205", x: 390, left: ["A", "B"], right: [], zone: "P", cap: 8, dir: "IZLAZ" },
    { doorNumber: "206", x: 473, left: ["A", "B", "C"], right: ["D", "E"], zone: "P", cap: 8, dir: "IZLAZ" },
    { doorNumber: "207", x: 514, left: ["A", "B", "C"], right: [], zone: "P", cap: 8, dir: "IZLAZ" },
    { doorNumber: "208", x: 596, left: ["A", "B"], right: [], zone: "P", cap: 8, dir: "IZLAZ" },
    { doorNumber: "209", x: 637, left: ["A", "B"], right: ["C", "D"], zone: "P", cap: 8, dir: "IZLAZ" },
    { doorNumber: "210", x: 726, left: ["A", "B", "C"], right: ["D", "E"], zone: "P", cap: 8, dir: "IZLAZ" },
    { doorNumber: "211", x: 767, left: ["A", "B", "C"], right: [], zone: "P", cap: 8, dir: "IZLAZ" },
    { doorNumber: "212", x: 849, left: ["A", "B"], right: ["C", "D"], zone: "P", cap: 8, dir: "IZLAZ" },
    { doorNumber: "213", x: 890, left: ["A", "B"], right: [], zone: "P", cap: 8, dir: "IZLAZ" },
    { doorNumber: "214", x: 973, left: ["A", "B"], right: ["C", "D"], zone: "P", cap: 8, dir: "IZLAZ" },
    { doorNumber: "215", x: 1014, left: ["A", "B", "C"], right: [], zone: "P", cap: 8, dir: "IZLAZ" },
    { doorNumber: "216", x: 1067, left: ["A", "B"], right: [], zone: "P", cap: 8, dir: "IZLAZ" },
    { doorNumber: "217", x: 1108, left: ["A", "B"], right: [], zone: "P", cap: 8, dir: "IZLAZ" },
    { doorNumber: "218", x: 1149, left: ["A", "B"], right: [], zone: "P", cap: 8, dir: "IZLAZ" },
    { doorNumber: "219", x: 1190, left: ["A", "B", "C"], right: [], zone: "P", cap: 8, dir: "IZLAZ" },
    // Zona S (220–230)
    { doorNumber: "220", x: 1419, left: ["A", "B", "C", "D", "E"], right: [], zone: "S", cap: 8, dir: "ULAZ" },
    { doorNumber: "221", x: 1467, left: ["A", "B", "C"], right: [], zone: "S", cap: 8, dir: "ULAZ" },
    { doorNumber: "222", x: 1513, left: ["A", "B", "C"], right: [], zone: "S", cap: 8, dir: "ULAZ" },
    { doorNumber: "223", x: 1561, left: ["A", "B", "C"], right: [], zone: "S", cap: 8, dir: "IZLAZ" },
    { doorNumber: "224", x: 1608, left: ["A", "B", "C"], right: [], zone: "S", cap: 8, dir: "IZLAZ" },
    { doorNumber: "225", x: 1655, left: ["A", "B", "C"], right: [], zone: "S", cap: 8, dir: "IZLAZ" },
    { doorNumber: "226", x: 1702, left: ["A", "B", "C"], right: [], zone: "S", cap: 8, dir: "IZLAZ" },
    { doorNumber: "227", x: 1749, left: ["A", "B", "C"], right: [], zone: "S", cap: 8, dir: "IZLAZ" },
    { doorNumber: "228", x: 1796, left: ["A", "B", "C"], right: [], zone: "S", cap: 8, dir: "IZLAZ" },
    { doorNumber: "229", x: 1843, left: ["A", "B", "C"], right: [], zone: "S", cap: 8, dir: "IZLAZ" },
    { doorNumber: "230", x: 1890, left: ["A", "B", "C"], right: ["D", "E", "F"], zone: "S", cap: 8, dir: "IZLAZ" },
    // Zona Z (231–236)
    { doorNumber: "231", x: 2072, left: ["A", "B", "C"], right: [], zone: "Z", cap: 5, dir: "ULAZ" },
    { doorNumber: "232", x: 2125, left: ["A", "B"], right: [], zone: "Z", cap: 5, dir: "ULAZ" },
    { doorNumber: "233", x: 2179, left: ["A", "B"], right: [], zone: "Z", cap: 5, dir: "IZLAZ" },
    { doorNumber: "234", x: 2231, left: ["A", "B"], right: [], zone: "Z", cap: 5, dir: "IZLAZ" },
    { doorNumber: "235", x: 2284, left: ["A", "B"], right: [], zone: "Z", cap: 5, dir: "IZLAZ" },
    { doorNumber: "236", x: 2337, left: ["A", "B"], right: ["C", "D"], zone: "Z", cap: 5, dir: "IZLAZ" },
  ];

  bottomRamps.forEach((d) => {
    const zoneName =
      d.zone === "P" ? "Ambijent / Prehrana" : d.zone === "S" ? "Svježi Program / Meso" : "Hladnjača (-27°C)";
    const allLetters = [...d.left, ...d.right];
    const spotW = 10;
    const spotH = d.cap * spotW; // 80px za P/S, 50px za Z
    const spotY = d.zone === "Z" ? 1272 : d.zone === "S" ? 1265 : 1280;

    elements.push({
      id: `ramp_${d.doorNumber}`,
      type: "ramp",
      zone: d.zone,
      zoneName,
      doorNumber: d.doorNumber,
      code: d.doorNumber,
      label: `Rampa ${d.doorNumber}`,
      direction: d.dir,
      position: "bottom",
      totalCapacity: allLetters.length * d.cap,
      bufferSpots: allLetters.map((ltr) => ({
        code: `${d.doorNumber}${ltr}`,
        letter: ltr,
        capacity: d.cap,
        zone: d.zone,
        type: d.dir,
      })),
      x: d.x,
      y: 1378,
      width: 17,
      height: 18,
      fill: "#bfdbfe",
      stroke: "#3b82f6",
      darkFill: "#0284c7",
      darkStroke: "#38bdf8",
    });

    // Lijevi buffer stupac (poravnat uz lijevu stranu rampe)
    if (d.left.length > 0) {
      const startX = d.x - d.left.length * spotW - 2;
      d.left.forEach((ltr, idx) => {
        const code = `${d.doorNumber}${ltr}`;
        elements.push({
          id: `buf_${code}`,
          type: "buffer",
          zone: d.zone,
          code,
          label: code,
          doorNumber: d.doorNumber,
          letter: ltr,
          capacity: d.cap,
          cols: 1,
          rows: d.cap,
          direction: d.dir,
          labelPos: "top",
          x: startX + idx * spotW,
          y: spotY,
          width: spotW,
          height: spotH,
          fill: "#f8fafc",
          stroke: "#475569",
          darkFill: "#1e293b",
          darkStroke: "#64748b",
        });
      });
    }

    // Desni buffer stupac (ako postoji)
    if (d.right.length > 0) {
      const startX = d.x + 19;
      d.right.forEach((ltr, idx) => {
        const code = `${d.doorNumber}${ltr}`;
        elements.push({
          id: `buf_${code}`,
          type: "buffer",
          zone: d.zone,
          code,
          label: code,
          doorNumber: d.doorNumber,
          letter: ltr,
          capacity: d.cap,
          cols: 1,
          rows: d.cap,
          direction: d.dir,
          labelPos: "top",
          x: startX + idx * spotW,
          y: spotY,
          width: spotW,
          height: spotH,
          fill: "#f8fafc",
          stroke: "#475569",
          darkFill: "#1e293b",
          darkStroke: "#64748b",
        });
      });
    }
  });

  // =========================================================================
  // 5. CROSS-DOCK PODNE PALETNE MREŽE (X-DOCK U ZONI P, DESNO OD P16)
  // =========================================================================
  const xdockTracks = [
    { id: "xd1", x: 1018 },
    { id: "xd2", x: 1058 },
    { id: "xd3", x: 1099 },
  ];
  const xdockBlocks = [
    { id: "b1", y: 124, rows: 9, cellH: 20 },
    { id: "b2", y: 342, rows: 13, cellH: 20 },
    { id: "b3", y: 654, rows: 14, cellH: 20 },
    { id: "b4", y: 974, rows: 10, cellH: 20 },
  ];

  xdockTracks.forEach((tr, tIdx) => {
    xdockBlocks.forEach((blk) => {
      const code = `XD-${tIdx + 1}-${blk.id.toUpperCase()}`;
      elements.push({
        id: `xdock_${tr.id}_${blk.id}`,
        type: "buffer",
        zone: "P",
        code,
        label: `X-Dock Traka ${tIdx + 1}`,
        capacity: blk.rows * 2,
        cols: 2,
        rows: blk.rows,
        direction: "CROSS-DOCK",
        labelPos: "none",
        x: tr.x,
        y: blk.y,
        width: 26,
        height: blk.rows * blk.cellH,
        fill: "#f8fafc",
        stroke: "#64748b",
        darkFill: "#1e293b",
        darkStroke: "#475569",
      });
    });
  });

  // Desna X-Dock zona uz srednji zid (iznad Punionice u Zoni P)
  [
    { id: "xd_wall_1", y: 240, rows: 4, w: 50, h: 64 },
    { id: "xd_wall_2", y: 312, rows: 4, w: 50, h: 64 },
    { id: "xd_wall_3", y: 392, rows: 4, w: 50, h: 64 },
    { id: "xd_wall_4", y: 472, rows: 4, w: 50, h: 64 },
    { id: "xd_wall_5", y: 552, rows: 4, w: 50, h: 64 },
    { id: "xd_wall_6", y: 642, rows: 4, w: 50, h: 64 },
    { id: "xd_wall_7", y: 722, rows: 4, w: 50, h: 64 },
  ].forEach((blk, idx) => {
    elements.push({
      id: blk.id,
      type: "buffer",
      zone: "P",
      code: `XD-ZID-${idx + 1}`,
      label: `X-Dock Zid ${idx + 1}`,
      capacity: blk.rows * 4,
      cols: 4,
      rows: blk.rows,
      direction: "CROSS-DOCK",
      labelPos: "none",
      x: 1236,
      y: blk.y,
      width: blk.w,
      height: blk.h,
      fill: "#f8fafc",
      stroke: "#64748b",
      darkFill: "#1e293b",
      darkStroke: "#475569",
    });
  });

  return elements;
}
