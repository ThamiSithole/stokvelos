"use client";
import { useEffect, useRef } from "react";
import { X, Trash2, ShieldAlert } from "lucide-react";
import { Banner } from "@/components/Banner";
import { Button } from "@/components/Button";
import { MESSAGES } from "@/lib/messages";

const FOCUSABLE =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function DeleteAccountModal({
  open,
  onClose,
  onConfirm,
  submitting = false,
  errorBanner,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  submitting?: boolean;
  errorBanner?: string;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  // M4 a11y: Escape closes, Tab is trapped inside the dialog, and focus
  // returns to the element that opened the modal when it unmounts.
  useEffect(() => {
    if (!open) return;
    previouslyFocused.current = document.activeElement as HTMLElement | null;

    const focusables = () =>
      Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
    focusables()[0]?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocused.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-account-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    >
      <div
        ref={dialogRef}
        className="relative w-full max-w-lg rounded-2xl border border-border bg-white shadow-xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-border px-6 py-5">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-error/10 text-error">
              <Trash2 size={22} aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-error">
                {MESSAGES.deleteAccountModalLabel}
              </p>
              <h2
                id="delete-account-title"
                className="text-xl font-bold text-text"
              >
                {MESSAGES.deleteAccountTitle}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={MESSAGES.close}
            className="rounded-lg p-1.5 text-text-secondary hover:bg-border/40"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 px-6 py-5">
          {errorBanner && <Banner variant="error" autoDismissMs={6000}>{errorBanner}</Banner>}

          <p className="text-sm text-text">{MESSAGES.deleteAccountBody}</p>

          {/* Tamper-evident ledger notice */}
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
            <div className="flex items-start gap-3">
              <ShieldAlert size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-text">
                  {MESSAGES.ledgerNoticeTitle}
                </p>
                <p className="mt-1 text-xs text-text-secondary">
                  {MESSAGES.ledgerNoticeBody}
                </p>
              </div>
            </div>
          </div>

          {/* Consequences */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-text-secondary">
              {MESSAGES.consequencesTitle}
            </p>
            <ul className="mt-2 space-y-1.5">
              {[
                MESSAGES.consequenceRotation,
                MESSAGES.consequencePayouts,
                MESSAGES.consequenceKeys,
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-text">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-error" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Footer buttons */}
          <div className="flex justify-end gap-3 border-t border-border pt-4">
            <Button variant="secondary" type="button" onClick={onClose}>
              {MESSAGES.cancelButton}
            </Button>
            <Button
              variant="destructive"
              type="button"
              onClick={onConfirm}
              loading={submitting}
              disabled={submitting}
            >
              <Trash2 size={16} aria-hidden="true" />
              {MESSAGES.deleteButton}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
