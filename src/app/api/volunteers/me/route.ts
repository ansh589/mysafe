import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { normalizePhone } from "@/lib/phone";

/** GET: Get current volunteer by phone. Query: ?phone= */
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const phone = url.searchParams.get("phone")?.trim();
    if (!phone) {
      return NextResponse.json({ error: "phone query required" }, { status: 400 });
    }
    const phoneNorm = normalizePhone(phone);
    const volunteer = await prisma.volunteer.findFirst({
      where: { OR: [{ phone: phoneNorm }, { phone }] },
      select: {
        id: true,
        name: true,
        phone: true,
        isAvailable: true,
        lastLat: true,
        lastLng: true,
        lastSeenAt: true,
      },
    });
    if (!volunteer) {
      return NextResponse.json({ error: "Volunteer not found" }, { status: 404 });
    }
    return NextResponse.json(volunteer);
  } catch {
    return NextResponse.json({ error: "Failed to fetch volunteer" }, { status: 500 });
  }
}
