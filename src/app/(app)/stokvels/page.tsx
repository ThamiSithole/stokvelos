import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { deriveUserDisplay } from "@/lib/user-display";
import { MyStokvelsClient } from "./MyStokvelsClient";

export default async function MyStokvelsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/log-in");

  const { userName, userInitials } = deriveUserDisplay(user);

  return <MyStokvelsClient userName={userName} userInitials={userInitials} />;
}
