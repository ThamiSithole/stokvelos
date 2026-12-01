import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { DeleteAccountModal } from "@/components/modals/DeleteAccount";

const baseProps = {
  open: true,
  onClose: vi.fn(),
  onConfirm: vi.fn(),
};

describe("T-M4-1 DeleteAccountModal (M4)", () => {
  it("renders title and confirmation text", () => {
    render(<DeleteAccountModal {...baseProps} />);
    expect(screen.getByText(/Delete account/i)).toBeInTheDocument();
    expect(screen.getByText(/cannot be undone/i)).toBeInTheDocument();
  });

  it("returns null when open is false", () => {
    const { container } = render(<DeleteAccountModal {...baseProps} open={false} />);
    expect(container.firstChild).toBeNull();
  });

  it("calls onClose when cancel is clicked", () => {
    const onClose = vi.fn();
    render(<DeleteAccountModal {...baseProps} onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: /Cancel/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onConfirm when delete button is clicked", () => {
    const onConfirm = vi.fn();
    render(<DeleteAccountModal {...baseProps} onConfirm={onConfirm} />);
    fireEvent.click(screen.getByRole("button", { name: /Delete account/i }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("shows an error banner when errorBanner is set", () => {
    render(<DeleteAccountModal {...baseProps} errorBanner="Couldn't save." />);
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't save.");
  });
});
