import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getStokvel, listMembers } from "@/lib/api/stokvels";
import { getAuditLog } from "@/lib/api/audit";
import { getDisputes } from "@/lib/api/disputes";
import { AuditLog } from "@/components/screens/AuditLog";
import { MESSAGES } from "@/lib/messages";
import { deriveUserDisplay } from "@/lib/user-display";

export default async function AuditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/log-in");
  const { userName, userInitials } = deriveUserDisplay(user);

  const [stokvelResult, membersResult, auditResult, disputesResult] =
    await Promise.all([
      getStokvel(supabase, id),
      listMembers(supabase, id),
      getAuditLog(supabase, id),
      getDisputes(supabase, id),
    ]);

  if (!stokvelResult.ok) redirect("/stokvels");

  const isOrganizer = membersResult.ok
    ? membersResult.data.some((m) => m.userId === user.id && m.role === "organizer")
    : false;

  const isMember = membersResult.ok
    ? membersResult.data.some((m) => m.userId === user.id)
    : false;

  // Build a UUID → display name map so disputes show names, not raw UUIDs.
  const memberNameById: Record<string, string> = membersResult.ok
    ? Object.fromEntries(membersResult.data.map((m) => [m.userId, m.fullName]))
    : {};

  const resolvedDisputes = (disputesResult.ok ? disputesResult.data : []).map(
    (d) => ({
      ...d,
      raisedBy: memberNameById[d.raisedBy] ?? d.raisedBy,
      resolvedBy:
        d.resolvedBy != null
          ? (memberNameById[d.resolvedBy] ?? d.resolvedBy)
          : null,
    }),
  );

  return (
    <AuditLog
      stokvelId={id}
      stokvelName={stokvelResult.data.name}
      entries={auditResult.ok ? auditResult.data : []}
      disputes={resolvedDisputes}
      isOrganizer={isOrganizer}
      isMember={isMember}
      userInitials={userInitials}
      userName={userName}
      error={
        !auditResult.ok || !disputesResult.ok
          ? MESSAGES.couldNotLoad
          : undefined
      }
    />
  );
}
