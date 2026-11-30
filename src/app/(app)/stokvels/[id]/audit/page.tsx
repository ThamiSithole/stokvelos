import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getStokvel, listMembers } from "@/lib/api/stokvels";
import { getAuditLog } from "@/lib/api/audit";
import { getDisputes } from "@/lib/api/disputes";
import { AuditLog } from "@/components/screens/AuditLog";
import { MESSAGES } from "@/lib/messages";

export default async function AuditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/log-in");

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

  return (
    <AuditLog
      stokvelId={id}
      stokvelName={stokvelResult.data.name}
      entries={auditResult.ok ? auditResult.data : []}
      disputes={disputesResult.ok ? disputesResult.data : []}
      isOrganizer={isOrganizer}
      isMember={isMember}
      error={auditResult.ok ? undefined : MESSAGES.couldNotLoad}
    />
  );
}
