"use client";
import { X, Trash2, ShieldAlert } from "lucide-react";
import { Banner } from "@/components/Banner";
import { Button } from "@/components/Button";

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
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-account-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    >
      <div className="relative w-full max-w-lg rounded-2xl border border-border bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-border px-6 py-5">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-error/10 text-error">
              <Trash2 size={22} aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-error">
                Destructive Action • Account Termination
              </p>
              <h2
                id="delete-account-title"
                className="text-xl font-bold text-text"
              >
                Account Deletion
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-text-secondary hover:bg-border/40"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 px-6 py-5">
          {errorBanner && <Banner variant="error">{errorBanner}</Banner>}

          <p className="text-sm text-text">
            Are you sure you want to permanently delete your StokvelOS account?
            Your profile credentials, login access, and mobile associations will
            be permanently removed. This action cannot be undone.
          </p>

          {/* Tamper-evident ledger notice */}
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
            <div className="flex items-start gap-3">
              <ShieldAlert size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-text">
                  StokvelOS Tamper-Evident Ledger Notice
                </p>
                <p className="mt-1 text-xs text-text-secondary">
                  In compliance with South African Stokvel Association (NASASA)
                  regulations and communal ledger immutability, previous rotational
                  contributions, multisig signatures, and payout records will be
                  retained anonymised indefinitely as{" "}
                  <span className="font-semibold text-text">&quot;Member #03-ANON&quot;</span> to
                  ensure rotational pool solvency and quorum integrity.
                </p>
              </div>
            </div>
          </div>

          {/* Consequences */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-text-secondary">
              Consequences for this account
            </p>
            <ul className="mt-2 space-y-1.5">
              {[
                "Active rotational rights transferred to group quorum",
                "Pending payout allocations re-allocated to queue",
                "Multi-factor authentication & cryptographic keys revoked",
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
              Cancel
            </Button>
            <Button
              variant="destructive"
              type="button"
              onClick={onConfirm}
              loading={submitting}
              disabled={submitting}
              aria-label="Delete account"
            >
              <Trash2 size={16} aria-hidden="true" />
              Delete account
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
