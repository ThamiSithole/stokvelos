"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StokvelSettings } from "@/components/screens/StokvelSettings";
import { TopBarActions } from "@/components/TopBarActions";
import { Banner } from "@/components/Banner";
import { Spinner } from "@/components/Spinner";
import { createClient } from "@/lib/supabase/client";
import { deleteStokvel, getStokvel, listMembers, setRotationOrder, updateStokvel } from "@/lib/api/stokvels";
import type { Member, Stokvel } from "@/lib/api/types";
import { MESSAGES } from "@/lib/messages";

export function SettingsClient({
  stokvelId,
  userName,
  userInitials,
}: {
  stokvelId: string;
  userName: string;
  userInitials: string;
}) {
  const router = useRouter();
  const [stokvel, setStokvel] = useState<Stokvel>();
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<string>();
  const offline = typeof navigator !== "undefined" && !navigator.onLine;

  useEffect(() => {
    let active = true;
    (async () => {
      const client = createClient();
      const [stokvelResult, memberResult] = await Promise.all([
        getStokvel(client, stokvelId),
        listMembers(client, stokvelId),
      ]);
      if (!active) return;
      if (stokvelResult.ok) setStokvel(stokvelResult.data);
      else setError(stokvelResult.message);
      if (memberResult.ok) setMembers(memberResult.data);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [stokvelId]);

  if (loading || !stokvel) {
    return (
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border bg-surface px-6 py-4">
          <Link href={`/stokvels/${stokvelId}`} className="flex items-center gap-1 text-sm text-text-secondary hover:text-text">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Stokvel
          </Link>
          <TopBarActions userInitials={userInitials} userName={userName} />
        </header>
        <div className="flex flex-1 flex-col p-6">
          {loading ? (
            <div className="flex justify-center py-16"><Spinner size="lg" /></div>
          ) : (
            <Banner variant="error">{error ?? MESSAGES.couldNotLoad}</Banner>
          )}
        </div>
      </div>
    );
  }

  return (
    <StokvelSettings
      stokvel={stokvel}
      members={members}
      loading={saving}
      error={error}
      offline={offline}
      successBanner={success}
      userName={userName}
      userInitials={userInitials}
      onBack={() => router.push(`/stokvels/${stokvelId}`)}
      onSave={async (values) => {
        setError(undefined);
        setSuccess(undefined);
        setSaving(true);
        const client = createClient();
        const updated = await updateStokvel(client, stokvelId, values);
        if (!updated.ok) {
          setSaving(false);
          setError(updated.message);
          return;
        }
        const order = await setRotationOrder(client, stokvelId, values.rotationOrder);
        setSaving(false);
        if (!order.ok) {
          setError(order.message);
          return;
        }
        setStokvel({ ...updated.data, rotationOrder: values.rotationOrder });
        setSuccess(MESSAGES.saved);
      }}
      onDelete={async () => {
        setError(undefined);
        setSaving(true);
        const result = await deleteStokvel(createClient(), stokvelId);
        setSaving(false);
        if (!result.ok) {
          setError(result.message);
          return;
        }
        router.push("/stokvels");
      }}
    />
  );
}
