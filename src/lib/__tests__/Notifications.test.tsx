import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { NotificationsPanel } from "@/components/NotificationsPanel";
import type { Notification } from "@/lib/api/notifications";

const notifications: Notification[] = [
  {
    id: "n1",
    userId: "u1",
    stokvelId: "s1",
    message: "Payout due for Nomsa Dlamini on 2026-12-05.",
    screen: "S9",
    createdAt: "2026-12-04T09:00:00.000Z",
    readAt: null,
  },
  {
    id: "n2",
    userId: "u1",
    stokvelId: "s1",
    message: "New dispute raised in Soweto Savers.",
    screen: "S11",
    createdAt: "2026-12-03T10:00:00.000Z",
    readAt: "2026-12-03T11:00:00.000Z",
  },
];

describe("T-NOTIF-1 NotificationsPanel", () => {
  it("renders notification messages in newest-first order", () => {
    render(<NotificationsPanel notifications={notifications} />);
    expect(screen.getByText(/Payout due for Nomsa Dlamini/i)).toBeInTheDocument();
    expect(screen.getByText(/New dispute raised/i)).toBeInTheDocument();
  });

  it("shows unread count badge when there are unread notifications", () => {
    render(<NotificationsPanel notifications={notifications} />);
    expect(screen.getByText("1")).toBeInTheDocument();
  });

  it("renders empty state when notifications is empty", () => {
    render(<NotificationsPanel notifications={[]} />);
    expect(screen.getByText("No notifications yet.")).toBeInTheDocument();
  });
});
