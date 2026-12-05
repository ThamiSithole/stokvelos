import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { deriveUserDisplay } from "@/lib/user-display";
import { JoinClient } from "./JoinClient";

export default async function JoinPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/log-in");

  const { userName, userInitials } = deriveUserDisplay(user);

  return (
    <JoinClient token={token} userName={userName} userInitials={userInitials} />
  );
}
