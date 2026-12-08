import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requestPasswordReset, signUp } from "@/lib/api/auth";

const redirectTo = "https://stokvelos-mu.vercel.app/auth/callback";

describe("auth email redirect URLs (#39)", () => {
  it("passes emailRedirectTo for account confirmation links", async () => {
    const signUpMock = vi.fn(async () => ({
      data: { user: { id: "user-1", identities: [{ id: "identity-1" }] } },
      error: null,
    }));
    const client = { auth: { signUp: signUpMock } } as unknown as SupabaseClient;

    const result = await signUp(client, {
      email: "nomsa@example.com",
      password: "abcdefg1",
      acceptedAge: true,
      acceptedPrivacy: true,
      fullName: "Nomsa Test",
      redirectTo,
    });

    expect(result.ok).toBe(true);
    expect(signUpMock).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "nomsa@example.com",
        password: "abcdefg1",
        options: expect.objectContaining({
          data: { full_name: "Nomsa Test" },
          emailRedirectTo: redirectTo,
        }),
      }),
    );
  });

  it("passes redirectTo for password reset links", async () => {
    const resetPasswordForEmail = vi.fn(async () => ({ data: {}, error: null }));
    const client = { auth: { resetPasswordForEmail } } as unknown as SupabaseClient;

    const result = await requestPasswordReset(client, " nomsa@example.com ", redirectTo);

    expect(result.ok).toBe(true);
    expect(resetPasswordForEmail).toHaveBeenCalledWith("nomsa@example.com", { redirectTo });
  });
});
