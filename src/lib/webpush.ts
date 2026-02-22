/**
 * Web Push for volunteer in-app notifications (high priority, vibration).
 * Requires VAPID keys in env: WEB_PUSH_PUBLIC_KEY and WEB_PUSH_PRIVATE_KEY.
 */
import webpush from "web-push";
import { prisma } from "@/lib/db";

let vapidConfigured = false;

function getVapidKeys(): { publicKey: string; privateKey: string } | null {
  const publicKey = process.env.WEB_PUSH_PUBLIC_KEY?.trim();
  const privateKey = process.env.WEB_PUSH_PRIVATE_KEY?.trim();
  if (!publicKey || !privateKey) return null;
  return { publicKey, privateKey };
}

export function isWebPushConfigured(): boolean {
  if (vapidConfigured) return true;
  const keys = getVapidKeys();
  if (!keys) return false;
  try {
    webpush.setVapidDetails(
      "mailto:safecircle@localhost",
      keys.publicKey,
      keys.privateKey
    );
    vapidConfigured = true;
    return true;
  } catch {
    return false;
  }
}

export function getPublicVapidKey(): string | null {
  return process.env.NEXT_PUBLIC_WEB_PUSH_VAPID_KEY?.trim() ?? getVapidKeys()?.publicKey ?? null;
}

/** Send a high-priority push to a volunteer with "Someone needs help" + location. */
export async function sendVolunteerPush(
  volunteerId: string,
  payload: { title: string; body: string; url: string; alertId: string }
): Promise<boolean> {
  if (!isWebPushConfigured()) return false;
  const subs = await prisma.volunteerPushSubscription.findMany({
    where: { volunteerId },
  });
  if (subs.length === 0) return false;
  const pushPayload = JSON.stringify({
    title: payload.title,
    body: payload.body,
    url: payload.url,
    alertId: payload.alertId,
    tag: `sos-${payload.alertId}`,
    requireInteraction: true,
    vibrate: [200, 100, 200, 100, 200],
  });
  let sent = false;
  for (const sub of subs) {
    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth },
        },
        pushPayload,
        { urgency: "high", TTL: 60 }
      );
      sent = true;
    } catch (e: unknown) {
      const err = e as { statusCode?: number };
      if (err.statusCode === 410 || err.statusCode === 404) {
        await prisma.volunteerPushSubscription.delete({ where: { id: sub.id } }).catch(() => {});
      }
    }
  }
  return sent;
}
