import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

function getKey(key: string) {
  return prisma.setting.findUnique({ where: { key } }).then((s) => s?.value ?? null);
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const key = searchParams.get("key");
    if (key) {
      const value = await getKey(key);
      return NextResponse.json({ key, value });
    }
    const all = await prisma.setting.findMany();
    const settings = Object.fromEntries(all.map((s) => [s.key, s.value]));
    return NextResponse.json(settings);
  } catch {
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { key, value } = body;
    if (!key) return NextResponse.json({ error: "key required" }, { status: 400 });
    await prisma.setting.upsert({
      where: { key },
      create: { key, value: String(value ?? "") },
      update: { value: String(value ?? "") },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}
