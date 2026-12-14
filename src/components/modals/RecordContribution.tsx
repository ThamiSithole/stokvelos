"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Banner } from "@/components/Banner";
import { MESSAGES } from "@/lib/messages";
import { validateContributionAmount, type RecordContributionInput } from "@/lib/api/contributions";

/** Format a JS Date to YYYY-MM (month) */
function fmtMonth(d: Date): string {
  const yr = d.getFullYear();
  const mo = d.getMonth() + 1;
  return `${yr}-${mo < 10 ? "0" : ""}${mo}`;
}

function addMonths(d: Date, n: number): Date {
  const c = new Date(d);
  c.setMonth(c.getMonth() + n);
  return c;
}

/**
 * Generate a window of month-period labels around an anchor date.
 * Format matches existing data: YYYY-MM (e.g. 2026-01).
 * Default: 6 months back + current + 2 months ahead.
 */
function generateMonthlyPeriods(anchor?: Date, back = 6, forward = 2): string[] {
  const date = anchor ?? new Date();
  const periods: string[] = [];
  for (let i = back; i >= 0; i--) periods.push(fmtMonth(addMonths(date, -i)));
  for (let i = 1; i <= forward; i++) periods.push(fmtMonth(addMonths(date, i)));
  return periods;
}

/**
 * Merge DB periods with generated periods, dedupe & sort.
 * Always returns at least one period (current generated if DB is empty).
 */
function mergePeriods(
  dbPeriods: string[],
  generated: string[],
): string[] {
  const combined = [...new Set([...dbPeriods, ...generated])];
  combined.sort();
  return combined.length > 0 ? combined : generated;
}

/**
 * Pick the default selected period given:
 * - currentPeriod from props
 * - availablePeriods after merging DB + generated
 * Falls back to the most recent generated period if currentPeriod is absent/invalid.
 */
function pickDefaultPeriod(
  currentPeriod: string,
  availablePeriods: string[],
): string {
  if (!currentPeriod) {
    return availablePeriods.at(-1) ?? "";
  }
  if (availablePeriods.includes(currentPeriod)) {
    return currentPeriod;
  }
  // currentPeriod exists but isn't in available (e.g. old period); pick closest generated
  return availablePeriods.at(-1) ?? "";
}

export function RecordContribution({
  open,
  stokvelId,
  stokvelName,
  members,
  periods,
  defaultAmount = 0,
  frequency = "monthly",
  currentPeriod,
  onClose,
  onSubmit,
  submitting = false,
  amountError,
  errorBanner,
}: {
  open: boolean;
  stokvelId: string;
  stokvelName?: string;
  members: { id: string; name: string; slot?: number }[];
  periods: string[];
  defaultAmount?: number;
  frequency?: "weekly" | "monthly";
  currentPeriod: string;
  onClose: () => void;
  onSubmit: (input: RecordContributionInput) => Promise<void>;
  submitting?: boolean;
  amountError?: string;
  errorBanner?: string;
}) {
  const [selectedMemberId, setSelectedMemberId] = useState(members[0]?.id ?? "");
  const [amount, setAmount] = useState(defaultAmount);
  const [note, setNote] = useState("");
  const [localAmountError, setLocalAmountError] = useState<string | undefined>(amountError);

  // Generate period options: DB periods + generated fallback periods
  const generated = frequency === "weekly"
    ? [] // weekly generation deferred until convention is finalised; keep fallback below
    : generateMonthlyPeriods(undefined, 6, 2);
  const availablePeriods = mergePeriods(periods, generated);
  const defaultPeriod = pickDefaultPeriod(currentPeriod, availablePeriods);

  // Initialise period state from the safe default (never empty if periods exist)
  const [period, setPeriod] = useState(defaultPeriod ?? "");

  if (!open) return null;

  const monthlyEquiv = frequency === "weekly" ? defaultAmount * 2 : defaultAmount;
  const displayAmountHint = `R${defaultAmount} ${frequency} / R${monthlyEquiv} monthly`;

  function handleAmountChange(value: number) {
    setAmount(value);
    const result = validateContributionAmount(value);
    setLocalAmountError(result.ok ? undefined : result.message);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = validateContributionAmount(amount);
    if (!result.ok) {
      setLocalAmountError(result.message);
      return;
    }
    setLocalAmountError(undefined);
    await onSubmit({
      stokvelId,
      memberId: selectedMemberId,
      amount,
      periodLabel: period,
      note: note.trim() || null,
    });
  }

  const displayedAmountError = amountError ?? localAmountError;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="record-contribution-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-text/40 p-4"
    >
      <div className="relative w-full max-w-md rounded-xl border border-border bg-white shadow-lg">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-border px-5 py-4">
          <div>
            <h2
              id="record-contribution-title"
              className="text-lg font-semibold text-text"
            >
              Record Contribution
            </h2>
            {stokvelName && (
              <p className="mt-0.5 text-xs text-text-secondary">
                {stokvelName} • Organizer Only
              </p>
            )}
            {!stokvelName && (
              <p className="mt-0.5 text-xs text-text-secondary">Organizer Only</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-text-secondary hover:bg-border/40 hover:text-text"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="space-y-4 px-5 py-4">
          {/* Error banner */}
          {errorBanner && (
            <Banner variant={errorBanner === MESSAGES.noConnection ? "alert" : "error"}>
              {errorBanner}
            </Banner>
          )}

          {/* Member field */}
          <div className="space-y-1">
            <label htmlFor="rc-member" className="block text-sm font-medium text-text">
              Member
            </label>
            <select
              id="rc-member"
              value={selectedMemberId}
              onChange={(e) => setSelectedMemberId(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              {members.map((m, idx) => (
                <option key={m.id} value={m.id}>
                  {m.name} (Slot #{m.slot ?? idx + 1})
                </option>
              ))}
            </select>
          </div>

          {/* Amount field */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label htmlFor="rc-amount" className="block text-sm font-medium text-text">
                Amount
              </label>
              <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-semibold text-text-secondary">
                {displayAmountHint}
              </span>
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-text-secondary">
                R
              </span>
              <input
                id="rc-amount"
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => handleAmountChange(Number(e.target.value))}
                aria-label="Amount"
                className="w-full rounded-xl border border-border bg-surface py-2.5 pl-7 pr-3 text-sm text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            {displayedAmountError && (
              <p className="text-xs text-error">{displayedAmountError}</p>
            )}
          </div>

          {/* Period field */}
          <div className="space-y-1">
            <label htmlFor="rc-period" className="block text-sm font-medium text-text">
              Period
            </label>
            <select
              id="rc-period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              {availablePeriods.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          {/* Note field */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label htmlFor="rc-note" className="block text-sm font-medium text-text">
                Note
              </label>
              <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-semibold text-text-secondary">
                Optional
              </span>
            </div>
            <textarea
              id="rc-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="EFT payment Ref #EFT-9942"
              className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text placeholder:text-text-secondary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-text-secondary hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !period.trim()}
              aria-busy={submitting}
              aria-label="Save contribution"
              className="flex-1 rounded-xl border border-border px-4 py-2.5 text-sm font-medium transition-colors"
              style={{
                backgroundColor: submitting ? "var(--primary)" : "var(--primary)",
                color: "white",
              }}
            >
              {submitting ? (
                "Saving..."
              ) : (
                "Save Contribution"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}