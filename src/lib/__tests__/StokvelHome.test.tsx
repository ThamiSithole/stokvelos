import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { StokvelHome } from "@/components/screens/StokvelHome";
import { MESSAGES } from "@/lib/messages";

// The unified screen header renders the functional NotificationsBell.
vi.mock("@/lib/api/notifications", () => ({
  getNotifications: vi.fn(async () => ({ ok: true, data: [] })),
}));
vi.mock("@/lib/supabase/client", () => ({
  createClient: vi.fn(() => ({})),
}));

const createInviteMock = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api/invites", () => ({ createInvite: createInviteMock }));
vi.mock("@/components/modals/InviteMember", () => ({
  InviteMember: ({ open, link }: { open: boolean; link: string }) =>
    open ? <div role="dialog">Invite link {link}</div> : null,
}));

const baseProps = {
  stokvelId: "aaaaaaaa-0000-0000-0000-000000000001",
  stokvelName: "Soweto Savers",
};

/**
 * The screen keeps its own <header> (back link + stokvel name on the left,
 * shared TopBarActions on the right) in every state, so there is exactly one
 * top bar per screen.
 */
function expectUnifiedHeader() {
  expect(
    screen.getByRole("link", { name: /Back to My Stokvels/i }),
  ).toHaveAttribute("href", "/stokvels");
  const bell = screen.getByRole("button", { name: MESSAGES.notificationsTitle });
  expect(bell).toHaveAttribute("aria-controls", "notifications-panel");
}

describe("T-S7-1 StokvelHome (S7)", () => {
  it("renders stokvel name, breadcrumb, stats, hub heading, operation cards and recent activity", () => {
    render(<StokvelHome {...baseProps} />);

    // Stokvel name appears
    expect(screen.getByText("Soweto Savers")).toBeInTheDocument();

    expectUnifiedHeader();

    // Stat section labels
    expect(screen.getByText(/Managed Vault Balance/i)).toBeInTheDocument();
    expect(screen.getByText(/Scheduled Payout/i)).toBeInTheDocument();
    expect(screen.getByText(/Progress/i)).toBeInTheDocument();
    expect(screen.getByText(/Reserve/i)).toBeInTheDocument();

    // Hub heading
    expect(screen.getByText(/Stokvel Operations Hub/i)).toBeInTheDocument();

    // Operation cards / CTA links
    const ledgerLink = screen.getByRole("link", { name: /Contributions Ledger/i });
    expect(ledgerLink).toHaveAttribute(
      "href",
      `/stokvels/${baseProps.stokvelId}/ledger`,
    );

    const payoutsLink = screen.getByRole("link", { name: /Payouts/i });
    expect(payoutsLink).toHaveAttribute(
      "href",
      `/stokvels/${baseProps.stokvelId}/payouts`,
    );

    const membersLink = screen.getByRole("link", { name: /Members/i });
    expect(membersLink).toHaveAttribute(
      "href",
      `/stokvels/${baseProps.stokvelId}/members`,
    );

    const auditLink = screen.getByRole("link", { name: /Audit/i });
    expect(auditLink).toHaveAttribute(
      "href",
      `/stokvels/${baseProps.stokvelId}/audit`,
    );

    // Recent Verified Activity heading
    expect(screen.getByText(/Recent Verified Activity/i)).toBeInTheDocument();
  });

  it("shows a Spinner when loading, with the unified header still rendered", () => {
    render(<StokvelHome {...baseProps} loading />);
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
    expectUnifiedHeader();
  });

  it("shows an error banner and no stat cards when error is provided, with the unified header still rendered", () => {
    render(<StokvelHome {...baseProps} error="Couldn't load. Try again." />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Couldn't load. Try again.");
    // No stat cards rendered in error state
    expect(screen.queryByText(/Managed Vault Balance/i)).not.toBeInTheDocument();
    expectUnifiedHeader();
  });

  it("renders the functional shared bell in its header, not a hardcoded avatar", () => {
    render(<StokvelHome {...baseProps} />);
    expect(screen.queryByText("ND")).toBeNull();
    const bell = screen.getByRole("button", { name: MESSAGES.notificationsTitle });
    expect(bell).toHaveAttribute("aria-controls", "notifications-panel");
  });

  it("Record Deposit links organizer into M1 on the contributions ledger", () => {
    render(<StokvelHome {...baseProps} isOrganizer />);

    expect(screen.getByRole("link", { name: "Record Deposit" })).toHaveAttribute(
      "href",
      `/stokvels/${baseProps.stokvelId}/ledger?record=1`,
    );
  });

  it("Share Link creates an invite and opens M5 with share/copy actions", async () => {
    createInviteMock.mockReset();
    createInviteMock.mockResolvedValueOnce({
      ok: true,
      data: { link: "http://localhost:3000/join/token-123" },
    });
    render(<StokvelHome {...baseProps} isOrganizer />);

    fireEvent.click(screen.getByRole("button", { name: "Share Link" }));

    expect(createInviteMock).toHaveBeenCalledWith(expect.anything(), {
      stokvelId: baseProps.stokvelId,
      origin: window.location.origin,
    });
    await waitFor(() =>
      expect(screen.getByRole("dialog")).toHaveTextContent(
        "Invite link http://localhost:3000/join/token-123",
      ),
    );
  });

  it("Share Link surfaces invite creation errors without fabricating a link", async () => {
    createInviteMock.mockReset();
    createInviteMock.mockResolvedValueOnce({ ok: false, message: MESSAGES.couldNotSave });
    render(<StokvelHome {...baseProps} isOrganizer />);

    fireEvent.click(screen.getByRole("button", { name: "Share Link" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(MESSAGES.couldNotSave);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("Share Link and Record Deposit are organizer-only quick actions", () => {
    render(<StokvelHome {...baseProps} isOrganizer={false} />);

    expect(screen.queryByRole("button", { name: "Share Link" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Record Deposit" })).not.toBeInTheDocument();
  });
});
