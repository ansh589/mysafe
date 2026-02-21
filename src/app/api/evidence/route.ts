import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const type = (formData.get("type") as string) || "audio";
    const alertId = formData.get("alertId") as string | null;
    const lat = formData.get("lat") as string | null;
    const lng = formData.get("lng") as string | null;

    if (!file) return NextResponse.json({ error: "file required" }, { status: 400 });

    const uploadDir = path.join(process.cwd(), "public", "evidence");
    await mkdir(uploadDir, { recursive: true });
    const ext = path.extname(file.name) || (type === "video" ? ".webm" : type === "audio" ? ".webm" : ".jpg");
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`;
    const filepath = path.join(uploadDir, filename);
    const bytes = await file.arrayBuffer();
    await writeFile(filepath, Buffer.from(bytes));

    const relativePath = `/evidence/${filename}`;
    const evidence = await prisma.evidence.create({
      data: {
        alertId: alertId ?? null,
        type,
        path: relativePath,
        lat: lat ? parseFloat(lat) : null,
        lng: lng ? parseFloat(lng) : null,
      },
    });
    return NextResponse.json(evidence);
  } catch {
    return NextResponse.json({ error: "Failed to upload evidence" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const list = await prisma.evidence.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
    return NextResponse.json(list);
  } catch {
    return NextResponse.json({ error: "Failed to list evidence" }, { status: 500 });
  }
}
