import "@testing-library/jest-dom/vitest";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

vi.mock("@/lib/api/notifications", () => ({
  getNotifications: vi.fn(async () => ({ ok: true, data: [] })),
}));
vi.mock("@/lib/supabase/client", () => ({
  createClient: vi.fn(() => ({})),
}));

import { TopBarActions } from "@/components/TopBarActions";
import { MESSAGES } from "@/lib/messages";

/**
 * T-TOPBAR-1 — the shared action cluster rendered inside each screen's own
 * <header> (replaces the layout-level standalone TopBar, which stacked a
 * second bar on every screen).
 */
describe("T-TOPBAR-1 shared TopBarActions cluster", () => {
  it("renders the functional notifications bell (opens the panel), not an inert icon", () => {
    render(<TopBarActions userInitials="NK" userName="Nomsa Khumalo" />);
    const bell = screen.getByRole("button", { name: MESSAGES.notificationsTitle });
    expect(bell).toHaveAttribute("aria-controls", "notifications-panel");
    fireEvent.click(bell);
    expect(bell.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText(MESSAGES.notificationsTitle)).toBeInTheDocument();
  });

  it("shows the signed-in user's initials and name", () => {
    render(<TopBarActions userInitials="NK" userName="Nomsa Khumalo" />);
    expect(screen.getByText("NK")).toBeInTheDocument();
    expect(screen.getByText("Nomsa Khumalo")).toBeInTheDocument();
  });

  it("with onSearchChange: the Search button reveals the input, typing calls onSearchChange, Close search resets it", () => {
    const onSearchChange = vi.fn();
    render(<TopBarActions onSearchChange={onSearchChange} />);

    // Collapsed state: the Search button is present, the input is not.
    const searchButton = screen.getByRole("button", { name: MESSAGES.search });
    expect(screen.queryByLabelText(MESSAGES.search)).toBeNull();

    // Expanding replaces the button with the input.
    fireEvent.click(searchButton);
    const input = screen.getByLabelText(MESSAGES.search);
    expect(screen.queryByRole("button", { name: MESSAGES.search })).toBeNull();

    fireEvent.change(input, { target: { value: "Soweto" } });
    expect(onSearchChange).toHaveBeenCalledWith("Soweto");

    // Close search hides the input, restores the button and resets the query.
    fireEvent.click(screen.getByRole("button", { name: MESSAGES.closeSearch }));
    expect(onSearchChange).toHaveBeenLastCalledWith("");
    expect(screen.queryByLabelText(MESSAGES.search)).toBeNull();
    expect(screen.getByRole("button", { name: MESSAGES.search })).toBeInTheDocument();
  });

  it("without onSearchChange there is no Search control (only the bell)", () => {
    render(<TopBarActions userInitials="NK" userName="Nomsa Khumalo" />);
    expect(screen.queryByLabelText(MESSAGES.search)).toBeNull();
    expect(screen.queryByRole("button", { name: MESSAGES.search })).toBeNull();
    expect(
      screen.getByRole("button", { name: MESSAGES.notificationsTitle }),
    ).toBeInTheDocument();
  });
});
