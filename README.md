# SafeCircle

Women’s safety app: one-tap emergency alert with location, trusted contacts, and optional Telegram/email.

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
