"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, LogOut, Trash2, Save } from "lucide-react";
import { Banner } from "@/components/Banner";
import { Button } from "@/components/Button";
import { Spinner } from "@/components/Spinner";
import { DeleteAccountModal } from "@/components/modals/DeleteAccount";

export function ProfileSettings({
  userId: _userId,
  fullName,
  phone = "",
  email,
  onSave,
  onLogOut,
  onDeleteAccount,
  saving = false,
  loading = false,
  error,
  successBanner,
}: {
  userId: string;
  fullName: string;
  phone?: string;
  email: string;
  onSave: (values: { fullName: string; phone: string }) => Promise<void>;
  onLogOut: () => void;
  onDeleteAccount: () => void;
  saving?: boolean;
  loading?: boolean;
  error?: string;
  successBanner?: string;
}) {
  const [nameValue, setNameValue] = useState(fullName);
  const [phoneValue, setPhoneValue] = useState(phone);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  if (loading) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-8">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      {/* Page header */}
      <div className="border-b border-border bg-surface px-6 py-4">
        <Link
          href="/stokvels"
          className="mb-2 inline-flex items-center gap-1.5 text-xs text-text-secondary hover:text-text"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Back to My Stokvels
        </Link>
        <h1 className="text-2xl font-bold text-text">Profile &amp; Settings</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Manage personal account credentials and account settings.
        </p>
      </div>

      {/* Banners */}
      <div className="px-6 pt-4 space-y-2">
        {error && <Banner variant="error">{error}</Banner>}
        {!error && successBanner && <Banner variant="success">{successBanner}</Banner>}
      </div>

      {/* Two-column layout */}
      <div className="flex flex-1 flex-col gap-6 p-6 lg:flex-row">
        {/* Left column */}
        <div className="flex flex-1 flex-col gap-6">
          {/* Account Credentials card */}
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-text">Account Credentials</h2>

            {/* Email — read-only */}
            <div className="mb-4">
              <p className="mb-1 text-xs font-medium text-text-secondary">Email</p>
              <p className="text-sm text-text">{email}</p>
            </div>

            {/* Full Legal Name */}
            <div className="mb-4">
              <label
                htmlFor="ps-full-name"
                className="mb-1 block text-xs font-medium text-text-secondary"
              >
                Full Legal Name
              </label>
              <input
                id="ps-full-name"
                type="text"
                value={nameValue}
                onChange={(e) => setNameValue(e.target.value)}
                className="w-full rounded-xl border border-border bg-white px-3 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            {/* Mobile Phone Number */}
            <div className="mb-6">
              <label
                htmlFor="ps-phone"
                className="mb-1 block text-xs font-medium text-text-secondary"
              >
                Mobile Phone Number
              </label>
              <input
                id="ps-phone"
                type="tel"
                value={phoneValue}
                onChange={(e) => setPhoneValue(e.target.value)}
                className="w-full rounded-xl border border-border bg-white px-3 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <Button
              variant="primary"
              type="button"
              aria-label="Save"
              disabled={saving}
              loading={saving}
              onClick={() => onSave({ fullName: nameValue, phone: phoneValue })}
              className="w-full sm:w-auto"
            >
              <Save size={16} aria-hidden="true" />
              Save
            </Button>
          </div>
        </div>

        {/* Right column */}
        <div className="flex w-full flex-col gap-6 lg:w-80">
          {/* Session card */}
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <h2 className="mb-3 text-base font-semibold text-text">Active Session</h2>
            <Button
              variant="secondary"
              type="button"
              aria-label="Log out"
              onClick={onLogOut}
              className="w-full"
            >
              <LogOut size={16} aria-hidden="true" />
              Log out
            </Button>
          </div>

          {/* Danger Zone */}
          <div className="rounded-2xl border border-error/30 bg-error/5 p-6">
            <h2 className="mb-1 text-base font-semibold text-error">
              Danger Zone — Account Termination
            </h2>
            <p className="mb-4 text-xs text-text-secondary">
              Permanently delete account. This operation is irrevocable.
            </p>
            <Button
              variant="destructive"
              type="button"
              aria-label="Delete account"
              onClick={() => setShowDeleteModal(true)}
              className="w-full"
            >
              <Trash2 size={16} aria-hidden="true" />
              Delete account
            </Button>
          </div>
        </div>
      </div>

      <DeleteAccountModal
        open={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={() => {
          setShowDeleteModal(false);
          onDeleteAccount();
        }}
      />
    </div>
  );
}
