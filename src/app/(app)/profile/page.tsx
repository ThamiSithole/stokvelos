import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProfileSettings } from "@/components/screens/ProfileSettings";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/log-in");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, phone")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <ProfileSettings
      userId={user.id}
      fullName={profile?.full_name ?? ""}
      phone={profile?.phone ?? ""}
      email={user.email ?? ""}
      onSave={async () => {}}
      onLogOut={() => {}}
      onDeleteAccount={() => {}}
    />
  );
}
