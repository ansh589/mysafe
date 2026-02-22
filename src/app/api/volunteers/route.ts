import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { normalizePhone, phoneDedupeKey } from "@/lib/phone";

/** POST: Register as volunteer. Saves to DB. One record per phone (digits); re-register updates same person. */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { name, phone, email, telegramChatId } = body;
    if (!name || !phone) {
      return NextResponse.json(
        { error: "name and phone are required" },
        { status: 400 }
      );
    }
    const phoneNorm = normalizePhone(phone);
    if (phoneNorm.length < 10) {
      return NextResponse.json(
        { error: "Enter a valid phone number (at least 10 digits)" },
        { status: 400 }
      );
    }
    const volunteer = await prisma.volunteer.upsert({
      where: { phone: phoneNorm },
      create: {
        name: String(name).trim(),
        phone: phoneNorm,
        email: email != null ? String(email).trim() || null : null,
        telegramChatId: telegramChatId != null ? String(telegramChatId).trim() || null : null,
        isVerified: true,
      },
      update: {
        name: String(name).trim(),
        email: email != null ? String(email).trim() || null : null,
        telegramChatId: telegramChatId != null ? String(telegramChatId).trim() || null : undefined,
      },
    });
    return NextResponse.json(volunteer);
  } catch {
    return NextResponse.json({ error: "Failed to register volunteer" }, { status: 500 });
  }
}

function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/** GET: List volunteers. Optional ?available=1. Optional ?lat=&lng= to sort by distance (nearest first). */
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const available = url.searchParams.get("available");
    const latParam = url.searchParams.get("lat");
    const lngParam = url.searchParams.get("lng");
    const hasLocation = latParam != null && lngParam != null && !Number.isNaN(Number(latParam)) && !Number.isNaN(Number(lngParam));
    const lat = hasLocation ? Number(latParam) : 0;
    const lng = hasLocation ? Number(lngParam) : 0;

    const list = await prisma.volunteer.findMany({
      where: available === "1" ? { isAvailable: true } : undefined,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        phone: true,
        isAvailable: true,
        isVerified: true,
        lastSeenAt: true,
        lastLat: true,
        lastLng: true,
        ratingCount: true,
        ratingSum: true,
      },
    });

    // One volunteer per person: dedupe by phone (same last-10 digits = same person, e.g. 91XXXXXXXXXX vs XXXXXXXXXX)
    const byKey = new Map<string, (typeof list)[number]>();
    list.forEach((v) => {
      const key = phoneDedupeKey(v.phone);
      // Prefer keeping the row that has location (so "X km away" shows when available)
      if (!byKey.has(key)) byKey.set(key, v);
      else {
        const existing = byKey.get(key)!;
        const hasLoc = (x: { lastLat: number | null; lastLng: number | null }) => x.lastLat != null && x.lastLng != null;
        if (hasLoc(v) && !hasLoc(existing)) byKey.set(key, v);
      }
    });
    const deduped = Array.from(byKey.values());

    if (hasLocation && deduped.length > 0) {
      type Row = (typeof list)[number] & { distanceKm: number | null };
      const withDistance = deduped
        .map((v: (typeof list)[number]): Row => {
          const distanceKm_ =
            v.lastLat != null && v.lastLng != null
              ? Math.round(distanceKm(lat, lng, v.lastLat, v.lastLng) * 100) / 100
              : null;
          return { ...v, distanceKm: distanceKm_ };
        })
        .sort((a: Row, b: Row) => {
          if (a.distanceKm == null && b.distanceKm == null) return 0;
          if (a.distanceKm == null) return 1;
          if (b.distanceKm == null) return -1;
          return a.distanceKm - b.distanceKm;
        });
      return NextResponse.json(withDistance);
    }

    return NextResponse.json(deduped);
  } catch {
    return NextResponse.json({ error: "Failed to list volunteers" }, { status: 500 });
  }
}
