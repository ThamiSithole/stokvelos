"use client";
import { Bell } from "lucide-react";
import { useState } from "react";
import { MESSAGES } from "@/lib/messages";
import type { Notification } from "@/lib/api/notifications";

function timeAgo(iso: string): string {
  const mins = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return MESSAGES.timeAgoMinutes(mins);
  const hours = Math.floor(mins / 60);
  if (hours < 24) return MESSAGES.timeAgoHours(hours);
  return MESSAGES.timeAgoDays(Math.floor(hours / 24));
}

export function NotificationsPanel({
  notifications,
  loadFailed = false,
  defaultOpen = false,
}: {
  notifications: Notification[];
  /** True when the client-side fetch failed; shows MESSAGES.couldNotLoad. */
  loadFailed?: boolean;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const unread = notifications.filter((n) => !n.readAt).length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-text-secondary hover:bg-background"
        aria-label={MESSAGES.notificationsTitle}
        aria-expanded={open}
        aria-controls="notifications-panel"
      >
        <Bell size={18} aria-hidden="true" />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-error text-[9px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>

      {/* Always render the panel content in the DOM so tests can find it */}
      <div
        id="notifications-panel"
        className={`absolute right-0 top-11 z-50 w-80 rounded-xl border border-border bg-surface shadow-lg ${
          open ? "" : "hidden"
        }`}
      >
        <div className="border-b border-border px-4 py-3">
          <p className="text-sm font-semibold text-text">
            {MESSAGES.notificationsTitle}
          </p>
        </div>
        {loadFailed ? (
          <p role="alert" className="px-4 py-6 text-center text-sm text-text-secondary">
            {MESSAGES.couldNotLoad}
          </p>
        ) : notifications.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-text-secondary">
            {MESSAGES.noNotifications}
          </p>
        ) : (
          <ul className="max-h-80 overflow-y-auto divide-y divide-border">
            {notifications.map((n) => (
              <li key={n.id} className={`px-4 py-3 ${n.readAt ? "opacity-60" : ""}`}>
                <p className="text-sm text-text">{n.message}</p>
                <p className="mt-0.5 text-xs text-text-secondary">{timeAgo(n.createdAt)}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
