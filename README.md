# SafeCircle

Women’s safety app: one-tap emergency alert with location, trusted contacts, optional Telegram/email, and **community volunteer response** (notify nearby volunteers when SOS is triggered).

---

## Community volunteers

When a user triggers SOS, the app can notify nearby verified volunteers (if enabled in Settings). Volunteers register at **/volunteer**, turn “on duty” and share location; they receive pending alerts and can Accept or Reject. Only the closest 3–5 volunteers within a set radius (km) are notified. Volunteers with a Telegram Chat ID get push-style messages.

---

## Tech stack

| Layer | Stack |
|-------|--------|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Backend | Next.js API Routes, Prisma |
| Database | SQLite |
| Notifications | Nodemailer (Gmail), Telegram Bot API |

---

## How to run

**Requirements:** Node.js 18+, npm

```bash
cd womensafety-app
cp .env.example .env.local
```

Edit `.env.local` and set at least:

```
DATABASE_URL="file:./prisma/dev.db"
```

Then:

```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

**Production:**

```bash
npm run build
npm start
```
