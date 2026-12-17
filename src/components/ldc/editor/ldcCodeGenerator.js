/**
 * LDC Layout Code Generator
 * Generiše čisti React SVG JSX kod na osnovu elemenata kreiranih u Edit Mod-u.
 * Podržava generisanje koda za čitavo skladište (Sve zone) ili pojedinačne zone.
 */

import { computeRackLayout } from "./ldcRackHelper";

export function generateJsxFromElements(elements = [], scope = "ALL") {
  if (!elements || elements.length === 0) {
    return `// Nema dodanih elemenata za opseg: ${scope}`;
  }

  // Filter elements by scope if not "ALL"
  let filtered = elements;
  if (scope === "WALLS") {
    filtered = elements.filter((e) => e.type === "wall");
  } else if (scope === "ROOMS") {
    filtered = elements.filter((e) => e.type === "room");
  } else if (scope !== "ALL") {
    filtered = elements.filter((e) => {
      if (e.zone === scope) return true;
      // Auto-detect zone by X / Y coordinates if not explicitly set
      if (!e.zone || e.zone === "ALL") {
        if (scope === "P" && e.x < 1290) return true;
        if (scope === "V" && e.x >= 1290 && e.y < 712 && e.x < 2010) return true;
        if (scope === "Z" && e.x >= 2010 && e.y >= 712) return true;
        if (scope === "S" && e.x >= 1290 && e.x < 2010 && e.y >= 712) return true;
      }
      return false;
    });
  }

  if (filtered.length === 0) {
    return `// Nema dodanih elemenata za opseg ${scope} (ukupno ${elements.length} elemenata u drugom opsegu)`;
  }

  const lines = [
    `// =========================================================================`,
    `// AUTOMATSKI GENERISANI KOD IZ LDC EDIT MOD-A`,
    `// Opseg: ${scope === "ALL" ? "ČITAVO SKLADIŠTE (SVE ZONE)" : `ZONA ${scope}`}`,
    `// Generisano: ${new Date().toLocaleString("bs-BA")}`,
    `// Broj elemenata: ${filtered.length}`,
    `// =========================================================================`,
    ``,
    `<g id="customElements_${scope}">`,
  ];

  filtered.forEach((el, idx) => {
    const x = Math.round(el.x);
    const y = Math.round(el.y);
    const w = Math.round(el.width);
    const h = Math.round(el.height);
    const fill = el.fill || "#fff2cc";
    const stroke = el.stroke || "#d6b656";
    const label = el.label || "";
    const id = el.id || `el_${idx}`;

    if (el.type === "wall") {
      lines.push(`  {/* Zid / Pregrada: ${label || id} */}`);
      lines.push(
        `  <rect id="${id}" x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" strokeWidth="${el.strokeWidth ?? 2.5}" />`
      );
    } else if (el.type === "room") {
      lines.push(`  {/* Prostorija: ${label} */}`);
      lines.push(`  <g id="${id}">`);
      lines.push(
        `    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" strokeWidth="${el.strokeWidth ?? 2}" rx="${el.rx !== undefined ? el.rx : 4}" />`
      );
      if (label) {
        lines.push(
          `    <text x="${x + w / 2}" y="${y + h / 2 + 4}" fill="#f1f5f9" fontSize="${Math.max(8, Math.min(13, Math.round(w / 12)))}" fontWeight="bold" textAnchor="middle">${label}</text>`
        );
      }
      lines.push(`  </g>`);
    } else if (el.type === "rack") {
      const layout = computeRackLayout(el);
      const { bays, slotsCount, currentStrokeWidth, currentRx, items } = layout;
      const baysCount = bays.length;
      const currentStroke = el.stroke === "none" ? "none" : (el.stroke || "#cbd5e1");
      const isTransparent = el.fill === "none";
      const bayFill = isTransparent ? "transparent" : (el.fill || "#f1f5f9");
      const slotFill = isTransparent ? "transparent" : "#ffffff";

      lines.push(`  {/* Blok stalaža: ${label || id} (${baysCount} stalaža: ${bays.join(", ")}, ${slotsCount} polja po stalaži) */}`);
      lines.push(`  <g id="${id}" className="cursor-pointer hover:opacity-95">`);

      items.forEach(({ bayNum, header, slots }) => {
        const hdrRotate = header.rotateDeg ? ` transform="rotate(${header.rotateDeg} ${header.textX.toFixed(1)} ${header.textY.toFixed(1)})"` : "";
        lines.push(`    {/* Stalaža ${bayNum} - Zaglavlje */}`);
        lines.push(`    <rect x="${header.x.toFixed(1)}" y="${header.y.toFixed(1)}" width="${header.width.toFixed(1)}" height="${header.height.toFixed(1)}" rx="${currentRx}" fill="${bayFill}" stroke="${currentStroke}" strokeWidth="${currentStrokeWidth}" />`);
        lines.push(`    <text x="${header.textX.toFixed(1)}" y="${header.textY.toFixed(1)}" fill="#0369a1" fontSize="${header.fontSize}" fontWeight="bold" textAnchor="middle" dominantBaseline="central"${hdrRotate} fontFamily="monospace">${bayNum}</text>`);

        slots.forEach((slot) => {
          const slotRotate = slot.rotateDeg ? ` transform="rotate(${slot.rotateDeg} ${slot.textX.toFixed(1)} ${slot.textY.toFixed(1)})"` : "";
          lines.push(`    <rect x="${slot.x.toFixed(1)}" y="${slot.y.toFixed(1)}" width="${slot.width.toFixed(1)}" height="${slot.height.toFixed(1)}" rx="${currentRx}" fill="${slotFill}" stroke="${currentStroke}" strokeWidth="${currentStrokeWidth}" />`);
          lines.push(`    <text x="${slot.textX.toFixed(1)}" y="${slot.textY.toFixed(1)}" fill="#0284c7" fontSize="${slot.fontSize}" fontWeight="bold" textAnchor="middle" dominantBaseline="central"${slotRotate} fontFamily="monospace">${slot.letter}</text>`);
        });
      });
      lines.push(`  </g>`);
    } else if (el.type === "ramp") {
      lines.push(`  {/* Rampa: ${el.doorNumber || label} (${el.direction || "IZLAZ"}) */}`);
      lines.push(`  <g id="${id}" className="cursor-pointer">`);
      lines.push(`    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${fill}" stroke="${stroke}" strokeWidth="0.8" />`);
      lines.push(`    <text x="${x + w / 2}" y="${y + h / 2}" fill="#0f172a" fontSize="6.5" fontWeight="bold" textAnchor="middle" dominantBaseline="central" fontFamily="monospace">${el.doorNumber || label}</text>`);
      lines.push(`  </g>`);
    } else if (el.type === "buffer") {
      lines.push(`  {/* Buffer / X-Dock: ${el.code || label} (${el.cols || 1}x${el.rows || 5}) */}`);
      lines.push(`  <g id="${id}" className="cursor-pointer">`);
      lines.push(`    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" strokeWidth="0.8" />`);
      lines.push(`  </g>`);
    } else if (el.type === "door") {
      lines.push(`  {/* Vrata / Prolaz: ${el.code || label} */}`);
      lines.push(`  <g id="${id}" className="cursor-pointer">`);
      lines.push(`    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${el.fill || "#22c55e"}" stroke="${el.stroke || "#15803d"}" strokeWidth="0.4" />`);
      lines.push(`  </g>`);
    } else if (el.type === "aisle_badge") {
      lines.push(`  {/* Hodnik: ${el.code || label} */}`);
      lines.push(`  <g id="${id}" className="cursor-pointer">`);
      lines.push(`    <rect x="${x + w / 2 - 7}" y="${y + h / 2 - 7}" width="14" height="14" rx="2" fill="${el.fill || "#f4ad48"}" stroke="${el.stroke || "#d97706"}" strokeWidth="0.8" />`);
      lines.push(`    <text x="${x + w / 2}" y="${y + h / 2}" fill="${el.textColor || "#000000"}" fontSize="7.5" fontWeight="bold" textAnchor="middle" dominantBaseline="central" fontFamily="monospace">${el.aisleNumber || el.code}</text>`);
      lines.push(`  </g>`);
    } else {
      // Single Bay
      lines.push(`  {/* Pojedinačno polje: ${label || id} */}`);
      lines.push(`  <g id="${id}" className="cursor-pointer">`);
      lines.push(
        `    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" strokeWidth="${el.strokeWidth ?? 1}" rx="${el.rx || 0}" />`
      );
      if (label) {
        lines.push(
          `    <text x="${x + w / 2}" y="${y + h / 2 + 3.5}" fill="#0f172a" fontSize="${Math.min(9, Math.round(h * 0.4))}" fontWeight="bold" textAnchor="middle">${label}</text>`
        );
      }
      lines.push(`  </g>`);
    }
    lines.push(``);
  });

  lines.push(`</g>`);
  return lines.join("\n");
}
