import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getStokvel, listMembers } from "@/lib/api/stokvels";
import { getPayouts } from "@/lib/api/payouts";
import { PayoutsScreen } from "@/components/screens/PayoutsScreen";
import { MESSAGES } from "@/lib/messages";
import { deriveUserDisplay } from "@/lib/user-display";

export default async function PayoutsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/log-in");
  const { userName, userInitials } = deriveUserDisplay(user);

  const [stokvelResult, membersResult, payoutsResult] = await Promise.all([
    getStokvel(supabase, id),
    listMembers(supabase, id),
    getPayouts(supabase, id),
  ]);

  if (!stokvelResult.ok) redirect("/stokvels");

  const isOrganizer = membersResult.ok
    ? membersResult.data.some(
        (m) => m.userId === user.id && m.role === "organizer",
      )
    : false;

  const emptyPayoutData = { rows: [], rotationOrder: [], nextMemberId: null };

  const screenMembers = membersResult.ok
    ? membersResult.data.map((m) => ({
        id: m.id,
        name: m.fullName,
        userId: m.userId,
        role: m.role,
        status: m.status,
        joinedAt: m.joinedAt,
      }))
    : [];

  return (
    <PayoutsScreen
      stokvelId={id}
      stokvelName={stokvelResult.data.name}
      payoutData={payoutsResult.ok ? payoutsResult.data : emptyPayoutData}
      members={screenMembers}
      isOrganizer={isOrganizer}
      userInitials={userInitials}
      userName={userName}
      error={payoutsResult.ok ? undefined : MESSAGES.couldNotLoad}
    />
  );
}
