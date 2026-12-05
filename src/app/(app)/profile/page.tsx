import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProfileSettings } from "@/components/screens/ProfileSettings";
import { deriveUserDisplay } from "@/lib/user-display";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/log-in");
  const { userName, userInitials } = deriveUserDisplay(user);

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, phone")
    .eq("id", user.id)
    .maybeSingle();

  // No handlers are injected: the screen performs the real OP5/OP6 calls
  // through the browser Supabase client itself.
  return (
    <ProfileSettings
      userId={user.id}
      fullName={profile?.full_name ?? ""}
      phone={profile?.phone ?? ""}
      email={user.email ?? ""}
      userName={userName}
      userInitials={userInitials}
    />
  );
}
