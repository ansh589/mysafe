import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { normalizePhone } from "@/lib/phone";

/** POST: Save Web Push subscription for a volunteer (by phone). Enables in-app push with vibration. */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { phone, subscription } = body;
    if (!phone || !subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
      return NextResponse.json(
        { error: "phone and subscription (endpoint, keys.p256dh, keys.auth) required" },
        { status: 400 }
      );
    }
    const phoneNorm = normalizePhone(String(phone));
    const volunteer = await prisma.volunteer.findFirst({
      where: { OR: [{ phone: phoneNorm }, { phone: String(phone).trim() }] },
    });
    if (!volunteer) {
      return NextResponse.json({ error: "Volunteer not found. Register first." }, { status: 404 });
    }
    await prisma.volunteerPushSubscription.upsert({
      where: { endpoint: subscription.endpoint },
      create: {
        volunteerId: volunteer.id,
        endpoint: subscription.endpoint,
        p256dh: subscription.keys.p256dh,
        auth: subscription.keys.auth,
      },
      update: {
        p256dh: subscription.keys.p256dh,
        auth: subscription.keys.auth,
      },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to save subscription" }, { status: 500 });
  }
}
