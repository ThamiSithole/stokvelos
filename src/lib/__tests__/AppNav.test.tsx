import "@testing-library/jest-dom/vitest";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  usePathname: () => "/stokvels",
}));

import { AppNav } from "@/components/AppNav";

describe("T-NAV-1 AppNav", () => {
  it("renders the primary nav tabs", () => {
    render(<AppNav />);
    expect(screen.getByRole("navigation", { name: "Primary" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Profile" })).toBeInTheDocument();
  });

  it("does not render the notifications bell (it lives in the shared TopBar)", () => {
    render(<AppNav />);
    expect(screen.queryByLabelText("Notifications")).not.toBeInTheDocument();
  });
});
