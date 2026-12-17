/**
 * Statistical Anomaly Detection Engine
 * Computes Z-scores and flags significant spikes in Otpis %, Povrat %, or Financial Discrepancies.
 */

export function computeColumnStats(rows, key) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return { mean: 0, stdDev: 0, min: 0, max: 0 };
  }

  const values = rows
    .map((r) => {
      const val = typeof r.data?.[key] !== "undefined" ? r.data[key] : r[key];
      return typeof val === "number" ? val : parseFloat(val);
    })
    .filter((v) => !isNaN(v) && isFinite(v));

  if (values.length === 0) {
    return { mean: 0, stdDev: 0, min: 0, max: 0 };
  }

  const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
  const variance =
    values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / (values.length > 1 ? values.length - 1 : 1);
  const stdDev = Math.sqrt(variance);

  return {
    mean,
    stdDev,
    min: Math.min(...values),
    max: Math.max(...values),
  };
}

/**
 * Checks if a specific metric value is an anomaly based on dataset distribution.
 */
export function detectAnomaly(value, stats, metricType = "default") {
  if (typeof value !== "number" || isNaN(value) || !stats || stats.stdDev === 0) {
    return { isAnomaly: false };
  }

  const zScore = (value - stats.mean) / stats.stdDev;

  // Domain-specific rules
  if (metricType === "otpis" || metricType === "otpisPct") {
    // Otpis percentage above 10% or Z-score > 2.2
    if (value > 0.15 || zScore > 2.5) {
      return {
        isAnomaly: true,
        severity: "danger",
        zScore: Math.round(zScore * 10) / 10,
        reason: `Kritičan otpis (${(value * 100).toFixed(1)}%) znatno iznad prosjeka (${(stats.mean * 100).toFixed(1)}%)`,
      };
    }
    if (value > 0.08 || zScore > 1.8) {
      return {
        isAnomaly: true,
        severity: "warning",
        zScore: Math.round(zScore * 10) / 10,
        reason: `Povišen otpis (${(value * 100).toFixed(1)}%) iznad uobičajene granice`,
      };
    }
  }

  if (metricType === "povrat" || metricType === "povratPct") {
    if (value > 0.20 || zScore > 2.5) {
      return {
        isAnomaly: true,
        severity: "danger",
        zScore: Math.round(zScore * 10) / 10,
        reason: `Visok povrat (${(value * 100).toFixed(1)}%) sa lokacije`,
      };
    }
  }

  if (metricType === "razlikaKM" || metricType === "koOdstupanje") {
    if (value > 5000 && zScore > 2.0) {
      return {
        isAnomaly: true,
        severity: "danger",
        zScore: Math.round(zScore * 10) / 10,
        reason: `Visoko finansijsko odstupanje (${new Intl.NumberFormat("bs-BA").format(value)} KM)`,
      };
    }
  }

  // Generic Z-score > 2.0
  if (zScore > 2.2) {
    return {
      isAnomaly: true,
      severity: zScore > 3.0 ? "danger" : "warning",
      zScore: Math.round(zScore * 10) / 10,
      reason: `Statističko odstupanje (+${zScore.toFixed(1)}σ od prosjeka)`,
    };
  }

  return { isAnomaly: false };
}
