"use client";

import { useState } from "react";
import { X, AlertTriangle } from "lucide-react";
import { Banner } from "@/components/Banner";
import { Button } from "@/components/Button";
import { MESSAGES } from "@/lib/messages";
import { type RaiseDisputeInput } from "@/lib/api/disputes";

export function RaiseDispute({
  open,
  stokvelId,
  stokvelName,
  onClose,
  onSubmit,
  submitting = false,
  errorBanner,
}: {
  open: boolean;
  stokvelId: string;
  stokvelName?: string;
  onClose: () => void;
  onSubmit: (input: RaiseDisputeInput) => Promise<void>;
  submitting?: boolean;
  errorBanner?: string;
}) {
  const [subjectType, setSubjectType] = useState<"contribution" | "payout" | "stokvel">("contribution");
  const [description, setDescription] = useState("");
  const [descError, setDescError] = useState<string | undefined>();

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = description.trim();
    if (!trimmed) {
      setDescError(MESSAGES.couldNotSave);
      return;
    }
    setDescError(undefined);
    await onSubmit({
      stokvelId,
      subjectType,
      description: trimmed,
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="raise-dispute-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-text/40 p-4"
    >
      <div className="relative w-full max-w-md rounded-xl border border-border bg-white shadow-lg">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-warning/10">
              <AlertTriangle size={20} className="text-warning" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="raise-dispute-title"
                className="text-lg font-semibold text-text"
              >
                Raise Dispute
              </h2>
              <p className="mt-0.5 text-xs text-text-secondary">
                {stokvelName ? `${stokvelName} • Members Only` : "Members Only"}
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
            <Banner variant="error" autoDismissMs={6000}>{errorBanner}</Banner>
          )}

          {/* Subject Type field */}
          <div className="space-y-1">
            <label htmlFor="rd-type" className="block text-sm font-medium text-text">
              Subject Type
            </label>
            <select
              id="rd-type"
              aria-label="Subject Type"
              value={subjectType}
              onChange={(e) => setSubjectType(e.target.value as "contribution" | "payout" | "stokvel")}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="contribution">Contribution</option>
              <option value="payout">Payout</option>
              <option value="stokvel">Stokvel</option>
            </select>
          </div>

          {/* Description field */}
          <div className="space-y-1">
            <label htmlFor="rd-desc" className="block text-sm font-medium text-text">
              Description
            </label>
            <textarea
              id="rd-desc"
              aria-label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              maxLength={2000}
              placeholder="Describe the issue clearly..."
              className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text placeholder:text-text-secondary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            {descError && (
              <p className="text-xs text-error">{descError}</p>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
            <Button variant="secondary" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              aria-label="Submit Raise Dispute"
              loading={submitting}
              disabled={submitting}
            >
              Submit
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
