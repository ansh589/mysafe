import path from "path";
import { PrismaClient } from "@prisma/client";

// Ensure Prisma can find DATABASE_URL; use absolute path so DB opens reliably (fixes "Unable to open database file")
if (!process.env.DATABASE_URL) {
  const dbDir = path.join(process.cwd(), "prisma");
  const dbPath = path.join(dbDir, "dev.db");
  process.env.DATABASE_URL = `file:${dbPath}`;
}

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma: PrismaClient =
  globalForPrisma.prisma ??
  new PrismaClient({ log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"] });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
