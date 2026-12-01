import type { SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { raiseDispute } from "@/lib/api/disputes";
import { getNotifications } from "@/lib/api/notifications";
import { schedulePayout } from "@/lib/api/payouts";
import { createStokvel, listMembers } from "@/lib/api/stokvels";
import { MESSAGES } from "@/lib/messages";
import { adminClient, anonClient, cleanupUser, seedPassword, signInAs } from "./helpers";

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;

function futureDate(daysFromToday: number): string {
  return new Date(Date.now() + daysFromToday * DAY_MS).toISOString().slice(0, 10);
}

type TestUser = {
  email: string;
  id: string;
  fullName: string;
  client: SupabaseClient;
};

describe("Phase 6 notifications integration (OP24 / PRD §4.5)", () => {
  const createdStokvelIds: string[] = [];
  const createdEmails: string[] = [];
  let sharedUsers: {
    organizer: TestUser;
    member: TestUser;
    outsider: TestUser;
  } | null = null;

  /** Disposable auth users only — seeded identities are never mutated. */
  async function freshUser(label: string): Promise<TestUser> {
    const email = `notify-${label}-${crypto.randomUUID()}@stokvelos.app`;
    const fullName = `Notify ${label}`;
    createdEmails.push(email);

    const created = await adminClient().auth.admin.createUser({
      email,
      password: seedPassword,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });
    if (created.error || !created.data?.user) {
      throw new Error(
        `createUser failed: ${created.error?.message ?? "no user returned"}`,
      );
    }
    return {
      email,
      id: created.data.user.id,
      fullName,
      client: await signInAs(email),
    };
  }

  beforeAll(async () => {
    sharedUsers = {
      organizer: await freshUser("Organizer"),
      member: await freshUser("Member"),
      outsider: await freshUser("Outsider"),
    };
  }, 60_000);

  async function freshGroup() {
    if (!sharedUsers) throw new Error("shared users not initialized");
    const { organizer, member } = sharedUsers;
    const stokvelName = `Notify Group ${crypto.randomUUID().slice(0, 8)}`;

    const created = await createStokvel(organizer.client, {
      name: stokvelName,
      contributionAmount: 250,
      contributionFrequency: "weekly",
    });
    if (!created.ok) throw new Error(`createStokvel failed: ${created.message}`);
    createdStokvelIds.push(created.data.id);

    const added = await adminClient().from("stokvel_members").insert({
      stokvel_id: created.data.id,
      user_id: member.id,
      role: "member",
    });
    expect(added.error).toBeNull();

    const roster = await listMembers(organizer.client, created.data.id);
    if (!roster.ok) throw new Error(`listMembers failed: ${roster.message}`);
    const memberRow = roster.data.find((row) => row.userId === member.id);
    if (!memberRow) throw new Error("roster missing the member row");

    return {
      stokvelId: created.data.id,
      stokvelName,
      organizer,
      member,
      memberRowId: memberRow.id,
    };
  }

  afterAll(async () => {
    const admin = adminClient();
    for (const id of createdStokvelIds) {
      await admin.from("stokvels").delete().eq("id", id);
    }
    for (const email of createdEmails) await cleanupUser(email);
  }, 60_000);

  it("returns the caller's own rows newest-first with the exact field mapping", async () => {
    if (!sharedUsers) throw new Error("shared users not initialized");
    const { organizer, member } = sharedUsers;
    const group = await freshGroup();
    const admin = adminClient();

    const older = {
      user_id: organizer.id,
      stokvel_id: group.stokvelId,
      message: "Older row for the organizer.",
      screen: "S13",
      created_at: new Date(Date.now() - 5 * HOUR_MS).toISOString(),
      read_at: new Date(Date.now() - 1 * HOUR_MS).toISOString(),
    };
    const newer = {
      user_id: organizer.id,
      stokvel_id: group.stokvelId,
      message: "Newer row for the organizer.",
      screen: "S9",
      created_at: new Date(Date.now() - 1 * HOUR_MS).toISOString(),
      read_at: null,
    };
    const inserted = await admin
      .from("notifications")
      .insert([older, newer])
      .select("id, created_at");
    expect(inserted.error).toBeNull();
    expect((inserted.data ?? []).length).toBe(2);

    const result = await getNotifications(organizer.client);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const own = result.data.filter(
      (row) =>
        row.message === "Newer row for the organizer." ||
        row.message === "Older row for the organizer.",
    );
    expect(own).toHaveLength(2);
    // Newest first, mapped to camelCase with readAt preserved as-is.
    expect(own[0].message).toBe("Newer row for the organizer.");
    expect(own[0].readAt).toBeNull();
    expect(own[0].userId).toBe(organizer.id);
    expect(own[0].screen).toBe("S9");
    expect(own[1].message).toBe("Older row for the organizer.");
    expect(own[1].readAt).not.toBeNull();
    expect(new Date(own[0].createdAt).getTime()).toBeGreaterThan(
      new Date(own[1].createdAt).getTime(),
    );

    // The unread count the panel badge derives stays computable.
    expect(own.filter((row) => row.readAt === null)).toHaveLength(1);

    // The member sees none of the organizer's rows.
    const memberList = await getNotifications(member.client);
    expect(memberList.ok).toBe(true);
    if (memberList.ok) {
      expect(
        memberList.data.filter((row) => row.stokvelId === group.stokvelId),
      ).toEqual([]);
    }
  });

  it("never returns another user's notifications (RLS user_id = auth.uid())", async () => {
    if (!sharedUsers) throw new Error("shared users not initialized");
    const { organizer, outsider } = sharedUsers;
    const group = await freshGroup();

    const inserted = await adminClient().from("notifications").insert({
      user_id: organizer.id,
      stokvel_id: group.stokvelId,
      message: "Organizer-only row.",
      screen: "S4",
      read_at: null,
    });
    expect(inserted.error).toBeNull();

    const result = await getNotifications(outsider.client);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(
      result.data.some((row) => row.message === "Organizer-only row."),
    ).toBe(false);
  });

  it("requires a signed-in session", async () => {
    expect(await getNotifications(anonClient())).toEqual({
      ok: false,
      message: MESSAGES.pleaseLoginAgain,
    });
  });

  it("returns an empty list for a user with no notifications", async () => {
    if (!sharedUsers) throw new Error("shared users not initialized");
    const email = `notify-empty-${crypto.randomUUID()}@stokvelos.app`;
    createdEmails.push(email);
    const created = await adminClient().auth.admin.createUser({
      email,
      password: seedPassword,
      email_confirm: true,
      user_metadata: { full_name: "Notify Empty" },
    });
    expect(created.error).toBeNull();

    const client = await signInAs(email);
    const result = await getNotifications(client);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data).toEqual([]);
  });

  it("the member-join trigger notifies the organizer (S4)", async () => {
    if (!sharedUsers) throw new Error("shared users not initialized");
    const { organizer, member } = sharedUsers;
    const group = await freshGroup();

    const result = await getNotifications(organizer.client);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const joinNotice = result.data.find(
      (row) =>
        row.stokvelId === group.stokvelId &&
        row.screen === "S4" &&
        row.message === `${member.fullName} joined ${group.stokvelName}.`,
    );
    expect(joinNotice).toBeDefined();
    expect(joinNotice?.readAt).toBeNull();
  });

  it("the payout-due trigger notifies the organizer and the recipient (S9)", async () => {
    if (!sharedUsers) throw new Error("shared users not initialized");
    const { organizer, member } = sharedUsers;
    const group = await freshGroup();
    const scheduledDate = futureDate(2);

    const payout = await schedulePayout(organizer.client, {
      stokvelId: group.stokvelId,
      memberId: group.memberRowId,
      amount: 3750,
      scheduledDate,
    });
    expect(payout.ok).toBe(true);

    const expectedMessage = `Payout due for ${member.fullName} on ${scheduledDate}.`;

    const organizerList = await getNotifications(organizer.client);
    expect(organizerList.ok).toBe(true);
    if (organizerList.ok) {
      expect(
        organizerList.data.some(
          (row) =>
            row.stokvelId === group.stokvelId &&
            row.screen === "S9" &&
            row.message === expectedMessage,
        ),
      ).toBe(true);
    }

    const memberList = await getNotifications(member.client);
    expect(memberList.ok).toBe(true);
    if (memberList.ok) {
      expect(
        memberList.data.some(
          (row) =>
            row.stokvelId === group.stokvelId &&
            row.screen === "S9" &&
            row.message === expectedMessage,
        ),
      ).toBe(true);
    }
  });

  it("the dispute-raised trigger notifies the organizer (S13)", async () => {
    if (!sharedUsers) throw new Error("shared users not initialized");
    const { organizer, member } = sharedUsers;
    const group = await freshGroup();

    const dispute = await raiseDispute(member.client, {
      stokvelId: group.stokvelId,
      subjectType: "stokvel",
      description: "Rotation order looks wrong for this group.",
    });
    expect(dispute.ok).toBe(true);

    const result = await getNotifications(organizer.client);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(
      result.data.some(
        (row) =>
          row.stokvelId === group.stokvelId &&
          row.screen === "S13" &&
          row.message === `New dispute raised in ${group.stokvelName}.`,
      ),
    ).toBe(true);
  });
});
