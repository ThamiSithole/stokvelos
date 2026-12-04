"use client";
import { useEffect, useState } from "react";
import { NotificationsPanel } from "@/components/NotificationsPanel";
import { getNotifications, type Notification } from "@/lib/api/notifications";
import { createClient } from "@/lib/supabase/client";

/**
 * OP24 — the bell fetches the signed-in user's notifications client-side on
 * mount and feeds them to the panel. A failed fetch surfaces
 * MESSAGES.couldNotLoad inside the panel; the badge stays hidden.
 */
export function NotificationsBell() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const result = await getNotifications(createClient());
      if (cancelled) return;
      if (result.ok) {
        setNotifications(result.data);
        setLoadFailed(false);
      } else {
        setLoadFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return <NotificationsPanel notifications={notifications} loadFailed={loadFailed} />;
}
