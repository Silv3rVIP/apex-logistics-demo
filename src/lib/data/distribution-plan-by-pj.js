// Sintetički Plan Distribucije po šiframa maloprodajnih jedinica (usklađeno sa distribution-plan-by-pj.json)
export const DISTRIBUTION_PLAN_BY_PJ = {};

for (let i = 101; i <= 145; i++) {
  const ldc = i <= 118 ? "LDC Tuzla" : i <= 132 ? "LDC Sarajevo" : i <= 139 ? "DC Mostar" : "DC Krajina";
  const ambRuns = i % 2 === 0 ? 5 : 3;
  const svjezeRuns = 6;
  const minusRuns = 2;
  DISTRIBUTION_PLAN_BY_PJ[String(i)] = {
    pjCode: i,
    pjName: `Apex Poslovnica ${i}`,
    ldc,
    ambRuns,
    svjezeRuns,
    minusRuns,
    totalRuns: ambRuns + svjezeRuns + minusRuns,
    activeDaysCount: 6,
    linesCount: 4,
  };
}
