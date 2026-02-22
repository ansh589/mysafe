import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

/** PATCH: Update volunteer (location for "on duty", isAvailable). */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const { lastLat, lastLng, isAvailable } = body;
    const data: { lastLat?: number; lastLng?: number; lastSeenAt?: Date; isAvailable?: boolean } = {};
    if (lastLat != null && lastLng != null) {
      data.lastLat = Number(lastLat);
      data.lastLng = Number(lastLng);
      data.lastSeenAt = new Date();
    }
    if (typeof isAvailable === "boolean") data.isAvailable = isAvailable;
    if (data.lastLat != null && (Number.isNaN(data.lastLat) || Number.isNaN(data.lastLng!))) {
      return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
    }
    const volunteer = await prisma.volunteer.update({
      where: { id },
      data,
    });
    return NextResponse.json(volunteer);
  } catch (e: unknown) {
    const err = e as { code?: string };
    if (err.code === "P2025") {
      return NextResponse.json({ error: "Volunteer not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Failed to update volunteer" }, { status: 500 });
  }
}
