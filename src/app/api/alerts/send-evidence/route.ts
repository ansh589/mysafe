import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendEvidenceEmail } from "@/lib/email";
import { sendTelegramDocument } from "@/lib/telegram";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { evidenceUrl, type, message } = body as { evidenceUrl?: string; type?: string; message?: string };
    if (!evidenceUrl || typeof evidenceUrl !== "string") {
      return NextResponse.json({ error: "evidenceUrl required" }, { status: 400 });
    }
    const label = type === "video" ? "Video evidence" : "Voice evidence";
    const caption = message || `${label} – SafeCircle alert`;

    const contacts = await prisma.contact.findMany();
    const withEmail = contacts.filter(
      (c: { email: string | null }) => c.email != null && c.email.trim().length > 0
    );
    for (const c of withEmail) {
      if (c.email) void sendEvidenceEmail(c.email.trim(), evidenceUrl, label);
    }
    void sendTelegramDocument(evidenceUrl, caption);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to send evidence" }, { status: 500 });
  }
}
