import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendEmergencyEmail } from "@/lib/email";
import { sendWhatsAppToSelf } from "@/lib/callmebot";
import { sendTelegramSos } from "@/lib/telegram";

export async function GET() {
  try {
    const alerts = await prisma.alert.findMany({
      orderBy: { triggeredAt: "desc" },
      take: 50,
    });
    return NextResponse.json(alerts);
  } catch {
    return NextResponse.json({ error: "Failed to fetch alerts" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { lat, lng, address } = body;
    const alert = await prisma.alert.create({
      data: {
        lat: lat != null ? Number(lat) : null,
        lng: lng != null ? Number(lng) : null,
        address: address ?? null,
      },
    });

    // Auto-send: email to trusted contacts (Gmail) + WhatsApp to yourself (CallMeBot free API)
    const locationUrl =
      alert.lat != null && alert.lng != null
        ? `https://www.google.com/maps?q=${alert.lat},${alert.lng}`
        : "Location not available";
    const emergencyMessage = `Emergency! SafeCircle alert. Location: ${locationUrl}`;

    const contacts = await prisma.contact.findMany();
    const withEmail = contacts.filter(
      (c: { email: string | null }) => c.email != null && c.email.trim().length > 0
    );
    for (const c of withEmail) {
      if (c.email) void sendEmergencyEmail(c.email.trim(), locationUrl);
    }

    void sendWhatsAppToSelf(emergencyMessage);

    const telegramSent = await sendTelegramSos(emergencyMessage);
    if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
      console.log("[SafeCircle] Telegram:", telegramSent ? "sent" : "failed");
    } else {
      console.log("[SafeCircle] Telegram: skipped (TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not set)");
    }

    return NextResponse.json(alert);
  } catch {
    return NextResponse.json({ error: "Failed to create alert" }, { status: 500 });
  }
}
