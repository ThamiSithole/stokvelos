"use client";

import { useState } from "react";
import { X, CalendarDays } from "lucide-react";
import { Banner } from "@/components/Banner";
import { Button } from "@/components/Button";
import { MESSAGES } from "@/lib/messages";
import {
  validatePayoutAmount,
  type SchedulePayoutInput,
} from "@/lib/api/payouts";

export function SchedulePayout({
  open,
  stokvelId,
  stokvelName,
  members,
  nextMemberId,
  defaultAmount = 0,
  onClose,
  onSubmit,
  submitting = false,
  errorBanner,
}: {
  open: boolean;
  stokvelId: string;
  stokvelName?: string;
  members: { id: string; name: string; slot: number }[];
  nextMemberId?: string;
  defaultAmount?: number;
  onClose: () => void;
  onSubmit: (input: SchedulePayoutInput) => Promise<void>;
  submitting?: boolean;
  errorBanner?: string;
}) {
  const defaultMemberId = nextMemberId ?? members[0]?.id ?? "";
  const [selectedMemberId, setSelectedMemberId] = useState(defaultMemberId);
  const [amount, setAmount] = useState(defaultAmount);
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [localAmountError, setLocalAmountError] = useState<string | undefined>();

  if (!open) return null;

  function handleAmountChange(value: number) {
    setAmount(value);
    const result = validatePayoutAmount(value);
    setLocalAmountError(result.ok ? undefined : result.message);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = validatePayoutAmount(amount);
    if (!result.ok) {
      setLocalAmountError(result.message);
      return;
    }
    setLocalAmountError(undefined);
    await onSubmit({
      stokvelId,
      memberId: selectedMemberId,
      amount,
      scheduledDate: date,
      note: note.trim() || null,
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="schedule-payout-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-text/40 p-4"
    >
      <div className="relative w-full max-w-md rounded-xl border border-border bg-white shadow-lg">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#c8e6c9]">
              <CalendarDays size={20} className="text-primary" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="schedule-payout-title"
                className="text-lg font-semibold text-text"
              >
                Schedule Payout
              </h2>
              <p className="mt-0.5 text-xs text-text-secondary">
                {stokvelName ? `${stokvelName} • Organizer Only` : "Organizer Only"}
              </p>
            </div>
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
            <Banner variant="error">{errorBanner}</Banner>
          )}

          {/* Recipient Member field */}
          <div className="space-y-1">
            <label htmlFor="sp-member" className="block text-sm font-medium text-text">
              Recipient Member
            </label>
            <select
              id="sp-member"
              aria-label="Recipient Member"
              value={selectedMemberId}
              onChange={(e) => setSelectedMemberId(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} (Slot #{m.slot})
                </option>
              ))}
            </select>
          </div>

          {/* Amount field */}
          <div className="space-y-1">
            <label htmlFor="sp-amount" className="block text-sm font-medium text-text">
              Payout Amount (ZAR)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-text-secondary">
                R
              </span>
              <input
                id="sp-amount"
                type="number"
                step="0.01"
                min="0.01"
                aria-label="Payout Amount"
                value={amount}
                onChange={(e) => handleAmountChange(Number(e.target.value))}
                className="w-full rounded-xl border border-border bg-surface py-2.5 pl-7 pr-3 text-sm text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            {localAmountError && (
              <p className="text-xs text-error">{localAmountError}</p>
            )}
          </div>

          {/* Date field */}
          <div className="space-y-1">
            <label htmlFor="sp-date" className="block text-sm font-medium text-text">
              Disbursement Date
            </label>
            <input
              id="sp-date"
              type="date"
              aria-label="Disbursement Date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Note field */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label htmlFor="sp-note" className="block text-sm font-medium text-text">
                Ledger Audit Note
              </label>
              <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-semibold text-text-secondary">
                Optional
              </span>
            </div>
            <textarea
              id="sp-note"
              aria-label="Ledger Audit Note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="e.g. Rotation slot 3 — EFT disbursement"
              className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text placeholder:text-text-secondary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Info box */}
          <div className="rounded-lg border border-success/40 bg-success/5 px-3 py-2 text-xs text-text-secondary">
            Scheduling will notify the recipient when payout is due.
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
            <Button variant="secondary" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              aria-label="Schedule"
              loading={submitting}
              disabled={submitting}
            >
              Schedule
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
