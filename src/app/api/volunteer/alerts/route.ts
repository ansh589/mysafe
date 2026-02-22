import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { normalizePhone } from "@/lib/phone";

/** GET: List pending alerts for a volunteer. Query: ?phone= (volunteer phone) */
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const phone = url.searchParams.get("phone")?.trim();
    if (!phone) {
      return NextResponse.json(
        { error: "phone query is required" },
        { status: 400 }
      );
    }
    const phoneNorm = normalizePhone(phone);
    const volunteer = await prisma.volunteer.findFirst({
      where: { OR: [{ phone: phoneNorm }, { phone }] },
    });
    if (!volunteer) {
      return NextResponse.json(
        { error: "Volunteer not found. Register first." },
        { status: 404 }
      );
    }
    const alerts = await prisma.volunteerAlert.findMany({
      where: { volunteerId: volunteer.id },
      orderBy: { createdAt: "desc" },
    });
    const alertIds = Array.from(new Set(alerts.map((a) => a.alertId)));
    const alertRows =
      alertIds.length === 0
        ? []
        : await prisma.alert.findMany({
            where: { id: { in: alertIds } },
          });
    const alertMap = Object.fromEntries(alertRows.map((a) => [a.id, a]));
    const list = alerts.map((a) => ({
      id: a.id,
      alertId: a.alertId,
      status: a.status,
      respondedAt: a.respondedAt,
      createdAt: a.createdAt,
      alert: alertMap[a.alertId]
        ? {
            lat: alertMap[a.alertId].lat,
            lng: alertMap[a.alertId].lng,
            address: alertMap[a.alertId].address,
            triggeredAt: alertMap[a.alertId].triggeredAt,
          }
        : null,
    }));
    return NextResponse.json(list);
  } catch {
    return NextResponse.json({ error: "Failed to list volunteer alerts" }, { status: 500 });
  }
}
