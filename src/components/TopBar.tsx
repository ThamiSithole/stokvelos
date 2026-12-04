"use client";

import { NotificationsBell } from "@/components/NotificationsBell";

/**
 * Shared top bar rendered once by the (app) layout. It hosts the functional
 * notifications bell (OP24) in place of the inert placeholder icons the
 * screens used to render, and the signed-in user's identity on the right.
 */
export function TopBar({
  userInitials,
  userName,
}: {
  userInitials: string;
  userName: string;
}) {
  return (
    <header className="sticky top-0 z-20 flex min-h-[56px] items-center justify-between gap-3 border-b border-border bg-surface px-4 py-2">
      {/* Compact brand — the sidebar carries the full logo on lg screens */}
      <p className="text-sm font-bold lg:hidden">
        <span className="text-text">Stokvel</span>
        <span className="text-primary">OS</span>
      </p>
      <div className="ml-auto flex items-center gap-3">
        <NotificationsBell />
        <div className="flex items-center gap-2">
          <span className="hidden text-sm font-semibold text-text md:block">
            {userName}
          </span>
          <div
            title={userName}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white"
          >
            {userInitials}
          </div>
        </div>
      </div>
    </header>
  );
}
