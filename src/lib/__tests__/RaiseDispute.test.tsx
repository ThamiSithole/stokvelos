import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { RaiseDispute } from "@/components/modals/RaiseDispute";

const baseProps = {
  open: true,
  stokvelId: "aaaaaaaa-0000-0000-0000-000000000001",
  stokvelName: "Soweto Savers",
  onClose: vi.fn(),
  onSubmit: vi.fn(),
};

describe("T-M3-1 RaiseDispute (M3)", () => {
  it("renders title, subtitle with stokvel name, and all fields", () => {
    render(<RaiseDispute {...baseProps} />);
    expect(screen.getByText("Raise Dispute")).toBeInTheDocument();
    expect(screen.getByText(/Soweto Savers/i)).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: /Subject Type/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Description/i)).toBeInTheDocument();
  });

  it("returns null when open is false", () => {
    const { container } = render(<RaiseDispute {...baseProps} open={false} />);
    expect(container.firstChild).toBeNull();
  });

  it("calls onClose when close button is clicked", () => {
    const onClose = vi.fn();
    render(<RaiseDispute {...baseProps} onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: /Close/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("shows an error banner when errorBanner is set", () => {
    render(<RaiseDispute {...baseProps} errorBanner="Couldn't save." />);
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't save.");
  });

  it("renders Cancel and Submit buttons", () => {
    render(<RaiseDispute {...baseProps} />);
    expect(screen.getByRole("button", { name: /Cancel/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Raise Dispute/i })).toBeInTheDocument();
  });
});
