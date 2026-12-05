import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { deriveUserDisplay } from "@/lib/user-display";
import { NewStokvelClient } from "./NewStokvelClient";

export default async function NewStokvelPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/log-in");

  const { userName, userInitials } = deriveUserDisplay(user);

  return <NewStokvelClient userName={userName} userInitials={userInitials} />;
}
