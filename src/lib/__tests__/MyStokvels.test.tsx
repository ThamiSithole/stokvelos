import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MyStokvels } from "@/components/screens/MyStokvels";
import { MESSAGES } from "@/lib/messages";
import type { Stokvel } from "@/lib/api/types";

// The unified screen header renders the functional NotificationsBell.
vi.mock("@/lib/api/notifications", () => ({
  getNotifications: vi.fn(async () => ({ ok: true, data: [] })),
}));
vi.mock("@/lib/supabase/client", () => ({
  createClient: vi.fn(() => ({})),
}));

const savers: Stokvel = {
  id: "aaaaaaaa-0000-0000-0000-000000000001",
  name: "Soweto Savers",
  description: null,
  contributionAmount: 250,
  contributionFrequency: "weekly",
  rotationOrder: [],
  createdAt: "2026-01-01T00:00:00.000Z",
};

const crew: Stokvel = {
  ...savers,
  id: "aaaaaaaa-0000-0000-0000-000000000002",
  name: "Cape Town Crew",
  contributionAmount: 100,
};

describe("T-S4-1 My Stokvels (S4)", () => {
  it("T-US2-1 shows the exact empty state with Create and Join CTAs", () => {
    render(<MyStokvels stokvels={[]} />);
    expect(
      screen.getByText("You're not in any stokvel yet. Create one or join with a link."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Create one" })).toHaveAttribute("href", "/stokvels/new");
    expect(screen.getByRole("link", { name: "join with a link" })).toHaveAttribute("href", "/join");
  });

  it("shows stokvel cards with name, member count and amount", () => {
    render(<MyStokvels stokvels={[savers]} memberCounts={{ [savers.id]: 15 }} />);
    expect(screen.getByText("Soweto Savers")).toBeInTheDocument();
    expect(screen.getByText("15 members")).toBeInTheDocument();
    expect(screen.getByText("R250/week")).toBeInTheDocument();
  });

  it("functional search: filters stokvel cards, no match shows the exact message", () => {
    render(<MyStokvels stokvels={[savers, crew]} />);

    // Both cards before searching.
    expect(screen.getByText("Soweto Savers")).toBeInTheDocument();
    expect(screen.getByText("Cape Town Crew")).toBeInTheDocument();

    // Expand the search input in the unified header and type a query.
    fireEvent.click(screen.getByRole("button", { name: MESSAGES.search }));
    const input = screen.getByLabelText(MESSAGES.search);
    fireEvent.change(input, { target: { value: "soweto" } });

    // Matching card stays, non-matching card is filtered out.
    expect(screen.getByText("Soweto Savers")).toBeInTheDocument();
    expect(screen.queryByText("Cape Town Crew")).toBeNull();

    // No match shows the exact no-results copy.
    fireEvent.change(input, { target: { value: "zzz" } });
    expect(screen.getByText(MESSAGES.noSearchResults)).toBeInTheDocument();
    expect(screen.queryByText("Soweto Savers")).toBeNull();
  });

  it("shows the exact load error", () => {
    render(<MyStokvels stokvels={[]} error="Couldn't load. Try again." />);
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't load. Try again.");
  });

  it("shows offline and staleness banners for cached data", () => {
    render(<MyStokvels stokvels={[savers]} offline cachedAt="2020-01-01T00:00:00.000Z" />);
    expect(screen.getAllByText("No connection.").length).toBeGreaterThan(0);
    expect(screen.getByText(/May be out of date\./)).toBeInTheDocument();
  });

  it("shows a loading indicator", () => {
    render(<MyStokvels stokvels={[]} loading />);
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
  });

  it("renders the functional shared bell in its header, not a hardcoded avatar", () => {
    render(<MyStokvels stokvels={[]} />);
    expect(screen.queryByText("ND")).toBeNull();
    const bell = screen.getByRole("button", { name: MESSAGES.notificationsTitle });
    expect(bell).toHaveAttribute("aria-controls", "notifications-panel");
  });
});
