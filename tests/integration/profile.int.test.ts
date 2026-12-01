import type { SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { updateProfile } from "@/lib/api/auth";
import { MESSAGES } from "@/lib/messages";
import { adminClient, anonClient, cleanupUser, seedPassword, signInAs } from "./helpers";

type TestUser = {
  email: string;
  id: string;
  fullName: string;
  client: SupabaseClient;
};

async function ownProfileRow(user: TestUser) {
  const { data, error } = await user.client
    .from("profiles")
    .select("full_name, phone")
    .eq("id", user.id)
    .single();
  expect(error).toBeNull();
  return data as { full_name: string | null; phone: string | null };
}

describe("Phase 6 profile integration (OP6 / S13)", () => {
  const createdEmails: string[] = [];
  let users: { first: TestUser; second: TestUser } | null = null;

  /** Disposable auth users only — seeded identities are never mutated. */
  async function freshUser(label: string): Promise<TestUser> {
    const email = `profile-${label}-${crypto.randomUUID()}@stokvelos.app`;
    const fullName = `Profile ${label}`;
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
    users = { first: await freshUser("First"), second: await freshUser("Second") };
  }, 60_000);

  afterAll(async () => {
    for (const email of createdEmails) await cleanupUser(email);
  }, 60_000);

  it("persists full name and phone for the signed-in user", async () => {
    if (!users) throw new Error("users not initialized");
    const { first } = users;

    const result = await updateProfile(first.client, {
      fullName: "Nomsa Dlamini",
      phone: "+27 82 555 0100",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const row = await ownProfileRow(first);
    expect(row.full_name).toBe("Nomsa Dlamini");
    expect(row.phone).toBe("+27 82 555 0100");
  });

  it("trims the full name and clears the phone when it is null", async () => {
    if (!users) throw new Error("users not initialized");
    const { first } = users;

    const result = await updateProfile(first.client, {
      fullName: "  Thandi Mokoena  ",
      phone: null,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const row = await ownProfileRow(first);
    expect(row.full_name).toBe("Thandi Mokoena");
    expect(row.phone).toBeNull();
  });

  it("scopes the update to the caller: another user's profile is untouched", async () => {
    if (!users) throw new Error("users not initialized");
    const { first, second } = users;

    const before = await ownProfileRow(second);

    const result = await updateProfile(first.client, {
      fullName: "First User Renamed",
      phone: "+27 83 555 0200",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const after = await ownProfileRow(second);
    expect(after.full_name).toBe(before.full_name);
    expect(after.phone).toBe(before.phone);

    const firstRow = await ownProfileRow(first);
    expect(firstRow.full_name).toBe("First User Renamed");
  });

  it("requires a signed-in session", async () => {
    expect(
      await updateProfile(anonClient(), {
        fullName: "Anonymous",
        phone: null,
      }),
    ).toEqual({ ok: false, message: MESSAGES.pleaseLoginAgain });
  });

  it("returns the generic save message on failure without leaking DB detail", async () => {
    // A client whose update fails must surface only MESSAGES.couldNotSave.
    const failingClient = {
      auth: {
        getUser: async () => ({ data: { user: { id: "update-failure-user" } } }),
      },
      from: () => ({
        update: () => ({
          eq: async () => ({ error: { message: "secret RLS detail" } }),
        }),
      }),
    } as unknown as SupabaseClient;

    expect(
      await updateProfile(failingClient, { fullName: "X", phone: null }),
    ).toEqual({ ok: false, message: MESSAGES.couldNotSave });
  });

  it("round-trips the +27 phone format the S13 screen uses", async () => {
    if (!users) throw new Error("users not initialized");
    const { second } = users;

    const phones = ["+27 82 555 0100", "+27825550100", "+27 11 555 0300"];
    for (const phone of phones) {
      const result = await updateProfile(second.client, {
        fullName: second.fullName,
        phone,
      });
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      const row = await ownProfileRow(second);
      expect(row.phone).toBe(phone);
    }
  });
});
