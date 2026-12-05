import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppNav } from "@/components/AppNav";
import { deriveUserDisplay } from "@/lib/user-display";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/log-in");

  const { userName, userInitials } = deriveUserDisplay(user);

  return (
    <div className="flex min-h-dvh bg-background">
      <AppNav
        userName={userName}
        userInitials={userInitials}
        userRole="Pool Treasurer"
      />
      {/* pb-14 md:pb-0 reserves space for the fixed bottom nav on mobile.
          No standalone top bar: each screen renders the unified header row
          (its own title/back/breadcrumb on the left, TopBarActions on the
          right) so there is exactly one top bar per screen. */}
      <div className="flex flex-1 flex-col min-w-0 pb-14 md:pb-0">
        {children}
      </div>
    </div>
  );
}
