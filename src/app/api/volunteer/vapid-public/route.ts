import { NextResponse } from "next/server";

/** GET: Public VAPID key for Web Push subscription (used by volunteer app). */
export async function GET() {
  const key =
    process.env.NEXT_PUBLIC_WEB_PUSH_VAPID_KEY?.trim() ||
    process.env.WEB_PUSH_PUBLIC_KEY?.trim() ||
    null;
  if (!key) {
    return NextResponse.json(
      { error: "Web Push not configured (missing VAPID keys)" },
      { status: 503 }
    );
  }
  return NextResponse.json({ publicKey: key });
}
