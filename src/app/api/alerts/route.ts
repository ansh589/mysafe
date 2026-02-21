import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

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
    return NextResponse.json(alert);
  } catch {
    return NextResponse.json({ error: "Failed to create alert" }, { status: 500 });
  }
}
