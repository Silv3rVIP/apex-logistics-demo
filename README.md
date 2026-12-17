# Apex Logistics Intelligence — Interactive Enterprise Sandbox

> **100% Synthetic ("Virtual") Demonstration Dataset** — No real-world or proprietary company data is included in this repository. All stores, suppliers, routes, volumes, and telemetry values are deterministically generated in the browser.

**Live Interactive Demo:** https://silv3rvip.github.io/apex-logistics-demo/  
**Author:** [Silvio Suljić](https://www.linkedin.com/in/silvio-sulji%C4%87/) — Senior Data Engineer & Full-Stack Solutions Architect (Tuzla, BiH)

---

## What This Sandbox Demonstrates

This standalone web application showcases the core architectural patterns I design and ship in enterprise logistics, data warehousing, and full-stack BI platforms:

1. **Columnar Payload Serialization (`src/tabular-pack.js`)**  
   Eliminates repeated JSON keys across 25,000+ rows to enforce a strict **Sub-2MB API SLA** (~65–75% wire-size reduction). Click **SQL & Architecture Blueprint** in the app header to inspect live byte savings.
2. **Dual-Layer Client Caching (`src/indexed-db-cache.js`)**  
   Versioned L1 (in-memory RAM) + L2 (`IndexedDB`) cache delivering **<50ms** reloads across 25,000 synthetic rows with zero repeated network egress. Use the **Benchmark L2 Cache** button in the top bar to compare Cold vs. Cached load times live.
3. **Executive Overview & Forensic Anomaly Quarantine**  
   12-month multi-temperature volume and SLA visualization paired with an automated ERP anomaly quarantine inspector (demonstrating how non-standard supplier keys, orphaned cross-dock transfers, and OOS patterns are trapped prior to financial aggregation).
4. **Live Multi-Temperature Fleet GPS Map (Leaflet GIS)**  
   Interactive dispatch map animating 10 multi-temperature vehicles (`-18°C Frozen`, `+4°C Fresh`, `Ambient Dry`) with live cold-chain sensor popups and route telemetry.
5. **2D Warehouse CAD & WMS Zone Heatmap**  
   Clickable SVG blueprint of a multi-temperature distribution center (Ambient High-Bay, +4°C Fresh, -18°C Vault, Cross-Dock/LIFO Staging, and 12 loading docks).
6. **Live RBAC & Row-Level Security (RLS) Simulator**  
   Switch between 4 roles (`Solutions Architect`, `Logistics Manager`, `Store Analyst`, `B2B Carrier Partner`) to observe real-time module locking, financial column masking, export enforcement, and simulated B2B token-exchange JWT claims.

## Local Run

No build step required — serve with any static server:

```bash
npx serve .
```
