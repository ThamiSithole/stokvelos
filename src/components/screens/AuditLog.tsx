"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Download, Shield, Search } from "lucide-react";
import { Banner } from "@/components/Banner";
import { EmptyState } from "@/components/EmptyState";
import { Spinner } from "@/components/Spinner";
import { MESSAGES } from "@/lib/messages";
import { type AuditEntry } from "@/lib/api/audit";
import {
  type DisputeRecord,
  type RaiseDisputeInput,
  raiseDispute,
  resolveDispute,
} from "@/lib/api/disputes";
import { createClient } from "@/lib/supabase/client";
import { RaiseDispute } from "@/components/modals/RaiseDispute";
import { TopBarActions } from "@/components/TopBarActions";

function getInitials(name: string) {
  const parts = name.trim().split(" ");
  return parts.length >= 2
    ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
    : name.slice(0, 2).toUpperCase();
}

function formatTimestamp(iso: string) {
  const d = new Date(iso);
  const day = String(d.getUTCDate()).padStart(2, "0");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const month = months[d.getUTCMonth()];
  const year = d.getUTCFullYear();
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${day} ${month} ${year}, ${hh}:${mm}`;
}

function actionColor(action: string) {
  const lower = action.toLowerCase();
  if (lower.includes("contribution")) return "bg-success/10 text-success";
  if (lower.includes("payout")) return "bg-warning/10 text-warning";
  return "bg-primary/10 text-primary";
}

type TabKey = "all" | "contributions" | "payouts" | "governance";

/** S11 — Audit Log. Immutable cryptographic activity feed. */
export function AuditLog({
  stokvelId,
  stokvelName,
  entries,
  disputes,
  isMember = false,
  isOrganizer = false,
  loading = false,
  error,
  successBanner: successBannerProp,
  onDisputeRaised,
  onDisputeResolved,
  userInitials,
  userName,
}: {
  stokvelId: string;
  stokvelName?: string;
  entries: AuditEntry[];
  disputes: DisputeRecord[];
  isMember?: boolean;
  isOrganizer?: boolean;
  loading?: boolean;
  error?: string;
  successBanner?: string;
  onDisputeRaised?: () => void;
  onDisputeResolved?: () => void;
  userInitials?: string;
  userName?: string;
}) {
  const [showRaiseModal, setShowRaiseModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | undefined>();
  const [localSuccessBanner, setLocalSuccessBanner] = useState<string | undefined>(successBannerProp);
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<TabKey>("all");

  // Resolve inline state: disputeId -> true means form is open
  const [resolveOpen, setResolveOpen] = useState<Record<string, boolean>>({});
  const [resolveNote, setResolveNote] = useState<Record<string, string>>({});
  const [resolveSubmitting, setResolveSubmitting] = useState<Record<string, boolean>>({});
  const [resolveError, setResolveError] = useState<Record<string, string>>({});

  async function handleRaiseDispute(input: RaiseDisputeInput) {
    setSubmitting(true);
    setModalError(undefined);
    const client = createClient();
    const result = await raiseDispute(client, input);
    setSubmitting(false);
    if (!result.ok) {
      setModalError(result.message);
    } else {
      setShowRaiseModal(false);
      setModalError(undefined);
      setLocalSuccessBanner(MESSAGES.disputeRaised);
      router.refresh();
      onDisputeRaised?.();
    }
  }

  async function handleResolveDispute(disputeId: string) {
    const note = (resolveNote[disputeId] ?? "").trim();
    if (!note) {
      setResolveError((prev) => ({ ...prev, [disputeId]: MESSAGES.couldNotSave }));
      return;
    }
    setResolveSubmitting((prev) => ({ ...prev, [disputeId]: true }));
    setResolveError((prev) => ({ ...prev, [disputeId]: "" }));
    const client = createClient();
    const result = await resolveDispute(client, { stokvelId, disputeId, resolutionNote: note });
    setResolveSubmitting((prev) => ({ ...prev, [disputeId]: false }));
    if (!result.ok) {
      setResolveError((prev) => ({ ...prev, [disputeId]: result.message }));
    } else {
      setResolveOpen((prev) => ({ ...prev, [disputeId]: false }));
      setLocalSuccessBanner(MESSAGES.disputeResolved);
      router.refresh();
      onDisputeResolved?.();
    }
  }

  // Filter entries
  const filteredEntries = entries.filter((e) => {
    const matchSearch =
      !searchQuery ||
      e.actorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.action.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchSearch) return false;
    if (activeTab === "all") return true;
    if (activeTab === "contributions") return e.entityType === "contribution";
    if (activeTab === "payouts") return e.entityType === "payout";
    // governance = everything that's not contribution or payout
    return e.entityType !== "contribution" && e.entityType !== "payout";
  });

  const openDisputes = disputes.filter((d) => d.status === "open");
  const resolvedDisputes = disputes.filter((d) => d.status === "resolved");

  const tabs: { key: TabKey; label: string }[] = [
    { key: "all", label: "All" },
    { key: "contributions", label: "Contributions" },
    { key: "payouts", label: "Payouts" },
    { key: "governance", label: "Governance" },
  ];

  return (
    <div className="flex flex-1 flex-col">
      {/* Header bar */}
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
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                S
              </span>
              <span className="min-w-0 truncate text-sm font-semibold text-text">{stokvelName}</span>
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2 md:justify-end">
          <button
            type="button"
            disabled
            title="Export coming in Phase 6"
            className="flex items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-semibold text-text shadow-sm opacity-50 cursor-not-allowed"
          >
            <Download size={14} aria-hidden="true" />
            Export Ledger
          </button>
          {isMember && (
            <button
              type="button"
              onClick={() => setShowRaiseModal(true)}
              aria-label="Raise Dispute"
              className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary/90 transition-colors"
            >
              Raise Dispute
            </button>
          )}
          <TopBarActions userInitials={userInitials} userName={userName} />
        </div>
      </header>

      <main className="flex-1 space-y-5 p-6">
        {/* Banners */}
        {error && <Banner variant="error" autoDismissMs={6000}>{error}</Banner>}
        {localSuccessBanner && <Banner variant="success">{localSuccessBanner}</Banner>}

        {/* Page heading */}
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-text">Audit Log</h1>
            <span className="flex items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
              <Shield size={12} aria-hidden="true" />
            </span>
          </div>
          <p className="mt-1 text-sm text-text-secondary">
            Immutable cryptographic activity feed
          </p>
        </div>

        {/* 4 Stat cards */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Total Events
            </p>
            <p className="mt-1 text-2xl font-bold text-text">{entries.length}</p>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Consensus Status
            </p>
            <p className="mt-1 text-2xl font-bold text-text">
              {entries.length > 0 ? "Verified" : "—"}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Active Disputes
            </p>
            <p className="mt-1 text-2xl font-bold text-text">{openDisputes.length}</p>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Resolved Disputes
            </p>
            <p className="mt-1 text-2xl font-bold text-text">{resolvedDisputes.length}</p>
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <Spinner size="lg" />
        ) : entries.length === 0 && disputes.length === 0 ? (
          <EmptyState message={MESSAGES.noAuditEvents} />
        ) : (
          <>
            {/* Filter section */}
            <div className="space-y-3">
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  placeholder="Search by actor or action..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-4 text-sm text-text placeholder:text-text-secondary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      activeTab === tab.key
                        ? "border-primary bg-primary text-white"
                        : "border-border bg-surface text-text hover:bg-surface/80"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Audit event cards feed */}
            <div className="space-y-3">
              {filteredEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl border border-border bg-surface p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      {/* Avatar */}
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-border text-xs font-bold text-text">
                        {getInitials(entry.actorName)}
                      </div>
                      <div>
                        <p className="font-semibold text-text">{entry.actorName}</p>
                        <span
                          className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${actionColor(entry.action)}`}
                        >
                          {entry.action}
                        </span>
                      </div>
                    </div>
                    <p className="shrink-0 text-xs text-text-secondary">
                      {formatTimestamp(entry.createdAt)}
                    </p>
                  </div>
                  {/* Before/after panels */}
                  {(entry.before !== null || entry.after !== null) && (
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {entry.before !== null && (
                        <div className="rounded-lg bg-background p-2 text-xs text-text-secondary">
                          <p className="mb-1 font-semibold">Before</p>
                          <pre className="overflow-auto whitespace-pre-wrap break-all">
                            {JSON.stringify(entry.before, null, 2)}
                          </pre>
                        </div>
                      )}
                      {entry.after !== null && (
                        <div className="rounded-lg bg-background p-2 text-xs text-text-secondary">
                          <p className="mb-1 font-semibold">After</p>
                          <pre className="overflow-auto whitespace-pre-wrap break-all">
                            {JSON.stringify(entry.after, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Disputes section */}
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-text">Disputes</h2>
              {disputes.length === 0 && entries.length > 0 ? (
                <EmptyState message={MESSAGES.noDisputes} />
              ) : (
                disputes.map((dispute) => (
                  <div
                    key={dispute.id}
                    className="rounded-xl border border-border bg-surface p-4 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                            dispute.status === "open"
                              ? "bg-warning/10 text-warning"
                              : "bg-success/10 text-success"
                          }`}
                        >
                          {dispute.status === "open" ? "Open" : "Resolved"}
                        </span>
                        <p className="text-xs text-text-secondary">
                          Raised by: {dispute.raisedBy}
                        </p>
                        <p className="text-sm text-text">{dispute.description}</p>
                        {dispute.resolutionNote && (
                          <p className="text-xs text-text-secondary">
                            Resolution: {dispute.resolutionNote}
                          </p>
                        )}
                      </div>
                      {isOrganizer && dispute.status === "open" && !resolveOpen[dispute.id] && (
                        <button
                          type="button"
                          onClick={() =>
                            setResolveOpen((prev) => ({ ...prev, [dispute.id]: true }))
                          }
                          className="shrink-0 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-text hover:bg-background/60"
                        >
                          Resolve
                        </button>
                      )}
                    </div>
                    {/* Inline resolve form */}
                    {isOrganizer && dispute.status === "open" && resolveOpen[dispute.id] && (
                      <div className="mt-3 space-y-2">
                        <textarea
                          rows={3}
                          placeholder="Resolution note..."
                          value={resolveNote[dispute.id] ?? ""}
                          onChange={(e) =>
                            setResolveNote((prev) => ({ ...prev, [dispute.id]: e.target.value }))
                          }
                          className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text placeholder:text-text-secondary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                        />
                        {resolveError[dispute.id] && (
                          <p className="text-xs text-error">{resolveError[dispute.id]}</p>
                        )}
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleResolveDispute(dispute.id)}
                            disabled={resolveSubmitting[dispute.id]}
                            className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary/90 disabled:opacity-50"
                          >
                            Confirm Resolve
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setResolveOpen((prev) => ({ ...prev, [dispute.id]: false }))
                            }
                            className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-text hover:bg-background/60"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </main>

      {/* RaiseDispute modal */}
      <RaiseDispute
        open={showRaiseModal}
        stokvelId={stokvelId}
        stokvelName={stokvelName}
        onClose={() => {
          setShowRaiseModal(false);
          setModalError(undefined);
        }}
        onSubmit={handleRaiseDispute}
        submitting={submitting}
        errorBanner={modalError}
      />
    </div>
  );
}
