import { describe, expect, it } from "vitest";
import { IDS, signInAs } from "./helpers";
import { listMembers } from "@/lib/api/stokvels";
import { MESSAGES } from "@/lib/messages";

describe("Stokvel member names", () => {
  const expectedNames = ["Nomsa Dlamini", "Sipho Nkosi", "Thandi Molefe", "Kabelo Dube"];

  it("returns co-member full names to organizer + plain member without placeholders", async () => {
    const organizer = await signInAs("nomsa@stokvelos.app");
    const member = await signInAs("sipho@stokvelos.app");

    for (const client of [organizer, member]) {
      const result = await listMembers(client, IDS.sowetoSavers);
      expect(result.ok).toBe(true);
      if (!result.ok) continue;

      const names = result.data.map((m) => m.fullName);
      expect(names).toEqual(expect.arrayContaining(expectedNames));
      expect(names).not.toContain("Member");
      expect(names).toHaveLength(expectedNames.length);
    }
  });

  it("denies member-name reads to outsiders", async () => {
    const outsider = await signInAs("admin@stokvelos.app");
    const result = await listMembers(outsider, IDS.sowetoSavers);

    expect(result).toEqual({ ok: false, message: MESSAGES.couldNotLoad });
  });
});
