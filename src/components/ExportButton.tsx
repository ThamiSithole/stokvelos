"use client";
import { Download, FileText } from "lucide-react";
import {
  buildLedgerCsv,
  buildLedgerPdf,
  type LedgerExportData,
} from "@/lib/api/export";
import { MESSAGES } from "@/lib/messages";

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * OP23 / US14 — CSV and PDF downloads built by the canonical API builders,
 * never a parallel formatter inside the component.
 */
export function ExportButton({
  exportData,
  isOrganizer = false,
}: {
  exportData: LedgerExportData;
  isOrganizer?: boolean;
}) {
  if (!isOrganizer) return null;

  function handleExportCsv() {
    const csv = buildLedgerCsv(exportData);
    downloadBlob(new Blob([csv], { type: "text/csv" }), `${exportData.stokvelName}-ledger.csv`);
  }

  function handleExportPdf() {
    const pdf = buildLedgerPdf(exportData);
    downloadBlob(pdf, `${exportData.stokvelName}-ledger.pdf`);
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={handleExportCsv}
        className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-semibold text-text shadow-sm hover:bg-background"
      >
        <Download size={14} aria-hidden="true" />
        {MESSAGES.exportCsv}
      </button>
      <button
        type="button"
        onClick={handleExportPdf}
        className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-semibold text-text shadow-sm hover:bg-background"
      >
        <FileText size={14} aria-hidden="true" />
        {MESSAGES.exportPdf}
      </button>
    </div>
  );
}
