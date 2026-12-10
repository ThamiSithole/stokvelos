import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { ContributionsLedger } from "@/components/screens/ContributionsLedger";
import type { LedgerData } from "@/lib/api/contributions";

// The unified screen header renders the functional NotificationsBell.
vi.mock("@/lib/api/notifications", () => ({
  getNotifications: vi.fn(async () => ({ ok: true, data: [] })),
}));
vi.mock("@/lib/supabase/client", () => ({
  createClient: vi.fn(() => ({})),
}));

const routerRefreshMock = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: routerRefreshMock }),
}));

const recordContributionMock = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api/contributions", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api/contributions")>()),
  recordContribution: recordContributionMock,
}));


const nomsa = { id: "m1", name: "Nomsa Dlamini" };

const ledgerData: LedgerData = {
  rows: [
    {
      id: "c1",
      stokvelId: "aaaaaaaa-0000-0000-0000-000000000001",
      memberId: "m1",
      memberName: "Nomsa Dlamini",
      amount: 250,
      periodLabel: "2026-01",
      note: null,
      recordedAt: "2026-01-15T10:00:00.000Z",
    },
  ],
  totals: { total: 250 },
  periods: ["2026-01"],
  members: [nomsa],
};

const baseProps = {
  stokvelId: "aaaaaaaa-0000-0000-0000-000000000001",
  ledger: ledgerData,
};

function renderMemberLedger(memberNames: string[], periods = ["2026-01"]) {
  const members = memberNames.map((name, index) => ({
    id: `m${index + 1}`,
    name,
  }));
  const periodLabel = periods[0] ?? "2026-01";
  const rows = members.map((member, index) => ({
    id: `c${index + 1}`,
    stokvelId: baseProps.stokvelId,
    memberId: member.id,
    memberName: member.name,
    amount: 100,
    periodLabel,
    note: null,
    recordedAt: "2026-01-15T10:00:00.000Z",
  }));
  const ledger: LedgerData = {
    rows,
    totals: { total: rows.reduce((sum, row) => sum + row.amount, 0) },
    periods,
    members,
  };

  render(<ContributionsLedger {...baseProps} ledger={ledger} />);
}

function typeMemberFilter(value: string) {
  fireEvent.change(screen.getByPlaceholderText("Filter by member"), {
    target: { value },
  });
}

function renderedMemberNames(): string[] {
  const table = screen.getByRole("table");
  const body = table.querySelector("tbody");
  if (!body) throw new Error("Contributions table body not found");

  return Array.from(body.querySelectorAll("tr")).map((row) => {
    const name = row.querySelector("td p.font-semibold");
    return name?.textContent ?? "";
  });
}

function renderedTableBody(): HTMLElement {
  const table = screen.getByRole("table");
  const body = table.querySelector("tbody");
  if (!body) throw new Error("Contributions table body not found");
  return body;
}

describe("T-S8-1 ContributionsLedger (S8)", () => {
  it("renders heading, reconciled badge, member name, formatted amount, totals row and Record button for organizer", () => {
    render(<ContributionsLedger {...baseProps} isOrganizer />);

    expect(screen.getByText(/Contributions Ledger/i)).toBeInTheDocument();
    expect(screen.getByText(/Reconciled Ledger/i)).toBeInTheDocument();

    expect(screen.getByText("Nomsa Dlamini")).toBeInTheDocument();
    expect(screen.getByText("R250.00")).toBeInTheDocument();

    expect(screen.getByText(/Period Ledger Totals/i)).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /Record Contribution/i }),
    ).toBeInTheDocument();
  });

  it("hides the Record Contribution button for a non-organizer", () => {
    render(<ContributionsLedger {...baseProps} isOrganizer={false} />);
    expect(
      screen.queryByRole("button", { name: /Record Contribution/i }),
    ).not.toBeInTheDocument();
  });

  it("renders an empty state when there are no contributions", () => {
    const emptyLedger: LedgerData = {
      rows: [],
      totals: { total: 0 },
      periods: [],
      members: [],
    };
    render(<ContributionsLedger stokvelId={baseProps.stokvelId} ledger={emptyLedger} />);
    expect(
      screen.getByText("No contributions yet. Record the first one."),
    ).toBeInTheDocument();
  });

  it("shows a Spinner when loading", () => {
    render(<ContributionsLedger {...baseProps} loading />);
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
  });

  it("shows an error banner when error is provided", () => {
    render(<ContributionsLedger {...baseProps} error="Couldn't load. Try again." />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Couldn't load. Try again.");
  });

  it("shows a success banner when successBanner is provided", () => {
    render(
      <ContributionsLedger
        {...baseProps}
        successBanner="Contribution recorded."
      />,
    );
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Contribution recorded.");
  });

  it("opens M1 on load for organizers when Record Deposit requested it", () => {
    render(
      <ContributionsLedger
        {...baseProps}
        isOrganizer
        openRecordContributionOnLoad
      />,
    );

    expect(screen.getByRole("dialog", { name: "Record Contribution" })).toBeInTheDocument();
  });

  it("does not open M1 on load for non-organizers", () => {
    render(<ContributionsLedger {...baseProps} openRecordContributionOnLoad />);

    expect(screen.queryByRole("dialog", { name: "Record Contribution" })).not.toBeInTheDocument();
  });

  it("refreshes the server ledger after recording a contribution", async () => {
    recordContributionMock.mockResolvedValueOnce({ ok: true, data: { id: "c2" } });
    render(<ContributionsLedger {...baseProps} isOrganizer openRecordContributionOnLoad />);

    const dialog = screen.getByRole("dialog", { name: "Record Contribution" });
    fireEvent.click(within(dialog).getByRole("button", { name: /Record Contribution/i }));

    await waitFor(() => expect(recordContributionMock).toHaveBeenCalled());
    await waitFor(() => expect(routerRefreshMock).toHaveBeenCalled());
  });

  it("shows matching members and removes non-matching members when filtering", () => {
    renderMemberLedger([
      "Sipho Nkosi",
      "Nomsa Dlamini",
      "Thabo Mokoena",
    ]);

    typeMemberFilter("Sipho");

    expect(renderedMemberNames()).toEqual(["Sipho Nkosi"]);
    expect(screen.queryByText("Nomsa Dlamini")).not.toBeInTheDocument();
    expect(screen.queryByText("Thabo Mokoena")).not.toBeInTheDocument();
    expect(screen.getByText("Sipho Nkosi")).toBeInTheDocument();
  });

  it("matches member names case-insensitively", () => {
    renderMemberLedger([
      "Sipho Nkosi",
      "Nomsa Dlamini",
      "Thabo Mokoena",
    ]);

    typeMemberFilter("sIpHo");

    expect(renderedMemberNames()).toEqual(["Sipho Nkosi"]);
    expect(screen.queryByText("Nomsa Dlamini")).not.toBeInTheDocument();
    expect(screen.queryByText("Thabo Mokoena")).not.toBeInTheDocument();
  });

  it("renders an empty member result when no members match the filter", () => {
    renderMemberLedger([
      "Sipho Nkosi",
      "Nomsa Dlamini",
      "Thabo Mokoena",
    ]);

    typeMemberFilter("No matching member");

    expect(renderedMemberNames()).toEqual([]);
    expect(screen.queryByText("Sipho Nkosi")).not.toBeInTheDocument();
    expect(screen.queryByText("Nomsa Dlamini")).not.toBeInTheDocument();
    expect(screen.queryByText("Thabo Mokoena")).not.toBeInTheDocument();
    expect(screen.getByText(/Page 1 of 1/)).toBeInTheDocument();
  });

  it("resets pagination to page 1 when the member filter changes", () => {
    renderMemberLedger([
      "Nomsa Dlamini",
      "Thabo Mokoena",
      "Lerato Khumalo",
      "Sibusiso Nkosi",
      "Zanele Maseko",
      "Ayanda Ndlovu",
      "Lindiwe Sithole",
      "Sipho Nkosi",
    ]);

    expect(renderedMemberNames()).not.toContain("Sipho Nkosi");

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText(/Page 2 of 2/)).toBeInTheDocument();
    expect(renderedMemberNames()).toEqual(["Sipho Nkosi"]);

    typeMemberFilter("Sipho");

    expect(screen.getByText(/Page 1 of 1/)).toBeInTheDocument();
    expect(renderedMemberNames()).toEqual(["Sipho Nkosi"]);
    expect(screen.queryByText("Nomsa Dlamini")).not.toBeInTheDocument();
    expect(screen.queryByText("Thabo Mokoena")).not.toBeInTheDocument();
  });

  it("preserves period rendering and period selection", () => {
    const periods = ["2026-01", "2026-02"];
    const members = [
      { id: "m1", name: "Sipho Nkosi" },
      { id: "m2", name: "Nomsa Dlamini" },
      { id: "m3", name: "Thabo Mokoena" },
    ];
    const rows = members.flatMap((member, memberIndex) =>
      periods.map((periodLabel, periodIndex) => ({
        id: `c${memberIndex + 1}-${periodIndex + 1}`,
        stokvelId: baseProps.stokvelId,
        memberId: member.id,
        memberName: member.name,
        amount: (memberIndex + periodIndex + 1) * 100,
        periodLabel,
        note: null,
        recordedAt: "2026-01-15T10:00:00.000Z",
      })),
    );
    const ledger: LedgerData = {
      rows,
      totals: { total: rows.reduce((sum, row) => sum + row.amount, 0) },
      periods,
      members,
    };
    render(<ContributionsLedger {...baseProps} ledger={ledger} />);

    expect(screen.getByRole("button", { name: /All Cycles/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /2026-01/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /2026-02/ })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: /2026-01/ })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: /2026-02/ })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: /Cycle Cumulative/ })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /2026-02/ }));

    expect(screen.queryByRole("columnheader", { name: /2026-01/ })).not.toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: /2026-02/ })).toBeInTheDocument();
    expect(renderedMemberNames()).toEqual([
      "Sipho Nkosi",
      "Nomsa Dlamini",
      "Thabo Mokoena",
    ]);

    fireEvent.click(screen.getByRole("button", { name: /All Cycles/ }));

    expect(screen.getByRole("columnheader", { name: /2026-01/ })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: /2026-02/ })).toBeInTheDocument();
  });

  it("keeps existing period cells rendering while a member filter is active", () => {
    const periods = ["2026-01", "2026-02"];
    const ledger: LedgerData = {
      periods,
      members: [
        { id: "m1", name: "Sipho Nkosi" },
        { id: "m2", name: "Nomsa Dlamini" },
        { id: "m3", name: "Thabo Mokoena" },
      ],
      rows: [
        {
          id: "c1",
          stokvelId: baseProps.stokvelId,
          memberId: "m1",
          memberName: "Sipho Nkosi",
          amount: 100,
          periodLabel: "2026-01",
          note: null,
          recordedAt: "2026-01-15T10:00:00.000Z",
        },
        {
          id: "c2",
          stokvelId: baseProps.stokvelId,
          memberId: "m1",
          memberName: "Sipho Nkosi",
          amount: 200,
          periodLabel: "2026-02",
          note: null,
          recordedAt: "2026-02-15T10:00:00.000Z",
        },
        {
          id: "c3",
          stokvelId: baseProps.stokvelId,
          memberId: "m2",
          memberName: "Nomsa Dlamini",
          amount: 300,
          periodLabel: "2026-01",
          note: null,
          recordedAt: "2026-01-15T10:00:00.000Z",
        },
      ],
      totals: { total: 600 },
    };
    render(<ContributionsLedger {...baseProps} ledger={ledger} />);

    typeMemberFilter("Sipho");

    expect(renderedMemberNames()).toEqual(["Sipho Nkosi"]);
    expect(within(renderedTableBody()).getByText("R100.00")).toBeInTheDocument();
    expect(within(renderedTableBody()).getByText("R200.00")).toBeInTheDocument();
    expect(screen.queryByText("Nomsa Dlamini")).not.toBeInTheDocument();
  });
});
