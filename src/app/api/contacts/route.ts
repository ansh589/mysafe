import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const contacts = await prisma.contact.findMany({ orderBy: { isPrimary: "desc" } });
    return NextResponse.json(contacts);
  } catch {
    return NextResponse.json({ error: "Failed to fetch contacts" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, phone, email, isPrimary } = body;
    if (!name || !phone) {
      return NextResponse.json({ error: "Name and phone required" }, { status: 400 });
    }
    if (isPrimary) {
      await prisma.contact.updateMany({ data: { isPrimary: false } });
    }
    const contact = await prisma.contact.create({
      data: { name, phone, email: email ?? null, isPrimary: !!isPrimary },
    });
    return NextResponse.json(contact);
  } catch {
    return NextResponse.json({ error: "Failed to create contact" }, { status: 500 });
  }
}
