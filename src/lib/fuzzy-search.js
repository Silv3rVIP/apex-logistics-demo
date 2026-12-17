/**
 * High-Performance Fuzzy Search & Synonym Matching Engine
 * Handles diacritics, typos, multi-word queries, and warehouse terminology.
 */

// Normalized synonym mapping for logistics terms
const SYNONYMS = {
  "zapadni-terminal": ["ldc zapadni-terminal", "900", "centrala", "ldc1"],
  blazuj: ["ldc blažuj", "902", "blazuj", "ldc2"],
  kalk: ["kalkulacija", "kalkulacije", "k0", "k1", "zaduzenje"],
  otpis: ["rashod", "ostecenje", "lom", "kvar", "kalo", "rastur"],
  otp: ["dostava", "tehnika", "namjestaj", "namještaj", "kucna dostava", "kućna dostava", "isporuka", "cm", "otpremnica"],
  povrat: ["povratnica", "reklamacija", "vracanje"],
  voce: ["voće i povrće", "vip", "svjezi program"],
  meso: ["svjeze meso", "mesnica"],
  zapisnik: ["zapisnici", "reklamacija", "visak", "manjak", "osteceno"],
  deklarisanje: ["deklaracije", "etiketiranje", "wms", "norma", "deklarant"],
  tuzla: ["regija tuzla", "dc tuzla", "tz"],
  sarajevo: ["regija sarajevo", "sa"],
  mostar: ["regija mostar", "mo"],
  banjaluka: ["regija banja luka", "bl"],
  bihac: ["regija bihać", "bi"],
};

export function normalizeSearchString(str) {
  if (!str) return "";
  return String(str)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "dj")
    .replace(/ć/g, "c")
    .replace(/č/g, "c")
    .replace(/ž/g, "z")
    .replace(/š/g, "s")
    .trim();
}

/**
 * Calculates Levenshtein distance between two normalized strings.
 */
function levenshteinDistance(s1, s2) {
  if (s1 === s2) return 0;
  if (s1.length === 0) return s2.length;
  if (s2.length === 0) return s1.length;

  const v0 = new Array(s2.length + 1);
  const v1 = new Array(s2.length + 1);

  for (let i = 0; i <= s2.length; i++) v0[i] = i;

  for (let i = 0; i < s1.length; i++) {
    v1[0] = i + 1;
    for (let j = 0; j < s2.length; j++) {
      const cost = s1[i] === s2[j] ? 0 : 1;
      v1[j + 1] = Math.min(v1[j] + 1, v0[j + 1] + 1, v0[j] + cost);
    }
    for (let j = 0; j <= s2.length; j++) v0[j] = v1[j];
  }
  return v1[s2.length];
}

/**
 * Computes match score between query and target string.
 * Returns score from 0 (no match) to 1 (exact match).
 */
export function fuzzyMatchScore(query, target) {
  if (!query || !target) return 0;

  const nQuery = normalizeSearchString(query);
  const nTarget = normalizeSearchString(target);

  // Exact or prefix match
  if (nTarget === nQuery) return 1.0;
  if (nTarget.startsWith(nQuery)) return 0.95;
  if (nTarget.includes(nQuery)) return 0.85;

  // Multi-word token match
  const qTokens = nQuery.split(/\s+/).filter(Boolean);
  const tTokens = nTarget.split(/\s+/).filter(Boolean);

  let tokenMatches = 0;
  for (const q of qTokens) {
    // Check direct substring
    if (nTarget.includes(q)) {
      tokenMatches++;
      continue;
    }

    // Check synonyms
    let synonymMatched = false;
    for (const [canonical, syns] of Object.entries(SYNONYMS)) {
      if (q === canonical || syns.includes(q)) {
        if (nTarget.includes(canonical) || syns.some((s) => nTarget.includes(s))) {
          tokenMatches += 0.9;
          synonymMatched = true;
          break;
        }
      }
    }
    if (synonymMatched) continue;

    // Check fuzzy typo match on individual words
    const minDistance = Math.min(...tTokens.map((t) => levenshteinDistance(q, t)));
    const maxAllowedDistance = q.length > 4 ? 2 : (q.length > 2 ? 1 : 0);
    if (minDistance <= maxAllowedDistance) {
      tokenMatches += 0.75;
    }
  }

  const score = tokenMatches / qTokens.length;
  return score >= 0.6 ? score : 0;
}

/**
 * Filters and ranks items based on fuzzy search across one or more fields.
 */
export function fuzzyFilter(items, query, fieldExtractors = [(x) => x]) {
  if (!query || !query.trim() || !Array.isArray(items)) return items;

  const scored = [];

  for (const item of items) {
    let bestScore = 0;
    for (const extractor of fieldExtractors) {
      const val = typeof extractor === "function" ? extractor(item) : item[extractor];
      if (typeof val === "string") {
        const score = fuzzyMatchScore(query, val);
        if (score > bestScore) bestScore = score;
      }
    }

    if (bestScore > 0) {
      scored.push({ item, score: bestScore });
    }
  }

  // Sort by highest match score descending
  scored.sort((a, b) => b.score - a.score);
  return scored.map((s) => s.item);
}
