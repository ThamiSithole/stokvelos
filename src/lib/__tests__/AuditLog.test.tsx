import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { AuditLog } from "@/components/screens/AuditLog";
import type { AuditEntry } from "@/lib/api/audit";
import type { DisputeRecord } from "@/lib/api/disputes";

// The unified screen header renders the functional NotificationsBell.
vi.mock("@/lib/api/notifications", () => ({
  getNotifications: vi.fn(async () => ({ ok: true, data: [] })),
}));
vi.mock("@/lib/supabase/client", () => ({
  createClient: vi.fn(() => ({})),
}));


const auditEntries: AuditEntry[] = [
  {
    id: "a1",
    actorId: "u1",
    actorName: "Nomsa Dlamini",
    action: "Contribution recorded",
    entityType: "contribution",
    entityId: "c1",
    before: null,
    after: { amount: 250 },
    createdAt: "2026-12-10T14:32:00.000Z",
  },
  {
    id: "a2",
    actorId: "u1",
    actorName: "Nomsa Dlamini",
    action: "Payout scheduled",
    entityType: "payout",
    entityId: "p1",
    before: null,
    after: { amount: 22500 },
    createdAt: "2026-12-09T11:15:00.000Z",
  },
];

const disputes: DisputeRecord[] = [
  {
    id: "d1",
    stokvelId: "aaaaaaaa-0000-0000-0000-000000000001",
    raisedBy: "u2",
    subjectType: "contribution",
    subjectId: null,
    description: "My contribution is missing.",
    status: "open",
    resolvedBy: null,
    resolvedAt: null,
    resolutionNote: null,
  },
];

const baseProps = {
  stokvelId: "aaaaaaaa-0000-0000-0000-000000000001",
  entries: auditEntries,
  disputes,
};

describe("T-S11-1 AuditLog (S11)", () => {
  it("renders heading, actor names, action labels, and dispute section", () => {
    render(<AuditLog {...baseProps} />);
    expect(screen.getByText(/Audit Log/i)).toBeInTheDocument();
    expect(screen.getAllByText("Nomsa Dlamini").length).toBeGreaterThan(0);
    expect(screen.getByText("Contribution recorded")).toBeInTheDocument();
    expect(screen.getByText("Payout scheduled")).toBeInTheDocument();
    expect(screen.getByText(/My contribution is missing/i)).toBeInTheDocument();
  });

  it("renders an empty state when entries is empty", () => {
    render(<AuditLog {...baseProps} entries={[]} disputes={[]} />);
    expect(screen.getByText("No activity recorded yet.")).toBeInTheDocument();
  });

  it("shows a Spinner when loading", () => {
    render(<AuditLog {...baseProps} loading />);
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
  });

  it("shows an error banner when error is provided", () => {
    render(<AuditLog {...baseProps} error="Couldn't load. Try again." />);
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't load. Try again.");
  });

  it("shows a success banner when successBanner is provided", () => {
    render(<AuditLog {...baseProps} successBanner="Dispute raised." />);
    expect(screen.getByRole("status")).toHaveTextContent("Dispute raised.");
  });

  it("shows Raise Dispute button for members, hides for non-members", () => {
    const { rerender } = render(<AuditLog {...baseProps} isMember />);
    expect(screen.getByRole("button", { name: /Raise Dispute/i })).toBeInTheDocument();
    rerender(<AuditLog {...baseProps} isMember={false} />);
    expect(screen.queryByRole("button", { name: /Raise Dispute/i })).not.toBeInTheDocument();
  });

  it("shows Resolve button on open disputes for organizer, hides for non-organizer", () => {
    const { rerender } = render(<AuditLog {...baseProps} isOrganizer isMember />);
    expect(screen.getByRole("button", { name: /Resolve/i })).toBeInTheDocument();
    rerender(<AuditLog {...baseProps} isOrganizer={false} isMember />);
    expect(screen.queryByRole("button", { name: /Resolve/i })).not.toBeInTheDocument();
  });
});
