"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn } from "@/components/screens/LogIn";
import { createClient } from "@/lib/supabase/client";
import { requestPasswordReset, signIn, signInWithGoogle } from "@/lib/api/auth";
import { MESSAGES } from "@/lib/messages";

function LogInContent() {
  const router = useRouter();
  const params = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [offline, setOffline] = useState(false);
  const created = params.get("created") === "1";
  const authFailed = params.get("auth") === "failed";
  const next = params.get("next")?.startsWith("/") ? params.get("next")! : "/stokvels";

  useEffect(() => {
    const syncOffline = () => setOffline(!navigator.onLine);
    syncOffline();
    window.addEventListener("online", syncOffline);
    window.addEventListener("offline", syncOffline);
    return () => {
      window.removeEventListener("online", syncOffline);
      window.removeEventListener("offline", syncOffline);
    };
  }, []);

  // Clear the one-shot auth=failed param so a refresh doesn't re-show the banner.
  useEffect(() => {
    if (!authFailed) return;
    const kept = new URLSearchParams(window.location.search);
    kept.delete("auth");
    const query = kept.toString();
    router.replace(query ? `/log-in?${query}` : "/log-in");
  }, [authFailed, router]);

  return (
    <LogIn
      loading={loading}
      error={error}
      offline={offline}
      authFailed={authFailed}
      successBanner={created ? MESSAGES.accountCreated : undefined}
      onBack={() => router.push("/")}
      onGoogle={async () => {
        setError(undefined);
        setLoading(true);
        const result = await signInWithGoogle(createClient(), {
          acceptedAge: true,
          acceptedPrivacy: true,
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        });
        setLoading(false);
        if (!result.ok) setError(result.message);
      }}
      onReset={async (email) => {
        await requestPasswordReset(
          createClient(),
          email,
          `${window.location.origin}/auth/callback`,
        );
      }}
      onSubmit={async (values) => {
        setError(undefined);
        setLoading(true);
        const result = await signIn(createClient(), values);
        setLoading(false);
        if (!result.ok) {
          setError(result.message);
          return;
        }
        router.push(next);
      }}
    />
  );
}

export default function LogInPage() {
  return (
    <Suspense>
      <LogInContent />
    </Suspense>
  );
}
