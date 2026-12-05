import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { PayoutsScreen } from "@/components/screens/PayoutsScreen";
import type { PayoutData } from "@/lib/api/payouts";

// The unified screen header renders the functional NotificationsBell.
vi.mock("@/lib/api/notifications", () => ({
  getNotifications: vi.fn(async () => ({ ok: true, data: [] })),
}));
vi.mock("@/lib/supabase/client", () => ({
  createClient: vi.fn(() => ({})),
}));


const scheduledRow = {
  id: "p1",
  stokvelId: "aaaaaaaa-0000-0000-0000-000000000001",
  memberId: "m1",
  amount: 22500,
  scheduledDate: "2026-12-05",
  status: "scheduled",
  paidAt: null,
  note: null,
  recordedBy: "u1",
};

const paidRow = {
  id: "p2",
  stokvelId: "aaaaaaaa-0000-0000-0000-000000000001",
  memberId: "m2",
  amount: 22500,
  scheduledDate: "2026-11-05",
  status: "paid",
  paidAt: "2026-11-05T10:00:00.000Z",
  note: null,
  recordedBy: "u1",
};

const payoutData: PayoutData = {
  rows: [scheduledRow, paidRow],
  rotationOrder: ["m1", "m2"],
  nextMemberId: "m1",
};

const members = [
  { id: "m1", name: "Nomsa Dlamini", userId: "u1", role: "organizer" as const, status: "active" as const, joinedAt: "2026-01-01T00:00:00.000Z" },
  { id: "m2", name: "Sipho Nkosi", userId: "u2", role: "member" as const, status: "active" as const, joinedAt: "2026-01-02T00:00:00.000Z" },
];

const baseProps = {
  stokvelId: "aaaaaaaa-0000-0000-0000-000000000001",
  payoutData,
  members,
};

describe("T-S9-1 PayoutsScreen (S9)", () => {
  it("renders heading, member names, formatted amounts and status badges", () => {
    render(<PayoutsScreen {...baseProps} />);
    expect(screen.getByText(/Payouts & Rotational Disbursements/i)).toBeInTheDocument();
    expect(screen.getByText("Nomsa Dlamini")).toBeInTheDocument();
    expect(screen.getAllByText(/R22,500\.00/).length).toBeGreaterThan(0);
    expect(screen.getByText("Scheduled")).toBeInTheDocument();
    expect(screen.getByText("Paid")).toBeInTheDocument();
  });

  it("renders an empty state when payoutData has no rows", () => {
    const empty: PayoutData = { rows: [], rotationOrder: [], nextMemberId: null };
    render(<PayoutsScreen {...baseProps} payoutData={empty} />);
    expect(screen.getByText("No payouts scheduled yet.")).toBeInTheDocument();
  });

  it("shows a Spinner when loading", () => {
    render(<PayoutsScreen {...baseProps} loading />);
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
  });

  it("shows an error banner when error is provided", () => {
    render(<PayoutsScreen {...baseProps} error="Couldn't load. Try again." />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Couldn't load. Try again.");
  });

  it("shows a success banner when successBanner is provided", () => {
    render(<PayoutsScreen {...baseProps} successBanner="Payout scheduled." />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Payout scheduled.");
  });

  it("shows Schedule button for organizer, hides for non-organizer", () => {
    const { rerender } = render(<PayoutsScreen {...baseProps} isOrganizer />);
    expect(screen.getByRole("button", { name: /Schedule/i })).toBeInTheDocument();
    rerender(<PayoutsScreen {...baseProps} isOrganizer={false} />);
    expect(screen.queryByRole("button", { name: /Schedule/i })).not.toBeInTheDocument();
  });

  it("shows Mark Paid button on scheduled rows for organizer, hides for non-organizer", () => {
    const { rerender } = render(<PayoutsScreen {...baseProps} isOrganizer />);
    expect(screen.getByRole("button", { name: /Mark Paid/i })).toBeInTheDocument();
    rerender(<PayoutsScreen {...baseProps} isOrganizer={false} />);
    expect(screen.queryByRole("button", { name: /Mark Paid/i })).not.toBeInTheDocument();
  });
});
