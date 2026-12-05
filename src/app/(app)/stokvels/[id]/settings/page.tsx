import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { deriveUserDisplay } from "@/lib/user-display";
import { SettingsClient } from "./SettingsClient";

export default async function SettingsPage({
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

  return (
    <SettingsClient
      stokvelId={id}
      userName={userName}
      userInitials={userInitials}
    />
  );
}
