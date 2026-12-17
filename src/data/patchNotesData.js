export const GITHUB_REPO_URL = "https://github.com/Silv3rVIP/apex-logistics-demo";
export const LATEST_VERSION = "v4.12.0";
export const TOTAL_COMMITS_COUNT = 148;
export const TOTAL_GROUPS_COUNT = 4;
export const TOTAL_VERSIONS_COUNT = 4;

export const PATCH_NOTE_GROUPS = [
  {
    id: "grp-412",
    version: "v4.12.0",
    date: "2026-10-15",
    title: "Cost-to-Serve R5, Dead Stock Aging & 3D LDC Heatmap",
    summary: "Uvedena ponderisana multi-drop kalkulacija troška dostave po trgovini, aging analiza zaliha 90+ dana i 3D CAD heatmap za LDC Tuzla i LDC Sarajevo.",
    type: "WEB",
    component: "Analitika & Mreža",
    commitsCount: 14,
    commits: [
      {
        hash: "a91f4c2",
        date: "2026-10-15",
        type: "WEB",
        component: "Cost-to-Serve",
        title: "Dodana Cost-to-Serve analitika profitabilnosti dostave po MPJ",
        author: "Silvio Suljić",
      },
      {
        hash: "7d3e810",
        date: "2026-10-12",
        type: "SQL",
        component: "Dead Stock",
        title: "Optimizovan pogled vw_DeadStock_Aging_LDC sa SARGable filterima",
        author: "Silvio Suljić",
      },
    ],
  },
  {
    id: "grp-411",
    version: "v4.11.0",
    date: "2026-09-28",
    title: "Dnevni Puls Prodaje & Out-of-Stock Detekcija",
    summary: "Automatska detekcija praznih polica (2+ dana bez prodaje uz aktivnu zalihu u LDC) i integracija sa Planom distribucije.",
    type: "BI",
    component: "Prodaja Pulse",
    commitsCount: 11,
    commits: [
      {
        hash: "5b1c209",
        date: "2026-09-28",
        type: "BI",
        component: "Fabric TMDL",
        title: "Dodane DAX mjere za OOS procjenu dnevnog gubitka prometa",
        author: "Silvio Suljić",
      },
    ],
  },
  {
    id: "grp-410",
    version: "v4.10.0",
    date: "2026-09-10",
    title: "Kolonski Wire Format (Sub-2MB SLA) & IndexedDB Keš",
    summary: "Smanjenje JSON payloada za 68% kroz tabular-pack kompresiju i 0ms Stale-While-Revalidate otvaranje velikih matrica.",
    type: "WEB",
    component: "Core Performance",
    commitsCount: 9,
    commits: [
      {
        hash: "c42d99a",
        date: "2026-09-10",
        type: "WEB",
        component: "Tabular Pack",
        title: "Implementiran packToColumnar/unpackFromColumnar za TSL, Zalihe i CD-Artikle",
        author: "Silvio Suljić",
      },
    ],
  },
  {
    id: "grp-409",
    version: "v4.9.0",
    date: "2026-08-22",
    title: "TV Komandni Centar & Live GPS Telemetrija Flote",
    summary: "Fullscreen broadcast prikaz za direkciju logistike sa rotirajućim KPI slajdovima i kartom BiH u realnom vremenu.",
    type: "SQL",
    component: "Dispečing & TV",
    commitsCount: 12,
    commits: [
      {
        hash: "f81b312",
        date: "2026-08-22",
        type: "SQL",
        component: "TSL ETL",
        title: "Atomska zamjena kroz #Staging za dbo.Pripremljeno_Isporuceno",
        author: "Silvio Suljić",
      },
    ],
  },
];

export const PATCH_NOTES = PATCH_NOTE_GROUPS.flatMap((g) => g.commits || []);
