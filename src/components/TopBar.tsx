"use client";

import { Bell } from "lucide-react";

/**
 * Shared top-right cluster: inert notifications bell plus the signed-in
 * user's avatar (and optional name). Rendered by the (app) layout so every
 * screen shows the real user instead of a hardcoded "ND" avatar. Screens
 * keep their own titles on the left.
 */
export function TopBar({
  userInitials,
  userName,
  notificationCount,
}: {
  userInitials: string;
  userName?: string;
  notificationCount?: number;
}) {
  return (
    <div className="flex items-center justify-end gap-3">
      <button
        type="button"
        aria-label="Notifications"
        className="relative text-text-secondary hover:text-text"
      >
        <Bell size={20} aria-hidden="true" />
        {notificationCount !== undefined && (
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-warning text-[9px] font-bold text-white">
            {notificationCount}
          </span>
        )}
      </button>
      {userName && (
        <span className="hidden text-sm font-semibold text-text sm:inline">{userName}</span>
      )}
      <div
        aria-label="Account"
        className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-white"
      >
        {userInitials}
      </div>
    </div>
  );
}
