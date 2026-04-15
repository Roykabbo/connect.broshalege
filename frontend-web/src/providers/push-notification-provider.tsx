"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/stores/auth-store";
import apiClient from "@/lib/api-client";

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((c) => c.charCodeAt(0)));
}

export function PushNotificationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuthStore();

  useEffect(() => {
    if (!user) return;

    const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!vapidKey) return;

    if (!("serviceWorker" in navigator) || !("PushManager" in window)) return;

    async function register() {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
        });

        // Wait for SW to be ready
        await navigator.serviceWorker.ready;

        const permission = await Notification.requestPermission();
        if (permission !== "granted") return;

        const existing = await registration.pushManager.getSubscription();
        if (existing) {
          // Re-sync existing subscription with backend in case it wasn't saved
          const sub = existing.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } };
          await apiClient
            .post("/v1/notifications/push-subscription", {
              endpoint: sub.endpoint,
              p256dh: sub.keys.p256dh,
              auth: sub.keys.auth,
            })
            .catch(() => {});
          return;
        }

        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidKey!),
        });

        const sub = subscription.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } };
        await apiClient.post("/v1/notifications/push-subscription", {
          endpoint: sub.endpoint,
          p256dh: sub.keys.p256dh,
          auth: sub.keys.auth,
        });
      } catch (err) {
        console.warn("[Push] Registration failed:", err);
      }
    }

    register();
  }, [user]);

  return <>{children}</>;
}
