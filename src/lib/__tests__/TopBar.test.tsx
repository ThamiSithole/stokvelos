import "@testing-library/jest-dom/vitest";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

vi.mock("@/lib/api/notifications", () => ({
  getNotifications: vi.fn(async () => ({ ok: true, data: [] })),
}));
vi.mock("@/lib/supabase/client", () => ({
  createClient: vi.fn(() => ({})),
}));

import { TopBar } from "@/components/TopBar";
import { MESSAGES } from "@/lib/messages";

describe("T-TOPBAR-1 shared TopBar", () => {
  it("renders the functional notifications bell (opens the panel), not an inert icon", () => {
    render(<TopBar userInitials="NK" userName="Nomsa Khumalo" />);
    const bell = screen.getByRole("button", { name: MESSAGES.notificationsTitle });
    expect(bell).toHaveAttribute("aria-controls", "notifications-panel");
    expect(bell.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(bell);
    expect(bell.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText(MESSAGES.notificationsTitle)).toBeInTheDocument();
  });

  it("shows the signed-in user's initials", () => {
    render(<TopBar userInitials="NK" userName="Nomsa Khumalo" />);
    expect(screen.getByText("NK")).toBeInTheDocument();
  });
});
