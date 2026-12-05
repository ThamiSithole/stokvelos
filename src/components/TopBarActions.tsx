"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";
import { NotificationsBell } from "@/components/NotificationsBell";
import { MESSAGES } from "@/lib/messages";

/**
 * Right-side cluster for the unified screen header: optional search toggle,
 * the functional notifications bell, and the signed-in user's identity.
 * Rendered by each screen inside its own <header> row.
 */
export function TopBarActions({
  userInitials,
  userName,
  search,
  onSearchChange,
}: {
  userInitials?: string;
  userName?: string;
  search?: string;
  onSearchChange?: (value: string) => void;
}) {
  const [showSearch, setShowSearch] = useState(false);
  const searchable = typeof onSearchChange === "function";

  return (
    <div className="flex items-center gap-3">
      {searchable && (
        <div className="flex items-center gap-2">
          {showSearch ? (
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" aria-hidden="true" />
              <input
                type="text"
                autoFocus
                value={search ?? ""}
                onChange={(e) => onSearchChange!(e.target.value)}
                placeholder={MESSAGES.searchPlaceholder}
                aria-label={MESSAGES.search}
                className="w-44 rounded-xl border border-border bg-surface py-1.5 pl-8 pr-8 text-sm text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <button
                type="button"
                onClick={() => { setShowSearch(false); onSearchChange!(""); }}
                aria-label={MESSAGES.closeSearch}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text"
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => setShowSearch(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-text-secondary hover:text-text">
              <span className="sr-only">{MESSAGES.search}</span>
              <Search size={20} aria-hidden="true" />
            </button>
          )}
        </div>
      )}
      <NotificationsBell />
      {(userInitials || userName) && (
        <div className="flex items-center gap-2">
          {userName && (
            <span className="hidden text-sm font-semibold text-text md:block">{userName}</span>
          )}
          {userInitials && (
            <div title={userName ?? userInitials}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
              {userInitials}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
