export const POWERBI_REPORT_URL = "";

export async function sendTeamsKpiAlert(payload = {}) {
  return {
    success: true,
    simulated: true,
    message: "Demo režim: Microsoft Teams KPI obavijest je simulirana lokalno.",
    payload,
  };
}
