import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProfileSettings } from "@/components/screens/ProfileSettings";

// The unified screen header renders the functional NotificationsBell.
vi.mock("@/lib/api/notifications", () => ({
  getNotifications: vi.fn(async () => ({ ok: true, data: [] })),
}));
vi.mock("@/lib/supabase/client", () => ({
  createClient: vi.fn(() => ({})),
}));


const baseProps = {
  userId: "u1",
  fullName: "Nomsa Dlamini",
  phone: "+27 82 555 0100",
  email: "nomsa@stokvelos.app",
  onSave: vi.fn(),
  onLogOut: vi.fn(),
  onDeleteAccount: vi.fn(),
};

describe("T-S13-1 ProfileSettings (S13)", () => {
  it("renders heading, full name, phone, email and action buttons", () => {
    render(<ProfileSettings {...baseProps} />);
    expect(screen.getByText(/Profile/i)).toBeInTheDocument();
    expect(screen.getByDisplayValue("Nomsa Dlamini")).toBeInTheDocument();
    expect(screen.getByDisplayValue("+27 82 555 0100")).toBeInTheDocument();
    expect(screen.getByText("nomsa@stokvelos.app")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Save/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Log out/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Delete account/i })).toBeInTheDocument();
  });

  it("shows a Spinner when loading", () => {
    render(<ProfileSettings {...baseProps} loading />);
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
  });

  it("shows an error banner when error is provided", () => {
    render(<ProfileSettings {...baseProps} error="Couldn't save." />);
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't save.");
  });

  it("shows a success banner when successBanner is provided", () => {
    render(<ProfileSettings {...baseProps} successBanner="Saved." />);
    expect(screen.getByRole("status")).toHaveTextContent("Saved.");
  });

  it("hides save button while saving", () => {
    render(<ProfileSettings {...baseProps} saving />);
    const saveBtn = screen.getByRole("button", { name: /Save/i });
    expect(saveBtn).toBeDisabled();
  });
});
