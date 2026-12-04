import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { TopBar } from "@/components/TopBar";

describe("TopBar", () => {
  it("renders the passed user initials in the avatar", () => {
    render(<TopBar userInitials="TS" />);
    expect(screen.getByText("TS")).toBeInTheDocument();
  });

  it("renders the user name when provided", () => {
    render(<TopBar userInitials="TS" userName="Thandi Sithole" />);
    expect(screen.getByText("Thandi Sithole")).toBeInTheDocument();
  });

  it("renders the bell button with an accessible Notifications label", () => {
    render(<TopBar userInitials="TS" />);
    expect(screen.getByRole("button", { name: "Notifications" })).toBeInTheDocument();
  });

  it("shows the badge count when notificationCount is passed", () => {
    render(<TopBar userInitials="TS" notificationCount={3} />);
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("hides the badge when notificationCount is not passed", () => {
    render(<TopBar userInitials="TS" userName="Thandi Sithole" />);
    expect(screen.queryByText("3")).toBeNull();
  });
});
