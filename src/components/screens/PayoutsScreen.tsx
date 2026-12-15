"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CalendarDays, CheckCircle } from "lucide-react";
import { Banner } from "@/components/Banner";
import { EmptyState } from "@/components/EmptyState";
import { Spinner } from "@/components/Spinner";
import { MESSAGES } from "@/lib/messages";
import { createClient } from "@/lib/supabase/client";
import {
  schedulePayout,
  markPayoutPaid,
  type SchedulePayoutInput,
  type MarkPayoutPaidInput,
  type PayoutData,
  type PayoutRecord,
} from "@/lib/api/payouts";
import { SchedulePayout } from "@/components/modals/SchedulePayout";
import { MarkPayoutPaid } from "@/components/modals/MarkPayoutPaid";
import { TopBarActions } from "@/components/TopBarActions";

type ScreenMember = {
  id: string;
  name: string;
  userId: string;
  role: string;
  status: string;
  joinedAt: string;
};

function formatAmount(amount: number): string {
  const parts = amount.toFixed(2).split(".");
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `R${parts[0]}.${parts[1]}`;
}

function StatusBadge({ status }: { status: string }) {
  if (status === "scheduled")
    return (
      <span className="rounded-full bg-success/10 px-2 py-0.5 text-xs font-semibold text-primary">
        Scheduled
      </span>
    );
  if (status === "paid")
    return (
      <span className="rounded-full bg-success/20 px-2 py-0.5 text-xs font-semibold text-primary">
        Paid
      </span>
    );
  if (status === "overdue")
    return (
      <span className="rounded-full bg-error/10 px-2 py-0.5 text-xs font-semibold text-error">
        Overdue
      </span>
    );
  return (
    <span className="rounded-full bg-border px-2 py-0.5 text-xs font-semibold text-text-secondary">
      Pending
    </span>
  );
}

/** S9 — Payouts & Rotational Disbursements screen. */
export function PayoutsScreen({
  stokvelId,
  stokvelName,
  payoutData,
  members,
  isOrganizer = false,
  loading = false,
  error,
  successBanner,
  onScheduled,
  onMarkedPaid,
  userInitials,
  userName,
}: {
  stokvelId: string;
  stokvelName?: string;
  payoutData: PayoutData;
  members: ScreenMember[];
  isOrganizer?: boolean;
  loading?: boolean;
  error?: string;
  successBanner?: string;
  onScheduled?: () => void;
  onMarkedPaid?: () => void;
  userInitials?: string;
  userName?: string;
}) {
  const router = useRouter();
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showMarkPaidModal, setShowMarkPaidModal] = useState(false);
  const [selectedPayout, setSelectedPayout] = useState<PayoutRecord | null>(null);
  const [scheduleSubmitting, setScheduleSubmitting] = useState(false);
  const [markPaidSubmitting, setMarkPaidSubmitting] = useState(false);
  const [scheduleError, setScheduleError] = useState<string | undefined>();
  const [markPaidError, setMarkPaidError] = useState<string | undefined>();
  const [localSuccessBanner, setLocalSuccessBanner] = useState<string | undefined>(
    successBanner,
  );

  const membersMap = new Map(members.map((m) => [m.id, m.name]));
  function getMemberName(memberId: string): string {
    return membersMap.get(memberId) ?? "Unknown";
  }

  async function handleScheduleSubmit(input: SchedulePayoutInput) {
    setScheduleSubmitting(true);
    const result = await schedulePayout(createClient(), input);
    setScheduleSubmitting(false);
    if (!result.ok) {
      setScheduleError(result.message);
      return;
    }
    setShowScheduleModal(false);
    router.refresh();
    setScheduleError(undefined);
    setLocalSuccessBanner(MESSAGES.payoutScheduled);
    onScheduled?.();
  }

  async function handleMarkPaidSubmit(input: MarkPayoutPaidInput) {
    setMarkPaidSubmitting(true);
    const result = await markPayoutPaid(createClient(), input);
    setMarkPaidSubmitting(false);
    if (!result.ok) {
      setMarkPaidError(result.message);
      return;
    }
    setShowMarkPaidModal(false);
    router.refresh();
    setMarkPaidError(undefined);
    setLocalSuccessBanner(MESSAGES.payoutMarkedPaid);
    onMarkedPaid?.();
  }

  const totalDisbursed = payoutData.rows
    .filter((r) => r.status === "paid")
    .reduce((sum, r) => sum + r.amount, 0);
  const nextPayout = payoutData.rows.find((r) => r.status === "scheduled");
  const paidCount = payoutData.rows.filter((r) => r.status === "paid").length;
  const totalCount = payoutData.rows.length;

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex flex-col gap-3 border-b border-border bg-surface px-4 py-4 md:flex-row md:items-center md:justify-between md:px-6">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <Link
            href={`/stokvels/${stokvelId}`}
            className="flex shrink-0 items-center gap-1 text-sm text-text-secondary hover:text-text transition-colors"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Overview
          </Link>
          {stokvelName && (
            <div className="flex min-w-0 max-w-full items-center gap-2 rounded-full border border-border bg-surface px-3 py-1">
              <span className="min-w-0 truncate text-sm font-semibold text-text">{stokvelName}</span>
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2 md:justify-end">
          <button
            type="button"
            className="flex items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-semibold text-text shadow-sm hover:bg-surface/80 transition-colors"
          >
            Export CSV
          </button>
          {isOrganizer && (
            <button
              type="button"
              onClick={() => setShowScheduleModal(true)}
              className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary/90"
              aria-label="Schedule"
            >
              <CalendarDays size={14} aria-hidden="true" />
              Schedule
            </button>
          )}
          <TopBarActions userInitials={userInitials} userName={userName} />
        </div>
      </header>

      <main className="flex-1 space-y-5 p-6">
        {error && <Banner variant="error" autoDismissMs={6000}>{error}</Banner>}
        {localSuccessBanner && (
          <Banner variant="success">{localSuccessBanner}</Banner>
        )}

        <div>
          <h1 className="text-2xl font-bold text-text">
            Payouts &amp; Rotational Disbursements
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Rotation matrix, schedule and disbursement tracking for{" "}
            {stokvelName ?? "your stokvel"}.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner size="lg" />
          </div>
        ) : payoutData.rows.length === 0 ? (
          <EmptyState message={MESSAGES.noPayouts} />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Total Disbursed
                </p>
                <p className="mt-1 text-2xl font-bold text-text">
                  {formatAmount(totalDisbursed)}
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Next Payout
                </p>
                <p className="mt-1 text-xl font-bold text-text">
                  {nextPayout ? formatAmount(nextPayout.amount) : "\u2014"}
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Completed
                </p>
                <p className="mt-1 text-2xl font-bold text-text">
                  {paidCount}/{totalCount}
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Rotation Size
                </p>
                <p className="mt-1 text-2xl font-bold text-text">
                  {payoutData.rotationOrder.length}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-background">
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-text-secondary">
                      Slot
                    </th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-text-secondary">
                      Member
                    </th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-text-secondary">
                      Amount
                    </th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-text-secondary">
                      Scheduled Date
                    </th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-text-secondary">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-text-secondary">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {payoutData.rows.map((row, idx) => (
                    <tr key={row.id} className="hover:bg-background/60">
                      <td className="px-4 py-3 text-xs text-text-secondary">
                        #{String(idx + 1).padStart(2, "0")}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-text">
                          {getMemberName(row.memberId)}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-text">
                        {formatAmount(row.amount)}
                      </td>
                      <td className="px-4 py-3 text-text-secondary">
                        {row.scheduledDate}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={row.status} />
                      </td>
                      <td className="px-4 py-3">
                        {isOrganizer && row.status === "scheduled" && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPayout(row);
                              setShowMarkPaidModal(true);
                            }}
                            aria-label="Mark Paid"
                            className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary/90"
                          >
                            {"\u2713"} Mark Paid
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
              <div className="flex items-center gap-2">
                <CheckCircle size={16} className="text-success" aria-hidden="true" />
                <p className="text-sm font-semibold text-text">Escrow Health</p>
              </div>
              <p className="mt-1 text-sm text-text-secondary">
                {paidCount} of {totalCount} payouts completed.{" "}
                {payoutData.nextMemberId
                  ? `Next: ${getMemberName(payoutData.nextMemberId)}`
                  : "All members have received their payout."}
              </p>
            </div>
          </>
        )}
      </main>

      <SchedulePayout
        open={showScheduleModal}
        stokvelId={stokvelId}
        stokvelName={stokvelName}
        members={members.map((m, i) => ({ id: m.id, name: m.name, slot: i + 1 }))}
        nextMemberId={payoutData.nextMemberId ?? undefined}
        onClose={() => {
          setShowScheduleModal(false);
          setScheduleError(undefined);
        }}
        onSubmit={handleScheduleSubmit}
        submitting={scheduleSubmitting}
        errorBanner={scheduleError}
      />
      <MarkPayoutPaid
        open={showMarkPaidModal}
        stokvelId={stokvelId}
        payoutId={selectedPayout?.id ?? ""}
        memberName={selectedPayout ? getMemberName(selectedPayout.memberId) : ""}
        amount={selectedPayout?.amount ?? 0}
        onClose={() => {
          setShowMarkPaidModal(false);
          setMarkPaidError(undefined);
          setSelectedPayout(null);
        }}
        onSubmit={handleMarkPaidSubmit}
        submitting={markPaidSubmitting}
        errorBanner={markPaidError}
      />
    </div>
  );
}
