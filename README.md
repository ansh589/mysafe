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

### 3. Real-time location map (Google Maps)

The **Emergency** page shows your live location on a map and updates it in real time. To enable it:

1. Copy `.env.example` to `.env.local` and set your Google Maps API key:
   ```bash
   cp .env.example .env.local
   # Edit .env.local: set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_key
   ```
2. In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), create an API key and **enable "Maps JavaScript API"** for it.

If the key is missing or invalid, the Emergency page still works; it just won’t show the map.

If you see "Oops! Something went wrong" on the map: enable **billing** on your Google Cloud project, and add your HTTP referrers (e.g. `http://localhost:3000/*`) to the API key. You can still use **Open in Google Maps** below the map.

### 4. Auto-send location to trusted contacts (free, by email)

When you tap the panic button, the app can **automatically email** your location to all trusted contacts who have an email address. This is **free** (Gmail).

1. In `.env.local` add:
   ```
   GMAIL_USER=your_email@gmail.com
   GMAIL_APP_PASSWORD=your_16_char_app_password
   ```
2. Enable **2-Step Verification** on your Google account, then create an **App Password**: [Google App Passwords](https://myaccount.google.com/apppasswords).
3. In **Trusted contacts**, add contacts and fill in their **email** (not just phone). When you trigger an alert, each contact with an email receives an email with your location link.

**Note:** Automatic notification to contacts: use **email** (above). For WhatsApp/SMS: use the **WhatsApp** and **SMS** buttons on the Emergency page (1 tap Send; no API). The app also has **manual** “Send to [Name] on WhatsApp” buttons that open WhatsApp with the message pre-filled; you tap Send once there. For **automatic** notification, use email (above).

**Recommended SOS flow (no API, 100% free):** After panic, the Emergency page gives you: **WhatsApp Click-to-Chat** (1 tap Send per contact), **Share SOS** (device share sheet), **SMS** (works offline; charges may apply), and **Copy message**. Email (above) is still auto-sent. So: email (auto) + WhatsApp/SMS/Share (1–2 taps) ensures SOS always goes out.

#### Optional: Telegram — auto-send to all trusted contacts (free)

**This is the only way to truly auto-send to multiple people.** Create a Telegram group, add your trusted contacts to it, create a bot via [@BotFather](https://t.me/BotFather), add the bot to the group, and get the group chat ID. When you tap panic, the app sends one message to that group — everyone in the group gets it automatically, no tap needed.

1. Create a Telegram bot: message @BotFather, send `/newbot`, follow the steps. Copy the **bot token**.
2. Create a **group**, add your trusted contacts, add the bot to the group.
3. Get the **group chat ID** (e.g. use [@userinfobot](https://t.me/userinfobot) in the group, or send a message and open `https://api.telegram.org/bot<TOKEN>/getUpdates` to see `chat.id`; for groups it’s negative, e.g. `-1001234567890`).
4. In `.env.local` add:
   ```
   TELEGRAM_BOT_TOKEN=your_bot_token
   TELEGRAM_CHAT_ID=-1001234567890
   ```
   For multiple groups/chats use comma-separated IDs: `TELEGRAM_CHAT_ID=-100111,-100222`.

When you trigger an alert, the SOS message is sent to that group automatically. All trusted contacts in the group get it.

#### Settings & auto-record (voice → video → send)

In **Settings** you can set:

- **Emergency trigger word** — Stored for future voice activation (e.g. “Help”, “Bachao”). *Voice listening is not yet implemented; the word is saved for when you add it.*
- **Stealth mode** — If on, the Emergency screen starts with a black overlay (tap to show). Good for discretion.
- **Record voice on alert** — When on, after you tap panic the app **auto-records voice** for the duration you set (5–60 sec), uploads it, and **sends it to trusted contacts** (email + Telegram). No tap needed.
- **Record video on alert** — When on, after voice finishes the app **auto-records video** for the duration you set, uploads it, and sends to contacts again.

So you get **3 alerts**: (1) initial alert (email + Telegram + location), (2) voice recording sent to contacts, (3) video recording sent to contacts. Evidence is stored under `public/evidence/` and linked to the alert.

#### Optional: WhatsApp to yourself (CallMeBot)

[CallMeBot](https://www.callmebot.com/blog/free-api-whatsapp-messages/) can send a WhatsApp message **to your own number** when you panic, but the bot is often **full**. If you already have a key, set `CALLMEBOT_API_KEY` and `CALLMEBOT_PHONE` in `.env.local` (number with country code, digits only, e.g. `919876543210`).

### 5. Build for production

```bash
npm run build
npm start
```

## Use as a mobile app

### Option A: PWA — run on your phone in a few minutes

**1. Start the app on your computer**

```bash
npm run dev
```

**2. Get a URL your phone can open**

- **Same Wi‑Fi:** Find your computer’s IP (e.g. `hostname -I` on Linux/Mac or `ipconfig` on Windows). On your phone’s browser open: `http://YOUR_IP:3000` (e.g. `http://192.168.1.5:3000`).
- **Any network (HTTPS):** Use a tunnel so the phone can reach your dev server:
  ```bash
  npx ngrok http 3000
  ```
  Open the `https://...ngrok.io` URL shown on your phone.

**3. Add to Home Screen**

- **Android (Chrome):** Menu (⋮) → “Add to Home screen” or “Install app”.
- **iOS (Safari):** Share → “Add to Home Screen”.

**4. Open the icon** — the app runs in standalone (full-screen) mode. Allow camera, microphone, and location when prompted.

**Icons (optional):** For a custom home-screen icon, add `public/icon-192.png` (192×192) and `public/icon-512.png` (512×512). The app works without them (browser uses a default).

---

### Option B: Native Android/iOS app (Capacitor)

For a real app you can install from the Play Store / App Store (or sideload):

1. **Export the Next.js app as static HTML** (or run a production server and point Capacitor at it). Capacitor works best with a built, deployable URL.

2. **Install Capacitor and add a platform:**

   ```bash
   npm run build
   npm install @capacitor/core @capacitor/cli @capacitor/android
   npx cap init "SafeCircle" com.safecircle.app
   npx cap add android
   ```

3. **Point Capacitor at your app.** For Next.js you typically either:
   - **Option 2a:** Deploy the built app (e.g. Vercel) and set `server.url` in `capacitor.config.ts` to that URL, or  
   - **Option 2b:** Use `next export` (if you use static export) and set `webDir` to the export folder.

4. **Open in Android Studio and run on device/emulator:**

   ```bash
   npx cap open android
   ```

For **iOS**, install `@capacitor/ios`, run `npx cap add ios`, then `npx cap open ios` (Mac with Xcode required).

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
