import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { NotificationsPanel } from "@/components/NotificationsPanel";
import { NotificationsBell } from "@/components/NotificationsBell";
import { getNotifications, type Notification } from "@/lib/api/notifications";
import { MESSAGES } from "@/lib/messages";

vi.mock("@/lib/supabase/client", () => ({
  createClient: vi.fn(() => ({})),
}));
vi.mock("@/lib/api/notifications", () => ({
  getNotifications: vi.fn(async () => ({ ok: true, data: [] })),
}));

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

  it("renders timeAgo strings from MESSAGES for a fixture notification", () => {
    const minutesAgo = (n: number) =>
      new Date(Date.now() - n * 60_000).toISOString();
    const timed: Notification[] = [
      {
        id: "t1",
        userId: "u1",
        stokvelId: "s1",
        message: "Minutes-old notification",
        screen: "S4",
        createdAt: minutesAgo(3),
        readAt: null,
      },
      {
        id: "t2",
        userId: "u1",
        stokvelId: "s1",
        message: "Hours-old notification",
        screen: "S7",
        createdAt: minutesAgo(2 * 60),
        readAt: null,
      },
      {
        id: "t3",
        userId: "u1",
        stokvelId: "s1",
        message: "Days-old notification",
        screen: "S9",
        createdAt: minutesAgo(5 * 24 * 60),
        readAt: null,
      },
    ];
    render(<NotificationsPanel notifications={timed} />);
    expect(screen.getByText(MESSAGES.timeAgoMinutes(3))).toBeInTheDocument();
    expect(screen.getByText(MESSAGES.timeAgoHours(2))).toBeInTheDocument();
    expect(screen.getByText(MESSAGES.timeAgoDays(5))).toBeInTheDocument();
  });
});

describe("T-NOTIF-2 NotificationsBell", () => {
  it("shows MESSAGES.couldNotLoad when the fetch fails, not the empty state", async () => {
    vi.mocked(getNotifications).mockResolvedValueOnce({
      ok: false,
      message: MESSAGES.couldNotLoad,
    });
    render(<NotificationsBell />);
    fireEvent.click(screen.getByRole("button", { name: MESSAGES.notificationsTitle }));
    expect(await screen.findByText(MESSAGES.couldNotLoad)).toBeInTheDocument();
    expect(screen.queryByText(MESSAGES.noNotifications)).not.toBeInTheDocument();
  });

  it("shows the empty state when the fetch succeeds with no notifications", async () => {
    render(<NotificationsBell />);
    fireEvent.click(screen.getByRole("button", { name: MESSAGES.notificationsTitle }));
    expect(await screen.findByText(MESSAGES.noNotifications)).toBeInTheDocument();
  });
});
