"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Banner } from "@/components/Banner";
import { Button } from "@/components/Button";
import type { MarkPayoutPaidInput } from "@/lib/api/payouts";

function formatAmount(amount: number): string {
  const parts = amount.toFixed(2).split(".");
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `R${parts[0]}.${parts[1]}`;
}

export function MarkPayoutPaid({
  open,
  stokvelId,
  payoutId,
  memberName,
  amount,
  onClose,
  onSubmit,
  submitting = false,
  errorBanner,
}: {
  open: boolean;
  stokvelId: string;
  payoutId: string;
  memberName: string;
  amount: number;
  onClose: () => void;
  onSubmit: (input: MarkPayoutPaidInput) => Promise<void>;
  submitting?: boolean;
  errorBanner?: string;
}) {
  const defaultPaidAt = new Date().toISOString().slice(0, 16);
  const [paidAt, setPaidAt] = useState(defaultPaidAt);
  const [note, setNote] = useState("");

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await onSubmit({
      stokvelId,
      payoutId,
      paidAt,
      note: note.trim() || null,
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mark-payout-paid-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-text/40 p-4"
    >
      <div className="relative w-full max-w-md rounded-xl border border-border bg-white shadow-lg">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-border px-5 py-4">
          <div>
            <h2
              id="mark-payout-paid-title"
              className="text-lg font-semibold text-text"
            >
              Mark Payout Paid
            </h2>
            <p className="mt-0.5 text-xs text-text-secondary">Organizer Only</p>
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
            <Banner variant="error" autoDismissMs={6000}>{errorBanner}</Banner>
          )}

          {/* Context card */}
          <div className="rounded-lg border border-border bg-surface px-4 py-3">
            <p className="text-sm font-semibold text-text">{memberName}</p>
            <p className="mt-1 text-xl font-bold text-primary">{formatAmount(amount)}</p>
          </div>

          {/* Paid At field */}
          <div className="space-y-1">
            <label htmlFor="mpp-paidat" className="block text-sm font-medium text-text">
              Paid At
            </label>
            <input
              id="mpp-paidat"
              type="datetime-local"
              aria-label="Paid At"
              value={paidAt}
              onChange={(e) => setPaidAt(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Note field */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label htmlFor="mpp-note" className="block text-sm font-medium text-text">
                Ledger Audit Note
              </label>
              <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-semibold text-text-secondary">
                Optional
              </span>
            </div>
            <textarea
              id="mpp-note"
              aria-label="Ledger Audit Note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="e.g. Cash payment confirmed"
              className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text placeholder:text-text-secondary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
            <Button variant="secondary" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              aria-label="Mark Paid"
              loading={submitting}
              disabled={submitting}
            >
              Mark Paid
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
