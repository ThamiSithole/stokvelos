import { describe, it, expect } from "vitest";
import { vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SchedulePayout } from "@/components/modals/SchedulePayout";

const baseProps = {
  open: true,
  stokvelId: "aaaaaaaa-0000-0000-0000-000000000001",
  stokvelName: "Soweto Savers",
  members: [{ id: "m1", name: "Nomsa Dlamini", slot: 3 }],
  nextMemberId: "m1",
  defaultAmount: 250,
  onClose: vi.fn(),
  onSubmit: vi.fn(),
};

describe("T-M2-1 SchedulePayout (M2)", () => {
  it("renders title, subtitle with stokvel name, and all fields", () => {
    render(<SchedulePayout {...baseProps} />);
    expect(screen.getByText("Schedule Payout")).toBeInTheDocument();
    expect(screen.getByText(/Soweto Savers/i)).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: /Recipient Member/i })).toBeInTheDocument();
    expect(screen.getByRole("spinbutton", { name: /Payout Amount/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Disbursement Date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Ledger Audit Note/i)).toBeInTheDocument();
  });

  it("returns null when open is false", () => {
    const { container } = render(<SchedulePayout {...baseProps} open={false} />);
    expect(container.firstChild).toBeNull();
  });

  it("calls onClose when close button is clicked", async () => {
    const onClose = vi.fn();
    render(<SchedulePayout {...baseProps} onClose={onClose} />);
    await userEvent.click(screen.getByRole("button", { name: /Close/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("shows an error banner when errorBanner is set", () => {
    render(<SchedulePayout {...baseProps} errorBanner="Couldn't save." />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Couldn't save.");
  });

  it("renders Cancel and Schedule buttons", () => {
    render(<SchedulePayout {...baseProps} />);
    expect(screen.getByRole("button", { name: /Cancel/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Schedule/i })).toBeInTheDocument();
  });
});
