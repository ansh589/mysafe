import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendTelegramSos } from "@/lib/telegram";
import { normalizePhone } from "@/lib/phone";

/** POST: Volunteer accepts or rejects an alert. Body: { volunteerAlertId, status: "accepted" | "rejected" } or { phone, alertId, status } */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { volunteerAlertId, status, phone, alertId } = body;
    const s = String(status).toLowerCase();
    if (s !== "accepted" && s !== "rejected") {
      return NextResponse.json(
        { error: "status must be accepted or rejected" },
        { status: 400 }
      );
    }
    let va;
    if (volunteerAlertId) {
      va = await prisma.volunteerAlert.findUnique({
        where: { id: volunteerAlertId },
        include: { volunteer: true },
      });
    } else if (phone && alertId) {
      const phoneNorm = normalizePhone(String(phone));
      const volunteer = await prisma.volunteer.findFirst({
        where: { OR: [{ phone: phoneNorm }, { phone: String(phone).trim() }] },
      });
      if (!volunteer) {
        return NextResponse.json({ error: "Volunteer not found" }, { status: 404 });
      }
      va = await prisma.volunteerAlert.findFirst({
        where: { alertId: String(alertId), volunteerId: volunteer.id },
        include: { volunteer: true },
      });
    }
    if (!va) {
      return NextResponse.json(
        { error: "Volunteer alert not found" },
        { status: 404 }
      );
    }
    if (va.status !== "pending") {
      return NextResponse.json(
        { error: "Already responded" },
        { status: 400 }
      );
    }
    const updated = await prisma.volunteerAlert.update({
      where: { id: va.id },
      data: { status: s, respondedAt: new Date() },
    });
    if (s === "accepted") {
      const alertRow = await prisma.alert.findUnique({
        where: { id: va.alertId },
      });
      const mapUrl =
        alertRow?.lat != null && alertRow?.lng != null
          ? `https://www.google.com/maps?q=${alertRow.lat},${alertRow.lng}`
          : "";
      const msg = `SafeCircle: A volunteer (${va.volunteer.name}) accepted the request and is on the way. ${mapUrl}`;
      void sendTelegramSos(msg);
      // TODO: email contacts that help is on the way
    }
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Failed to submit response" }, { status: 500 });
  }
}
