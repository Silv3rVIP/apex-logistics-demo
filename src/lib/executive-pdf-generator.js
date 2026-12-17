"use client";

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

/**
 * Executive Management A4 PDF Snapshot Generator
 * Generates an executive summary page with KPI cards and Top Tables.
 */
export async function generateExecutiveSummaryPdf({
  reportTitle = "EXECUTIVE LOGISTIČKI IZVJEŠTAJ",
  dateRange = "Godina 2026",
  kpis = [],
  topTables = [],
  generatedBy = "Sistem & Analitika",
}) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Header Banner
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageWidth, 28, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(reportTitle, 14, 12);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184); // slate-400
  doc.text(`Period: ${dateRange} | Generisano: ${new Date().toLocaleDateString("bs-BA")} u ${new Date().toLocaleTimeString("bs-BA")}`, 14, 19);
  doc.text("SQL-LOGISTIKA • Azure Fabric Live Model", 14, 24);

  let currentY = 36;

  // KPI Grid (2x2 or 3x2)
  if (kpis.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text("KLJUČNI INDIKATORI POSLOVANJA (KPI)", 14, currentY);
    currentY += 5;

    const cardWidth = (pageWidth - 28 - 6 * (Math.min(kpis.length, 3) - 1)) / Math.min(kpis.length, 3);
    const cardHeight = 20;

    kpis.slice(0, 6).forEach((kpi, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const x = 14 + col * (cardWidth + 3);
      const y = currentY + row * (cardHeight + 3);

      doc.setFillColor(248, 250, 252); // slate-50
      doc.setDrawColor(226, 232, 240); // slate-200
      doc.roundedRect(x, y, cardWidth, cardHeight, 2, 2, "FD");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139); // slate-500
      doc.text(String(kpi.label || "").toUpperCase(), x + 3, y + 6);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text(String(kpi.value || "0"), x + 3, y + 13);

      if (kpi.subtext) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(148, 163, 184);
        doc.text(String(kpi.subtext), x + 3, y + 17);
      }
    });

    currentY += Math.ceil(Math.min(kpis.length, 6) / 3) * (cardHeight + 3) + 8;
  }

  // Top Tables
  for (const table of topTables) {
    if (!table.rows || table.rows.length === 0) continue;

    if (currentY > pageHeight - 60) {
      doc.addPage();
      currentY = 20;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(table.title || "Tabela Analitike", 14, currentY);
    currentY += 4;

    autoTable(doc, {
      startY: currentY,
      head: [table.columns.map((c) => c.label)],
      body: table.rows.slice(0, 15).map((r) =>
        table.columns.map((c) => {
          const val = r[c.key] ?? r.data?.[c.key];
          if (c.format === "currency" && typeof val === "number") {
            return `${new Intl.NumberFormat("bs-BA", { minimumFractionDigits: 2 }).format(val)} KM`;
          }
          if (c.format === "percent" && typeof val === "number") {
            return `${(val * 100).toFixed(1)}%`;
          }
          if (c.format === "integer" && typeof val === "number") {
            return new Intl.NumberFormat("bs-BA").format(val);
          }
          return String(val ?? "-");
        })
      ),
      theme: "striped",
      headStyles: {
        fillColor: [14, 116, 144], // cyan-700
        textColor: [255, 255, 255],
        fontSize: 8.5,
        fontStyle: "bold",
      },
      styles: {
        fontSize: 8,
        cellPadding: 2,
      },
      margin: { left: 14, right: 14 },
    });

    currentY = doc.lastAutoTable.finalY + 8;
  }

  // Footer on all pages
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `SQL-LOGISTIKA Izvještaj • Strana ${i} od ${totalPages} • Povjerljivo za interni menadžment`,
      14,
      pageHeight - 8
    );
  }

  doc.save(`Executive_Report_${Date.now()}.pdf`);
}
