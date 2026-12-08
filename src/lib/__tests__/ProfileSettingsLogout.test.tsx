import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ProfileSettings } from "@/components/screens/ProfileSettings";

const signOutMock = vi.hoisted(() => vi.fn(async () => ({ ok: true, data: undefined })));

vi.mock("@/lib/api/auth", () => ({
  deleteAccount: vi.fn(),
  signOut: signOutMock,
  updateProfile: vi.fn(),
}));

vi.mock("@/lib/api/notifications", () => ({
  getNotifications: vi.fn(async () => ({ ok: true, data: [] })),
}));

vi.mock("@/lib/supabase/client", () => ({
  createClient: vi.fn(() => ({})),
}));

describe("S13 log out", () => {
  it("clears session and returns to S1 Welcome", async () => {
    const locationMock = { href: "http://localhost/" };
    vi.stubGlobal("location", locationMock);
    render(<ProfileSettings userId="u1" fullName="Nomsa Dlamini" email="nomsa@stokvelos.app" />);

    fireEvent.click(screen.getByRole("button", { name: /Log out/i }));

    await waitFor(() => expect(signOutMock).toHaveBeenCalled());
    expect(locationMock.href).toBe("/");
    vi.unstubAllGlobals();
  });
});
