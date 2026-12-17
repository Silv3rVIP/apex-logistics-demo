export const dynamic = "force-static";

export default function manifest() {
  return {
    name: "Enterprise Logistics KPI | APEX-LOGISTIKA (Demo)",
    short_name: "APEX-LOGISTIKA",
    description:
      "Interaktivni portfolio demo enterprise logističke i BI platforme (Apex Retail d.o.o. — 100% sintetički podaci).",
    start_url: "/apex-logistics-demo/",
    display: "standalone",
    orientation: "any",
    background_color: "#090D16",
    theme_color: "#090D16",
    icons: [
      {
        src: "/apex-logistics-demo/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any maskable",
      },
    ],
  };
}
