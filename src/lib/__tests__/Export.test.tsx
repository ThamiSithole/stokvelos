import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ExportButton } from "@/components/ExportButton";
import type { LedgerExportData } from "@/lib/api/export";

const exportData: LedgerExportData = {
  stokvelName: "Soweto Savers",
  generatedAt: "2026-12-01T00:00:00.000Z",
  contributions: [],
  payouts: [],
  totals: { contributions: 0, payouts: 0 },
};

describe("T-US14-1 ExportButton", () => {
  it("renders a CSV download button for organizer", () => {
    render(<ExportButton exportData={exportData} isOrganizer />);
    expect(screen.getByRole("button", { name: /Export CSV/i })).toBeInTheDocument();
  });

  it("hides the button for non-organizer", () => {
    render(<ExportButton exportData={exportData} isOrganizer={false} />);
    expect(screen.queryByRole("button", { name: /Export CSV/i })).not.toBeInTheDocument();
  });
});
