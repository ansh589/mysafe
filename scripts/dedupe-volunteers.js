/**
 * Dedupe volunteers in DB: keep one per person (by last-10 digits of phone), delete the rest.
 * Reassigns VolunteerAlert and VolunteerPushSubscription to the kept volunteer.
 *
 * Run from project root: node scripts/dedupe-volunteers.js
 * Or: npx dotenv -e .env -- node scripts/dedupe-volunteers.js (if you use dotenv-cli)
 *
 * Loads .env from project root so DATABASE_URL is set.
 */
const path = require("path");
const fs = require("fs");

// Load .env or .env.local
const envPath = path.join(__dirname, "..", ".env");
const envLocalPath = path.join(__dirname, "..", ".env.local");
for (const p of [envLocalPath, envPath]) {
  if (fs.existsSync(p)) {
    const content = fs.readFileSync(p, "utf8");
    content.split("\n").forEach((line) => {
      const m = line.match(/^([^#=]+)=(.*)$/);
      if (m) process.env[m[1].trim()] = m[2].trim().replace(/^["']|["']$/g, "");
    });
    break;
  }
}

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL not set. Create .env with DATABASE_URL=file:./prisma/dev.db");
  process.exit(1);
}

const { PrismaClient } = require(".prisma/client");
const prisma = new PrismaClient();

function normalizePhone(phone) {
  return String(phone).replace(/\D/g, "").trim();
}

function phoneDedupeKey(phone) {
  const digits = normalizePhone(phone);
  if (digits.length >= 11 && digits.startsWith("91")) return digits.slice(-10);
  if (digits.length > 10) return digits.slice(-10);
  return digits;
}

function hasLocation(v) {
  return v.lastLat != null && v.lastLng != null;
}

async function main() {
  const all = await prisma.volunteer.findMany({
    orderBy: [{ lastSeenAt: "desc" }, { createdAt: "desc" }],
  });

  const byKey = new Map();
  all.forEach((v) => {
    const key = phoneDedupeKey(v.phone);
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(v);
  });

  let deleted = 0;
  for (const [key, group] of byKey) {
    if (group.length <= 1) continue;

    // Keep one: prefer has location, then most recent lastSeenAt (group already sorted)
    const keep = group.find((v) => hasLocation(v)) || group[0];
    const duplicates = group.filter((v) => v.id !== keep.id);

    for (const dup of duplicates) {
      // Alerts: (alertId, volunteerId) is unique. Reassign only when keep doesn't already have that alert; else delete dup's row.
      const dupAlerts = await prisma.volunteerAlert.findMany({ where: { volunteerId: dup.id } });
      for (const a of dupAlerts) {
        const existing = await prisma.volunteerAlert.findUnique({
          where: { alertId_volunteerId: { alertId: a.alertId, volunteerId: keep.id } },
        });
        if (existing) await prisma.volunteerAlert.delete({ where: { id: a.id } });
        else await prisma.volunteerAlert.update({ where: { id: a.id }, data: { volunteerId: keep.id } });
      }
      // Push subscriptions: endpoint is unique; keep's subs stay. Remove dup's (same device could be subscribed under both).
      await prisma.volunteerPushSubscription.deleteMany({
        where: { volunteerId: dup.id },
      });
      await prisma.volunteer.delete({ where: { id: dup.id } });
      deleted++;
      console.log("Deleted duplicate volunteer:", dup.name, dup.phone, "(kept", keep.phone + ")");
    }
  }

  console.log("Done. Deleted", deleted, "duplicate volunteer(s).");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
