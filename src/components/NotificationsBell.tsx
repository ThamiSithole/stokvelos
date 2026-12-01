"use client";
import { useEffect, useState } from "react";
import { NotificationsPanel } from "@/components/NotificationsPanel";
import { getNotifications, type Notification } from "@/lib/api/notifications";
import { createClient } from "@/lib/supabase/client";

/**
 * OP24 — the bell fetches the signed-in user's notifications client-side on
 * mount and feeds them to the panel. A failed fetch simply leaves the list
 * empty; the API module already maps every failure to a safe message.
 */
export function NotificationsBell() {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const result = await getNotifications(createClient());
      if (!cancelled && result.ok) setNotifications(result.data);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return <NotificationsPanel notifications={notifications} />;
}
