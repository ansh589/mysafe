/**
 * Community Volunteer Emergency Response
 * Find nearby volunteers and notify them when SOS is triggered.
 */
import { prisma } from "@/lib/db";
import { sendTelegramToChat } from "@/lib/telegram";
import { sendVolunteerPush, isWebPushConfigured } from "@/lib/webpush";

// Haversine distance in km (approximate)
function distanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export type NearbyVolunteer = {
  id: string;
  name: string;
  phone: string;
  lastLat: number | null;
  lastLng: number | null;
  distanceKm: number;
};

/** Get available verified volunteers within radius (km), sorted by distance, limit maxCount. */
export async function getNearbyVolunteers(
  lat: number,
  lng: number,
  radiusKm: number,
  maxCount: number
): Promise<NearbyVolunteer[]> {
  const volunteers = await prisma.volunteer.findMany({
    where: {
      isAvailable: true,
      isVerified: true,
      lastLat: { not: null },
      lastLng: { not: null },
    },
  });
  const withDistance = volunteers
    .map((v) => ({
      ...v,
      distanceKm: distanceKm(lat, lng, v.lastLat!, v.lastLng!),
    }))
    .filter((v) => v.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, maxCount);
  return withDistance.map((v) => ({
    id: v.id,
    name: v.name,
    phone: v.phone,
    lastLat: v.lastLat,
    lastLng: v.lastLng,
    distanceKm: Math.round(v.distanceKm * 100) / 100,
  }));
}

/** Create VolunteerAlert records for an alert and notify volunteers (Telegram if they have chat ID). */
export async function notifyVolunteersForAlert(
  alertId: string,
  lat: number | null,
  lng: number | null,
  address: string | null,
  options: { radiusKm: number; maxVolunteers: number }
): Promise<{ notified: number }> {
  if (lat == null || lng == null) return { notified: 0 };
  const nearby = await getNearbyVolunteers(
    lat,
    lng,
    options.radiusKm,
    options.maxVolunteers
  );
  const mapUrl =
    lat != null && lng != null
      ? `https://www.google.com/maps?q=${lat},${lng}`
      : "Location not available";
  const message = `🆘 SafeCircle SOS – volunteer needed nearby.\nApprox location: ${address || mapUrl}\nMap: ${mapUrl}\nOpen the app to Accept or Reject.`;
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const appUrl = `${baseUrl}/volunteer`;
  let notified = 0;
  for (const v of nearby) {
    try {
      await prisma.volunteerAlert.upsert({
        where: {
          alertId_volunteerId: { alertId, volunteerId: v.id },
        },
        create: {
          alertId,
          volunteerId: v.id,
          status: "pending",
        },
        update: {},
      });
      notified++;
      // 1) In-app push (high priority + vibration) – preferred
      if (isWebPushConfigured()) {
        const sent = await sendVolunteerPush(v.id, {
          title: "Someone needs help nearby",
          body: address || `${lat?.toFixed(4)}, ${lng?.toFixed(4)} – Open app to respond`,
          url: appUrl,
          alertId,
        });
        if (sent) continue; // delivered via app; skip Telegram
      }
      // 2) Fallback: Telegram if no push subscription
      const volunteer = await prisma.volunteer.findUnique({
        where: { id: v.id },
        select: { telegramChatId: true },
      });
      if (volunteer?.telegramChatId) {
        void sendTelegramToChat(volunteer.telegramChatId, message);
      }
    } catch {
      // skip duplicate or DB error
    }
  }
  return { notified };
}
