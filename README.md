# SafeCircle — Women Safety App

A local-first, AI-inspired **women safety tracking application** based on the Hacknovation idea: trigger word, live location, trusted contacts, evidence recording, and stealth mode. Built with **Next.js** (frontend + API), **Prisma + SQLite** (backend), and designed to run **locally** and work as a **mobile-friendly PWA**.

## Features (from the idea PDF)

- **Emergency panic button** — One tap sends an alert with your live location to the app (and in future, to trusted contacts via SMS/email).
- **Trusted contacts** — Add and manage people who receive your alerts; mark a primary contact.
- **Trigger word & stealth** — Configure an emergency phrase (e.g. “Help”, “Bachao”) and toggle stealth mode (black screen after activation).
- **Evidence mode** — In emergency mode, record **audio** and **video**; files are saved locally and linked to the alert (timestamp, optional GPS).
- **Alert history** — View past alerts with time and location.
- **Works locally** — No cloud required; SQLite database and evidence files stay on your machine.

## Tech stack

| Layer    | Choice              | Why |
|----------|---------------------|-----|
| Frontend | **Next.js 14** (App Router) | Single codebase, SSR/SSG, great DX, mobile-friendly. |
| Styling  | **Tailwind CSS**    | Fast, consistent UI; easy theming (teal/coral safety palette). |
| Backend  | **Next.js API Routes + Prisma** | One repo, no separate server; Prisma for type-safe DB access. |
| Database | **SQLite** (Prisma) | No setup, file-based, perfect for local and single-user. |
| Mobile   | **PWA**             | Same app in browser; “Add to Home Screen” for app-like experience; future: Capacitor for native build. |

## Run locally

### 1. Install and DB

```bash
cd womensafety-app
npm install
npx prisma generate
npx prisma db push
```

### 2. Start dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 3. Build for production

```bash
npm run build
npm start
```

## Use as a mobile app

### Option A: PWA (Progressive Web App) — recommended to start

1. Run the app (e.g. `npm run dev` or deploy to a server).
2. On your phone, open the app URL in **Chrome** or **Safari**.
3. **Add to Home Screen**:
   - **Chrome (Android):** Menu → “Add to Home screen” or “Install app”.
   - **Safari (iOS):** Share → “Add to Home Screen”.
4. Open the app from the home screen. It will run in standalone mode (no browser UI), with camera/mic/location when you grant permissions.

**PWA manifest** is at `public/manifest.json`. For a proper icon on the home screen, add:

- `public/icon-192.png` (192×192)
- `public/icon-512.png` (512×512)

If these are missing, the browser may use a default icon.

### Option B: Native app later (Capacitor)

To get a real iOS/Android app from this codebase:

1. Build the Next.js app: `npm run build`.
2. Use **Capacitor** to wrap the built app in a native shell and add native APIs (background location, push, etc.).
3. This repo stays one codebase; Capacitor is an extra step after the PWA works.

## Project structure

```
womensafety-app/
├── prisma/
│   └── schema.prisma    # SQLite schema: Contact, Alert, Evidence, Setting
├── public/
│   ├── manifest.json    # PWA manifest
│   └── evidence/        # Uploaded evidence files (created at runtime)
├── src/
│   ├── app/
│   │   ├── api/         # API routes: contacts, settings, alerts, evidence
│   │   ├── contacts/    # Trusted contacts page
│   │   ├── settings/    # Trigger word & stealth
│   │   ├── emergency/   # Emergency mode: record audio/video, stealth
│   │   ├── alerts/      # Alert history
│   │   ├── layout.tsx
│   │   ├── page.tsx     # Dashboard + panic button
│   │   └── globals.css
│   └── components/
│       ├── Nav.tsx      # Bottom navigation
│       └── PanicButton.tsx
├── package.json
└── README.md
```

## API (local)

| Method | Route | Description |
|--------|--------|-------------|
| GET/POST | `/api/contacts` | List / create trusted contacts |
| GET/PATCH/DELETE | `/api/contacts/[id]` | Get / update / delete contact |
| GET/POST | `/api/settings` | Get all settings (object) / set one key-value |
| GET/POST | `/api/alerts` | List alerts / create alert (with optional lat, lng, address) |
| GET/POST | `/api/evidence` | List evidence / upload file (multipart: file, type, alertId, lat, lng) |

Evidence files are stored under `public/evidence/` and served statically; metadata is in SQLite.

## Security and privacy (local use)

- Data stays on your machine (SQLite + `public/evidence/`).
- No built-in SMS/calls/cloud backup yet; you can add integrations (e.g. Twilio, your own backend) later.
- For production or shared use, add authentication, HTTPS, and secure storage for evidence.

## Summary

You get a **single Next.js project** that:

1. **Runs locally** — `npm run dev` / `npm start`, SQLite, evidence on disk.
2. **Frontend** — Next.js with a clear, mobile-friendly UI (teal/coral theme).
3. **Backend** — Next.js API routes + Prisma + SQLite (no separate server).
4. **Mobile** — Use as **PWA** now (“Add to Home Screen”); optionally turn it into a **native app** later with Capacitor.

If you want, we can add next steps like: voice trigger (browser speech API), SMS/email to contacts, or Capacitor setup for iOS/Android.
