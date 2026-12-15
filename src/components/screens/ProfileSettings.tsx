"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, LogOut, Trash2, Save } from "lucide-react";
import { Banner } from "@/components/Banner";
import { Button } from "@/components/Button";
import { Spinner } from "@/components/Spinner";
import { DeleteAccountModal } from "@/components/modals/DeleteAccount";
import { deleteAccount, signOut, updateProfile } from "@/lib/api/auth";
import { createClient } from "@/lib/supabase/client";
import { MESSAGES } from "@/lib/messages";
import { TopBarActions } from "@/components/TopBarActions";

/**
 * S13 — Profile & Settings. The action handlers are optional: when a handler
 * is not injected (the production /profile route), the screen performs the
 * real OP5/OP6 calls through the browser Supabase client itself, so save,
 * log out and delete account always do something in production.
 */
export function ProfileSettings({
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
  userInitials,
  userName,
}: {
  userId: string;
  fullName: string;
  phone?: string;
  email: string;
  onSave?: (values: { fullName: string; phone: string }) => void | Promise<void>;
  onLogOut?: () => void;
  onDeleteAccount?: () => void;
  saving?: boolean;
  loading?: boolean;
  error?: string;
  successBanner?: string;
  userInitials?: string;
  userName?: string;
}) {
  const [nameValue, setNameValue] = useState(fullName);
  const [phoneValue, setPhoneValue] = useState(phone);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [internalSaving, setInternalSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [internalError, setInternalError] = useState<string | undefined>();
  const [deleteError, setDeleteError] = useState<string | undefined>();
  const [internalSuccess, setInternalSuccess] = useState<string | undefined>();

  const router = useRouter();
  const busy = saving || internalSaving;
  const shownError = error ?? internalError;
  const shownSuccess = shownError ? undefined : (successBanner ?? internalSuccess);

  async function handleSave() {
    const values = { fullName: nameValue, phone: phoneValue };
    if (onSave) {
      await onSave(values);
      return;
    }
    setInternalSaving(true);
    const result = await updateProfile(createClient(), {
      fullName: values.fullName,
      phone: values.phone.trim() || null,
    });
    setInternalSaving(false);
    if (!result.ok) {
      setInternalSuccess(undefined);
      setInternalError(result.message);
      return;
    }
    setInternalError(undefined);
    setInternalSuccess(MESSAGES.profileSaved);
      router.refresh();
  }

  async function handleLogOut() {
    if (onLogOut) {
      onLogOut();
      return;
    }
    const result = await signOut(createClient());
    if (result.ok) {
      window.location.href = "/";
    } else {
      setInternalError(result.message);
    }
  }

  async function handleConfirmDelete() {
    if (onDeleteAccount) {
      onDeleteAccount();
      return;
    }
    setDeleting(true);
    const result = await deleteAccount(createClient());
    setDeleting(false);
    if (!result.ok) {
      setDeleteError(result.message);
      return;
    }
    setShowDeleteModal(false);
    setDeleteError(undefined);
    setInternalSuccess(MESSAGES.accountDeleted);
    // The account no longer exists; clear the stale session and leave.
    await signOut(createClient());
    window.location.href = "/log-in";
  }

  if (loading) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-8">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      {/* Unified header row: page title left, shared cluster right */}
      <header className="flex items-center justify-between border-b border-border bg-surface px-6 py-4">
        <div>
          <Link
            href="/stokvels"
            className="mb-2 inline-flex items-center gap-1.5 text-xs text-text-secondary hover:text-text"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            {MESSAGES.backToStokvels}
          </Link>
          <h1 className="text-2xl font-bold text-text">{MESSAGES.profileTitle}</h1>
          <p className="mt-1 text-sm text-text-secondary">{MESSAGES.profileSubtitle}</p>
        </div>
        <TopBarActions userInitials={userInitials} userName={userName} />
      </header>

      {/* Banners */}
      <div className="space-y-2 px-6 pt-4">
        {shownError && <Banner variant="error">{shownError}</Banner>}
        {shownSuccess && <Banner variant="success">{shownSuccess}</Banner>}
      </div>

      {/* Two-column layout */}
      <div className="flex flex-1 flex-col gap-6 p-6 lg:flex-row">
        {/* Left column */}
        <div className="flex flex-1 flex-col gap-6">
          {/* Account Credentials card */}
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-text">
              {MESSAGES.accountCredentials}
            </h2>

            {/* Email — read-only */}
            <div className="mb-4">
              <p className="mb-1 text-xs font-medium text-text-secondary">
                {MESSAGES.emailLabel}
              </p>
              <p className="text-sm text-text">{email}</p>
            </div>

            {/* Full Legal Name */}
            <div className="mb-4">
              <label
                htmlFor="ps-full-name"
                className="mb-1 block text-xs font-medium text-text-secondary"
              >
                {MESSAGES.fullNameLabel}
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
                {MESSAGES.phoneLabel}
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
              disabled={busy}
              loading={busy}
              onClick={() => void handleSave()}
              className="w-full sm:w-auto"
            >
              <Save size={16} aria-hidden="true" />
              {MESSAGES.saveButton}
            </Button>
          </div>
        </div>

        {/* Right column */}
        <div className="flex w-full flex-col gap-6 lg:w-80">
          {/* Session card */}
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <h2 className="mb-3 text-base font-semibold text-text">
              {MESSAGES.activeSession}
            </h2>
            <Button
              variant="secondary"
              type="button"
              onClick={() => void handleLogOut()}
              className="w-full"
            >
              <LogOut size={16} aria-hidden="true" />
              {MESSAGES.logOut}
            </Button>
          </div>

          {/* Danger Zone */}
          <div className="rounded-2xl border border-error/30 bg-error/5 p-6">
            <h2 className="mb-1 text-base font-semibold text-error">
              {MESSAGES.dangerZoneTitle}
            </h2>
            <p className="mb-4 text-xs text-text-secondary">
              {MESSAGES.confirmDeleteAccount}
            </p>
            <Button
              variant="destructive"
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="w-full"
            >
              <Trash2 size={16} aria-hidden="true" />
              {MESSAGES.deleteButton}
            </Button>
          </div>
        </div>
      </div>

      <DeleteAccountModal
        open={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setDeleteError(undefined);
        }}
        onConfirm={() => void handleConfirmDelete()}
        submitting={deleting}
        errorBanner={deleteError}
      />
    </div>
  );
}
