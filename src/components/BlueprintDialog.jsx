import React, { useEffect, useRef } from 'react';
import { X, Cpu, Database, Layers } from 'lucide-react';
import { DB_VERSION } from '../indexed-db-cache.js';

function fmtBytes(bytes) {
  if (!bytes) return '—';
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

export function BlueprintDialog({ isOpen, onClose, savings, telemetry }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (isOpen && !dlg.open) {
      dlg.showModal();
    } else if (!isOpen && dlg.open) {
      dlg.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    const handleClose = () => onClose();
    dlg.addEventListener('close', handleClose);

    // Safari fallback for closedby="any" light dismiss
    let cleanupFallback = null;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = dlg.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onDown = (e) => { pressedOutside = outside(e); };
      const onUp = (e) => { if (pressedOutside && outside(e)) dlg.close(); };
      dlg.addEventListener('pointerdown', onDown);
      dlg.addEventListener('pointerup', onUp);
      cleanupFallback = () => {
        dlg.removeEventListener('pointerdown', onDown);
        dlg.removeEventListener('pointerup', onUp);
      };
    }

    return () => {
      dlg.removeEventListener('close', handleClose);
      if (cleanupFallback) cleanupFallback();
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="blueprint-modal-title"
      className="m-auto w-[min(880px,calc(100vw-28px))] max-h-[calc(100vh-44px)] rounded-2xl border border-[var(--border-strong)] bg-white dark:bg-[#11141d] text-slate-900 dark:text-slate-100 p-0 shadow-2xl open:flex open:flex-col"
    >
      <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
        <div>
          <h1 id="blueprint-modal-title" className="text-base font-extrabold tracking-tight">
            Enterprise Engineering Blueprint — SQL DWH, Fabric TMDL &amp; Columnar Pack
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Live client telemetry + anonymized architectural patterns behind this platform
          </p>
        </div>
        <form method="dialog">
          <button
            type="submit"
            autoFocus
            aria-label="Close blueprint dialog"
            className="p-1.5 rounded-lg border border-[var(--border-subtle)] text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </form>
      </div>

      <div className="p-5 overflow-y-auto space-y-5 text-xs">
        {/* 1. Live Benchmark */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 flex items-center gap-1.5">
              <Cpu className="w-4 h-4" /> 1. Live Columnar Serialization (tabular-pack/v2)
            </h2>
            {savings && (
              <span className="font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                -{savings.savingsPct}% Wire Size
              </span>
            )}
          </div>
          <pre className="p-3.5 rounded-xl bg-slate-950 text-sky-200 font-mono text-[11.5px] leading-relaxed overflow-x-auto border border-slate-800">
{savings
  ? `Dataset Size       : ${savings.rowCount.toLocaleString()} synthetic rows (17 columns, ${savings.dictColumns} dictionary-encoded)
Standard JSON Array: ${fmtBytes(savings.rawBytes)} (repeated object keys & string literals per row)
tabular-pack/v2    : ${fmtBytes(savings.packedBytes)} (-${savings.savingsPct}% smaller — genuine Sub-2MB API SLA before gzip)
Client Cache Stack : L1 In-Memory RAM Map + L2 IndexedDB (DB_VERSION = ${DB_VERSION})
Active Telemetry   : ${telemetry.layer} (${telemetry.loadMs} ms)`
  : 'Measuring dataset…'}
          </pre>
        </div>

        {/* 2. SQL Staging Pattern */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 flex items-center gap-1.5">
              <Database className="w-4 h-4" /> 2. Atomic #Staging Swap &amp; Anomaly Quarantine (T-SQL)
            </h2>
            <span className="font-mono text-[10.5px] text-slate-400">Zero Lock-Outs • 100% Audited</span>
          </div>
          <pre className="p-3.5 rounded-xl bg-slate-950 text-sky-200 font-mono text-[11.5px] leading-relaxed overflow-x-auto border border-slate-800">{`CREATE TABLE #Staging (
    SiteKey INT NOT NULL,
    SupplierCode NVARCHAR(32) COLLATE Croatian_CI_AS NOT NULL,
    NetAmount DECIMAL(18,2) NOT NULL
);

-- Quarantine non-standard keys before financial aggregation
INSERT INTO dbo.Anomaly_Quarantine (SupplierCode, NetAmount, Reason)
SELECT st.SupplierCode, st.NetAmount, 'Unmapped Supplier Key'
FROM #Staging st
LEFT JOIN dbo.Dim_Suppliers d ON d.SupplierCode = st.SupplierCode
WHERE d.SupplierCode IS NULL;

-- Atomic transaction + RefreshLog audit trail
BEGIN TRAN;
    MERGE dbo.Fact_Distribution AS tgt
    USING (SELECT * FROM #Staging WHERE SupplierCode IN (SELECT SupplierCode FROM dbo.Dim_Suppliers)) AS src
    ON tgt.SiteKey = src.SiteKey AND tgt.SupplierCode = src.SupplierCode
    WHEN MATCHED THEN UPDATE SET tgt.NetAmount = src.NetAmount
    WHEN NOT MATCHED THEN INSERT (SiteKey, SupplierCode, NetAmount) VALUES (src.SiteKey, src.SupplierCode, src.NetAmount);

    INSERT INTO dbo.RefreshLog (JobName, RowsAffected, Status) VALUES ('Sync_Fact_Distribution', @@ROWCOUNT, 'OK');
COMMIT TRAN;`}</pre>
        </div>

        {/* 3. Fabric TMDL Measure */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 flex items-center gap-1.5">
              <Layers className="w-4 h-4" /> 3. Microsoft Fabric Semantic Model Measure (TMDL / DAX)
            </h2>
            <span className="font-mono text-[10.5px] text-slate-400">Safe Division • Version Controlled</span>
          </div>
          <pre className="p-3.5 rounded-xl bg-slate-950 text-sky-200 font-mono text-[11.5px] leading-relaxed overflow-x-auto border border-slate-800">{`measure 'Cost-to-Serve %' =
    VAR TotalDeliveryCost = SUM('Fact_Distribution'[DeliveryCost])
    VAR TotalGrossRevenue = SUM('Fact_Distribution'[GrossRevenue])
    RETURN
        DIVIDE(TotalDeliveryCost, TotalGrossRevenue, 0)
    formatString: 0.00%;-0.00%;0.00%`}</pre>
        </div>
      </div>

      <div className="px-5 py-3 border-t border-[var(--border-subtle)] flex justify-end">
        <form method="dialog">
          <button
            type="submit"
            className="px-4 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold"
          >
            Done
          </button>
        </form>
      </div>
    </dialog>
  );
}
