import { describe, it, expect } from "vitest";
import { vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MarkPayoutPaid } from "@/components/modals/MarkPayoutPaid";

const baseProps = {
  open: true,
  stokvelId: "aaaaaaaa-0000-0000-0000-000000000001",
  payoutId: "p1",
  memberName: "Nomsa Dlamini",
  amount: 22500,
  onClose: vi.fn(),
  onSubmit: vi.fn(),
};

describe("T-M6-1 MarkPayoutPaid (M6)", () => {
  it("renders title, member name and formatted amount", () => {
    render(<MarkPayoutPaid {...baseProps} />);
    expect(screen.getByText("Mark Payout Paid")).toBeInTheDocument();
    expect(screen.getByText("Nomsa Dlamini")).toBeInTheDocument();
    expect(screen.getByText(/R22,500\.00/)).toBeInTheDocument();
  });

  it("renders Paid At field and optional note textarea", () => {
    render(<MarkPayoutPaid {...baseProps} />);
    expect(screen.getByLabelText(/Paid At/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Ledger Audit Note/i)).toBeInTheDocument();
  });

  it("returns null when open is false", () => {
    const { container } = render(<MarkPayoutPaid {...baseProps} open={false} />);
    expect(container.firstChild).toBeNull();
  });

  it("calls onClose when close button is clicked", async () => {
    const onClose = vi.fn();
    render(<MarkPayoutPaid {...baseProps} onClose={onClose} />);
    await userEvent.click(screen.getByRole("button", { name: /Close/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("shows an error banner when errorBanner is set", () => {
    render(<MarkPayoutPaid {...baseProps} errorBanner="Couldn't save." />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Couldn't save.");
  });
});
