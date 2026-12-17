// Sintetički Plan Distribucije po šiframa maloprodajnih jedinica (Apex Retail d.o.o.)
const DAY_SCHEDULES = [
  { pon: "06:00", uto: "06:30", sri: "06:00", cet: "06:30", pet: "06:00", sub: "07:00", ned: "-" },
  { pon: "07:30", uto: "-", sri: "07:30", cet: "-", pet: "07:30", sub: "08:00", ned: "-" },
  { pon: "05:30", uto: "05:30", sri: "05:30", cet: "05:30", pet: "05:30", sub: "06:00", ned: "-" },
  { pon: "-", uto: "08:00", sri: "-", cet: "08:00", pet: "-", sub: "08:30", ned: "-" },
];

export const DISTRIBUTION_PLAN_BY_PJ = {};

for (let i = 101; i <= 145; i++) {
  const sched = DAY_SCHEDULES[i % DAY_SCHEDULES.length];
  const hub = i <= 118 ? "LDC Tuzla" : i <= 132 ? "LDC Sarajevo" : i <= 139 ? "DC Mostar" : "DC Krajina";
  DISTRIBUTION_PLAN_BY_PJ[String(i)] = {
    pj: i,
    hub,
    regija: hub,
    frekvencija: i % 2 === 0 ? "5x sedmično" : "3x sedmično",
    prehrana: sched,
    svjeze: DAY_SCHEDULES[(i + 1) % DAY_SCHEDULES.length],
    vip: DAY_SCHEDULES[(i + 2) % DAY_SCHEDULES.length],
    zaledjeno: { pon: "-", uto: "09:00", sri: "-", cet: "09:00", pet: "-", sub: "-", ned: "-" },
    neprehrana: { pon: "10:00", uto: "-", sri: "-", cet: "10:00", pet: "-", sub: "-", ned: "-" },
  };
}
