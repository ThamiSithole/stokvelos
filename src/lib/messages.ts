/**
 * Exact user-facing copy from docs/PRD.md and IMPLEMENTATION_PLAN.md §10.
 * Do not reword these strings: component and integration tests assert them.
 */
export const MESSAGES = {
  // Accounts (OP1–OP4, PRD §5)
  accountExists: "This email already has an account.",
  invalidCredentials: "Invalid credentials.",
  verifyEmail: "Please verify email.",
  resetSent: "If an account exists, a reset link has been sent.",
  consentRequired:
    "Confirm that you are 18 or older and accept the Privacy Policy.",
  passwordRule: "At least 8 characters, including at least 1 number",
  // S2 checkbox label is exactly "I accept the Privacy Policy" (Stitch decision 4).
  privacyPrefix: "I accept the ",
  privacyLinkText: "Privacy Policy",
  privacyLink: "/privacy",
  ageCheckbox: "I confirm that I am 18 or older",
  accountCreated: "Account created.",

  // Connectivity / session
  noConnection: "No connection.",
  pleaseLoginAgain: "Please log in again.",
  couldNotLoad: "Couldn't load. Try again.",
  couldNotSave: "Couldn't save.",
  couldNotJoin: "Couldn't join. Try again.",
  saved: "Saved.",

  // Groups and members (BR1, BR2, BR6, BR7, BR13)
  onlyOrganizer: "Only the organizer can do this.",
  onlyMembersDispute: "Only members can raise a dispute.",
  inviteExpired: "This invite has expired. Ask the organizer for a new link.",
  inviteUsed: "This invite has already been used.",
  emptyStokvels: "You're not in any stokvel yet. Create one or join with a link.",
  noMembers: "No members yet. Invite someone.",
  noSearchResults: "No stokvels match your search.",
  memberJoined: "Member joined.",
  memberRemoved: "Member removed.",
  memberRemoveUnpaid: (name: string) =>
    `Cannot remove: ${name} has an unpaid payout. Reassign first.`,
  deleteGroupConfirm: (name: string) =>
    `Delete ${name}? All contributions, payouts and disputes will be removed. This cannot be undone.`,
  stokvelNameRequired: "Enter a stokvel name.",
  amountRange: "Amount must be between R0.01 and R1,000,000.",
  frequencyRequired: "Choose weekly or monthly.",
  // T-BR5-1 — exact copy from supabase/migrations/0003_functions.sql.
  payoutAmountRange: "Payout amount must be between R0.01 and R10,000,000.",

  // Contributions (BR4, OP16, OP17, S7/S8)
  noContributions: "No contributions yet. Record the first one.",
  contributionRecorded: "Contribution recorded.",
  duplicateContribution: (name: string, period: string) =>
    `A contribution for ${name} for ${period} already exists. Edit instead?`,

  // S12 destructive action (Stitch decision 7)
  deleteGroupButton: "Delete stokvel",
  cancelButton: "Cancel",

  // Payouts (BR5, OP18, OP19, S9)
  noPayouts: "No payouts scheduled yet.",
  payoutScheduled: "Payout scheduled.",
  payoutMarkedPaid: "Payout marked paid.",

  // Audit & disputes (BR3, BR8, BR9, BR10, OP20–OP22, S11)
  noAuditEvents: "No activity recorded yet.",
  noDisputes: "No disputes raised yet.",
  disputeRaised: "Dispute raised.",
  disputeResolved: "Dispute resolved.",

  // Profile & account (OP5, OP6, S13, M4)
  profileSaved: "Saved.",
  accountDeleted: "Account deleted.",
  confirmDeleteAccount: "Delete your account? This cannot be undone.",

  // Notifications (OP24, PRD §4.5)
  noNotifications: "No notifications yet.",
  // Relative timestamps rendered by the notifications panel; no hardcoded copy.
  timeAgoMinutes: (n: number) => `${n}m ago`,
  timeAgoHours: (n: number) => `${n}h ago`,
  timeAgoDays: (n: number) => `${n}d ago`,

  // Export (OP23, US14)
  couldNotExport: "Couldn't export. Try again.",
  exportCsv: "Export CSV",
  exportPdf: "Export PDF",

  // S13 Profile & Settings screen copy
  profileTitle: "Profile & Settings",
  profileSubtitle: "Manage personal account credentials and account settings.",
  backToStokvels: "Back to My Stokvels",
  accountCredentials: "Account Credentials",
  emailLabel: "Email",
  fullNameLabel: "Full Legal Name",
  phoneLabel: "Mobile Phone Number",
  activeSession: "Active Session",
  logOut: "Log out",
  dangerZoneTitle: "Danger Zone — Account Termination",
  deleteButton: "Delete account",
  saveButton: "Save",

  // M4 Delete Account modal copy
  deleteAccountModalLabel: "Destructive Action • Account Termination",
  // M4 Delete Account modal copy. The title deliberately avoids the phrase
  // "Delete account" so the test's getByText(/Delete account/i) matches only
  // the footer button.
  deleteAccountTitle: "Account Deletion",
  deleteAccountBody:
    "Are you sure you want to permanently delete your StokvelOS account? Your profile credentials, login access, and mobile associations will be permanently removed. This action cannot be undone.",
  ledgerNoticeTitle: "StokvelOS Tamper-Evident Ledger Notice",
  ledgerNoticeBody:
    'In compliance with South African Stokvel Association (NASASA) regulations and communal ledger immutability, previous rotational contributions, multisig signatures, and payout records will be retained anonymised indefinitely as "Member #03-ANON" to ensure rotational pool solvency and quorum integrity.',
  consequencesTitle: "Consequences for this account",
  consequenceRotation: "Active rotational rights transferred to group quorum",
  consequencePayouts: "Pending payout allocations re-allocated to queue",
  consequenceKeys: "Multi-factor authentication & cryptographic keys revoked",
  close: "Close",

  // Notifications (OP24)
  notificationsTitle: "Notifications",

  // Unified header search & loading (TopBarActions / screen shells)
  search: "Search",
  searchPlaceholder: "Search…",
  closeSearch: "Close search",
  loading: "Loading…",
} as const;

export type MessageKey = keyof typeof MESSAGES;
