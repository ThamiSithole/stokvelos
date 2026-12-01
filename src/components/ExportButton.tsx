"use client";
import { Download } from "lucide-react";
import type { LedgerExportData } from "@/lib/api/export";

function toCsvRows(data: LedgerExportData): string {
  const lines: string[] = [];
  lines.push("Type,Member,Period/Date,Amount,Status,Note");
  for (const c of data.contributions) {
    lines.push(
      [
        "Contribution",
        `"${c.memberName.replace(/"/g, '""')}"`,
        c.periodLabel,
        c.amount.toFixed(2),
        "recorded",
        `"${(c.note ?? "").replace(/"/g, '""')}"`,
      ].join(","),
    );
  }
  for (const p of data.payouts) {
    lines.push(
      [
        "Payout",
        `"${p.memberName.replace(/"/g, '""')}"`,
        p.scheduledDate,
        p.amount.toFixed(2),
        p.status,
        `"${(p.note ?? "").replace(/"/g, '""')}"`,
      ].join(","),
    );
  }
  return lines.join("\r\n");
}

export function ExportButton({
  exportData,
  isOrganizer = false,
}: {
  exportData: LedgerExportData;
  isOrganizer?: boolean;
}) {
  if (!isOrganizer) return null;

  function handleExportCsv() {
    const csv = toCsvRows(exportData);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${exportData.stokvelName}-ledger.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <button
      type="button"
      onClick={handleExportCsv}
      aria-label="Export CSV"
      className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-semibold text-text shadow-sm hover:bg-background"
    >
      <Download size={14} aria-hidden="true" />
      Export CSV
    </button>
  );
}
