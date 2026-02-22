"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Heart, MapPin, Check, X, RefreshCw, ArrowLeft, MessageCircle } from "lucide-react";
import { phoneDedupeKey } from "@/lib/phone";

const VOLUNTEER_PHONE_KEY = "safecircle_volunteer_phone";

type VolunteerListItem = { id: string; name: string; phone: string; isAvailable: boolean; distanceKm?: number | null; lastSeenAt: string | null; lastLat?: number | null; lastLng?: number | null };

function dedupeVolunteerList(list: VolunteerListItem[]): VolunteerListItem[] {
  const byKey = new Map<string, VolunteerListItem>();
  const hasLoc = (v: VolunteerListItem) => v.distanceKm != null || (v.lastLat != null && v.lastLng != null);
  list.forEach((v) => {
    const key = phoneDedupeKey(v.phone);
    const existing = byKey.get(key);
    if (!existing) byKey.set(key, v);
    else if (hasLoc(v) && !hasLoc(existing)) byKey.set(key, v);
  });
  return Array.from(byKey.values());
}

type VolunteerAlertItem = {
  id: string;
  alertId: string;
  status: string;
  respondedAt: string | null;
  createdAt: string;
  alert: {
    lat: number | null;
    lng: number | null;
    address: string | null;
    triggeredAt: string;
  } | null;
};

export default function VolunteerPage() {
  const [tab, setTab] = useState<"register" | "dashboard">("register");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [registered, setRegistered] = useState(false);
  const [dashboardPhone, setDashboardPhone] = useState(() =>
    typeof localStorage !== "undefined" ? localStorage.getItem(VOLUNTEER_PHONE_KEY) || "" : ""
  );
  const [alerts, setAlerts] = useState<VolunteerAlertItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [onDuty, setOnDuty] = useState(false);
  const [locationUpdating, setLocationUpdating] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [registerError, setRegisterError] = useState("");
  const [volunteerList, setVolunteerList] = useState<VolunteerListItem[]>([]);
  const [volunteerListLoading, setVolunteerListLoading] = useState(false);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);

  function urlBase64ToUint8Array(base64: string): Uint8Array {
    const padding = "=".repeat((4 - (base64.length % 4)) % 4);
    const raw = atob(base64.replace(/-/g, "+").replace(/_/g, "/") + padding);
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }

  async function subscribeToPush() {
    if (!dashboardPhone.trim() || !("serviceWorker" in navigator) || !("PushManager" in window)) return;
    try {
      const reg = await navigator.serviceWorker.register("/sw.js");
      const permission = await Notification.requestPermission();
      if (permission !== "granted") return;
      const res = await fetch("/api/volunteer/vapid-public");
      if (!res.ok) return;
      const { publicKey } = await res.json();
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey) as BufferSource,
      });
      const subJson = sub.toJSON();
      await fetch("/api/volunteer/push-subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: dashboardPhone.trim(),
          subscription: {
            endpoint: subJson.endpoint,
            keys: { p256dh: subJson.keys?.p256dh, auth: subJson.keys?.auth },
          },
        }),
      });
      setPushEnabled(true);
    } catch {
      setPushEnabled(false);
    }
  }

  const register = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError("");
    setLoading(true);
    try {
      const res = await fetch("/api/volunteers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const phoneTrimmed = phone.trim();
        setRegistered(true);
        setDashboardPhone(phoneTrimmed);
        if (typeof localStorage !== "undefined") localStorage.setItem(VOLUNTEER_PHONE_KEY, phoneTrimmed);
        setVolunteerListLoading(true);
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              const lat = pos.coords.latitude;
              const lng = pos.coords.longitude;
              setUserCoords({ lat, lng });
              fetch(`/api/volunteers?lat=${lat}&lng=${lng}`)
                .then((r) => r.json())
                .then((arr) => setVolunteerList(dedupeVolunteerList(Array.isArray(arr) ? arr : [])))
                .catch(() => setVolunteerList([]))
                .finally(() => setVolunteerListLoading(false));
            },
            () => {
              fetch("/api/volunteers")
                .then((r) => r.json())
                .then((arr) => setVolunteerList(dedupeVolunteerList(Array.isArray(arr) ? arr : [])))
                .catch(() => setVolunteerList([]))
                .finally(() => setVolunteerListLoading(false));
            }
          );
        } else {
          fetch("/api/volunteers")
            .then((r) => r.json())
            .then((arr) => setVolunteerList(dedupeVolunteerList(Array.isArray(arr) ? arr : [])))
            .catch(() => setVolunteerList([]))
            .finally(() => setVolunteerListLoading(false));
        }
      } else {
        setRegisterError(data?.error || "Registration failed. Try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const loadAlerts = useCallback(async () => {
    if (!dashboardPhone.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/volunteer/alerts?phone=${encodeURIComponent(dashboardPhone)}`);
      if (res.ok) {
        const data = await res.json();
        setAlerts(Array.isArray(data) ? data : []);
      }
    } finally {
      setLoading(false);
    }
  }, [dashboardPhone]);

  const respond = async (volunteerAlertId: string, status: "accepted" | "rejected") => {
    try {
      const res = await fetch("/api/volunteer/response", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ volunteerAlertId, status }),
      });
      if (res.ok) await loadAlerts();
    } catch {
      // ignore
    }
  };

  const updateLocation = () => {
    if (!navigator.geolocation || !dashboardPhone.trim()) return;
    setLocationUpdating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        try {
          const meRes = await fetch(`/api/volunteers/me?phone=${encodeURIComponent(dashboardPhone)}`);
          if (meRes.ok) {
            const me = await meRes.json();
            await fetch(`/api/volunteers/${me.id}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ lastLat: lat, lastLng: lng, isAvailable: onDuty }),
            });
          }
        } finally {
          setLocationUpdating(false);
        }
      },
      () => setLocationUpdating(false)
    );
  };

  useEffect(() => {
    if (tab === "dashboard" && dashboardPhone) loadAlerts();
  }, [tab, dashboardPhone, loadAlerts]);


  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);

  const phoneDigits = (p: string) => p.replace(/\D/g, "");

  const openWhatsAppWithLocation = (volunteerPhone: string) => {
    const msg = (lat: number, lng: number) =>
      `SOS! I need help. My location: https://www.google.com/maps?q=${lat},${lng}`;
    if (userCoords) {
      const url = `https://wa.me/${phoneDigits(volunteerPhone)}?text=${encodeURIComponent(msg(userCoords.lat, userCoords.lng))}`;
      window.open(url, "_blank", "noopener");
      return;
    }
    if (!navigator.geolocation) {
      window.open(`https://wa.me/${phoneDigits(volunteerPhone)}?text=${encodeURIComponent("SOS! I need help.")}`, "_blank", "noopener");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const url = `https://wa.me/${phoneDigits(volunteerPhone)}?text=${encodeURIComponent(msg(pos.coords.latitude, pos.coords.longitude))}`;
        window.open(url, "_blank", "noopener");
      },
      () => window.open(`https://wa.me/${phoneDigits(volunteerPhone)}?text=${encodeURIComponent("SOS! I need help.")}`, "_blank", "noopener")
    );
  };

  const pendingAlerts = alerts.filter((a) => a.status === "pending");

  return (
    <div className="min-h-screen pb-24 bg-security-bg">
      <header className="pt-safe pt-6 px-4 pb-4 border-b border-security-border">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-1 -ml-1 rounded-lg text-security-muted hover:text-white">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="w-10 h-10 rounded-lg bg-security-accent/20 flex items-center justify-center">
            <Heart className="w-5 h-5 text-security-accent-light" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-white">Community Volunteer</h1>
            <p className="text-sm text-security-muted">Respond to nearby SOS alerts</p>
          </div>
        </div>
      </header>

      <main className="px-4 max-w-md mx-auto py-6">
        <div className="flex rounded-lg bg-security-surface border border-security-border p-1 mb-6">
          <button
            type="button"
            onClick={() => setTab("register")}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${tab === "register" ? "bg-security-accent text-white" : "text-security-muted hover:text-white"}`}
          >
            Register
          </button>
          <button
            type="button"
            onClick={() => setTab("dashboard")}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${tab === "dashboard" ? "bg-security-accent text-white" : "text-security-muted hover:text-white"}`}
          >
            My alerts
          </button>
        </div>

        {tab === "register" && (
          <form onSubmit={register} className="space-y-4">
            <input
              type="text"
              placeholder="First name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg bg-security-card border border-security-border text-white placeholder-security-muted focus:outline-none focus:ring-2 focus:ring-security-accent/50"
              required
            />
            <input
              type="tel"
              placeholder="Phone / WhatsApp number (required)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg bg-security-card border border-security-border text-white placeholder-security-muted focus:outline-none focus:ring-2 focus:ring-security-accent/50"
              required
            />
            <input
              type="email"
              placeholder="Email (optional)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg bg-security-card border border-security-border text-white placeholder-security-muted focus:outline-none focus:ring-2 focus:ring-security-accent/50"
            />
            <p className="text-xs text-security-muted">
              When an alert happens nearby, you’ll get a notification on this app (and we use your number for WhatsApp if we add that later).
            </p>
            {registerError && (
              <p className="text-sm text-red-400">{registerError}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-security-accent text-white font-medium hover:bg-security-accent-light transition-colors disabled:opacity-50"
            >
              {loading ? "Registering…" : "Register as volunteer"}
            </button>
          </form>
        )}

        {tab === "register" && registered && (
          <div className="mt-6 pt-6 border-t border-security-border">
            <h2 className="font-medium text-white mb-3">Volunteers by location</h2>
            {volunteerListLoading ? (
              <p className="text-sm text-security-muted">Loading…</p>
            ) : volunteerList.length === 0 ? (
              <p className="text-sm text-security-muted">No other volunteers yet. Go to My alerts and turn on “I’m on duty” to be visible.</p>
            ) : (
              <ul className="space-y-2">
                {volunteerList.map((v) => (
                  <li
                    key={v.id}
                    className="flex items-center justify-between gap-2 p-3 rounded-xl bg-security-card border border-security-border"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-medium text-white">{v.name}</span>
                      <span className="ml-2 text-sm text-security-muted">
                        {v.distanceKm != null ? `${v.distanceKm} km away` : "Location not shared"}
                        {v.isAvailable && " · On duty"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openWhatsAppWithLocation(v.phone)}
                      className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#25D366]/20 text-[#25D366] border border-[#25D366]/40 text-sm font-medium"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Send location via WhatsApp
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {tab === "dashboard" && (
          <div className="space-y-4">
            {dashboardPhone ? (
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-security-muted">You&apos;re signed in. Toggle below to receive nearby alerts.</p>
                <button
                  type="button"
                  onClick={loadAlerts}
                  disabled={loading}
                  className="p-2 rounded-lg bg-security-card border border-security-border text-security-muted hover:text-white"
                  aria-label="Refresh alerts"
                >
                  <RefreshCw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="tel"
                  placeholder="Your phone / WhatsApp number (to see your alerts)"
                  value={dashboardPhone}
                  onChange={(e) => setDashboardPhone(e.target.value)}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-security-card border border-security-border text-white placeholder-security-muted focus:outline-none focus:ring-2 focus:ring-security-accent/50"
                />
                <button
                  type="button"
                  onClick={loadAlerts}
                  disabled={loading}
                  className="p-2.5 rounded-lg bg-security-card border border-security-border text-security-muted hover:text-white"
                >
                  <RefreshCw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} />
                </button>
              </div>
            )}
            {dashboardPhone && (
              <button
                type="button"
                onClick={() => { setDashboardPhone(""); if (typeof localStorage !== "undefined") localStorage.removeItem(VOLUNTEER_PHONE_KEY); }}
                className="text-xs text-security-muted hover:text-white"
              >
                Use a different number
              </button>
            )}
            <div className="flex items-center justify-between p-3 rounded-lg bg-security-card border border-security-border">
              <span className="text-sm text-security-muted">I&apos;m on duty — get app alerts (2–3 km) with vibration</span>
              <button
                type="button"
                role="switch"
                aria-checked={onDuty}
                onClick={async () => {
                  const next = !onDuty;
                  setOnDuty(next);
                  if (next) {
                    updateLocation();
                    await subscribeToPush();
                  }
                }}
                className={`relative w-12 h-7 rounded-full transition-colors ${onDuty ? "bg-security-accent" : "bg-security-border"}`}
              >
                <span className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow ${onDuty ? "left-6" : "left-1"}`} />
              </button>
            </div>
            {onDuty && (
              <p className="text-xs text-security-muted">
                {pushEnabled ? "App notifications enabled. You'll get a high-priority alert with vibration when someone nearby needs help." : "Allow notifications when prompted to get SOS alerts on this device."}
              </p>
            )}
            {onDuty && (
              <button
                type="button"
                onClick={updateLocation}
                disabled={locationUpdating}
                className="flex items-center gap-2 text-sm text-security-accent-light"
              >
                <MapPin className="w-4 h-4" />
                {locationUpdating ? "Updating…" : "Update my location"}
              </button>
            )}
            <div className="space-y-3">
              <h2 className="font-medium text-white">Pending alerts</h2>
            {pendingAlerts.length === 0 && !loading && (
              <p className="text-sm text-security-muted">No pending alerts. Keep the app open when on duty.</p>
            )}
              {pendingAlerts.map((a) => (
                <div
                  key={a.id}
                  className="p-4 rounded-xl bg-security-card border border-security-border"
                >
                  <div className="flex items-start gap-2 mb-3">
                    <MapPin className="w-4 h-4 text-security-panic flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-security-muted">
                      {a.alert?.address || (a.alert?.lat != null && a.alert?.lng != null
                        ? `${a.alert.lat.toFixed(4)}, ${a.alert.lng.toFixed(4)}`
                        : "Location not shared")}
                      {a.alert?.lat != null && a.alert?.lng != null && (
                        <a
                          href={`https://www.google.com/maps?q=${a.alert.lat},${a.alert.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block mt-1 text-security-accent-light"
                        >
                          Open in Maps
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => respond(a.id, "accepted")}
                      className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-green-600/20 text-green-400 border border-green-500/50"
                    >
                      <Check className="w-4 h-4" />
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => respond(a.id, "rejected")}
                      className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-security-surface border border-security-border text-security-muted hover:text-white"
                    >
                      <X className="w-4 h-4" />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <Nav />
    </div>
  );
}
