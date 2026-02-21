"use client";

import { useCallback, useEffect, useRef, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Mic, Video, MapPin, Moon, X, CheckCircle, MessageCircle, Share2, Copy, Smartphone } from "lucide-react";

function EmergencyContent() {
  const searchParams = useSearchParams();
  const active = searchParams.get("active") === "1";
  const [stealth, setStealth] = useState(false);
  const [recording, setRecording] = useState<"idle" | "audio" | "video">("idle");
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [sentLocation, setSentLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [contacts, setContacts] = useState<{ id: string; name: string; phone: string }[]>([]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const whatsAppAutoOpenedRef = useRef(false);

  useEffect(() => {
    if (!active) return;
    fetch("/api/contacts")
      .then((res) => res.json())
      .then((list: { id: string; name: string; phone: string }[]) => setContacts(list ?? []))
      .catch(() => {});
  }, [active]);

  useEffect(() => {
    if (!active) return;
    fetch("/api/alerts")
      .then((res) => res.json())
      .then((alerts: { lat: number | null; lng: number | null }[]) => {
        const latest = alerts?.[0];
        if (latest && latest.lat != null && latest.lng != null) {
          setSentLocation({ lat: latest.lat, lng: latest.lng });
        }
      })
      .catch(() => {});
  }, [active]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    mediaRecorderRef.current = null;
    setRecording("idle");
  }, []);

  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation || !active) return;
    const handlePosition = (p: GeolocationPosition) =>
      setLocation({ lat: p.coords.latitude, lng: p.coords.longitude });
    navigator.geolocation.getCurrentPosition(handlePosition, () => {}, { enableHighAccuracy: true, timeout: 10000 });
    const watchId = navigator.geolocation.watchPosition(handlePosition, () => {}, { enableHighAccuracy: true, maximumAge: 5000 });
    return () => {
      navigator.geolocation.clearWatch(watchId);
      stopRecording();
    };
  }, [active, stopRecording]);

  const startAudioRecording = useCallback(async () => {
    if (recording !== "idle") return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      const chunks: Blob[] = [];
      mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      mr.onstop = async () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        const form = new FormData();
        form.append("file", blob, "audio.webm");
        form.append("type", "audio");
        if (location) {
          form.append("lat", String(location.lat));
          form.append("lng", String(location.lng));
        }
        await fetch("/api/evidence", { method: "POST", body: form });
      };
      mr.start(1000);
      setRecording("audio");
    } catch {
      setRecording("idle");
    }
  }, [recording, location]);

  const startVideoRecording = useCallback(async () => {
    if (recording !== "idle") return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      streamRef.current = stream;
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      const chunks: Blob[] = [];
      mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      mr.onstop = async () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        const form = new FormData();
        form.append("file", blob, "video.webm");
        form.append("type", "video");
        if (location) {
          form.append("lat", String(location.lat));
          form.append("lng", String(location.lng));
        }
        await fetch("/api/evidence", { method: "POST", body: form });
      };
      mr.start(1000);
      setRecording("video");
    } catch {
      setRecording("idle");
    }
  }, [recording, location]);

  const toggleStealth = useCallback(() => setStealth((s) => !s), []);

  const phoneDigits = (p: string) => p.replace(/\D/g, "");
  const coords = location ?? sentLocation;
  const mapUrl = coords ? `https://www.google.com/maps?q=${coords.lat},${coords.lng}` : "";
  const sosMessage = coords ? `🚨 SOS! I need help. My location: ${mapUrl}` : "🚨 SOS! I need help.";

  const handleShare = useCallback(async () => {
    if (typeof navigator !== "undefined" && "share" in navigator && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "SOS Alert", text: sosMessage, url: mapUrl || undefined });
      } catch {
        /* cancelled */
      }
    }
  }, [sosMessage, mapUrl]);

  const handleCopySos = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(sosMessage);
    } catch {
      /* */
    }
  }, [sosMessage]);

  const contactsWithPhone = contacts.filter((c) => c.phone && phoneDigits(c.phone).length >= 10);
  const primaryContact = contactsWithPhone[0];
  const otherContacts = contactsWithPhone.slice(1);

  // Auto-open WhatsApp for primary contact once when emergency page loads (user just taps Send once)
  useEffect(() => {
    if (!active || whatsAppAutoOpenedRef.current || !primaryContact || !coords) return;
    whatsAppAutoOpenedRef.current = true;
    const msg = `🚨 SOS! I need help. My location: https://www.google.com/maps?q=${coords.lat},${coords.lng}`;
    const url = `https://wa.me/${phoneDigits(primaryContact.phone)}?text=${encodeURIComponent(msg)}`;
    const timeoutId = setTimeout(() => window.open(url, "_blank", "noopener"), 1500);
    return () => clearTimeout(timeoutId);
  }, [active, primaryContact, coords]);

  const openWhatsAppAll = useCallback(() => {
    contactsWithPhone.forEach((c, i) => {
      setTimeout(() => {
        const url = `https://wa.me/${phoneDigits(c.phone)}?text=${encodeURIComponent(sosMessage)}`;
        window.open(url, "_blank", "noopener");
      }, i * 400);
    });
  }, [contactsWithPhone, sosMessage]);

  return (
    <div className="min-h-screen pb-20 bg-slate-950">
      {stealth && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black" role="presentation">
          <p className="text-slate-600 text-sm px-4">Tap to show screen</p>
          <button type="button" className="absolute inset-0" onClick={() => setStealth(false)} aria-label="Exit stealth" />
        </div>
      )}

      <header className="pt-safe pt-5 px-5 pb-3 flex items-center justify-between border-b border-slate-800/80">
        <div>
          <h1 className="text-lg font-semibold text-white">Emergency</h1>
          <p className="text-sm text-slate-500">Record evidence if safe</p>
        </div>
        {active && (
          <Link href="/" className="p-2 rounded-xl text-slate-500 hover:text-slate-300 hover:bg-slate-800/50" aria-label="Back">
            <X className="w-5 h-5" />
          </Link>
        )}
      </header>

      <main className="px-5 max-w-md mx-auto">
        {active && (
          <div className="mt-5 flex items-start gap-3 p-4 rounded-2xl bg-safe-teal/10 border border-safe-teal/20">
            <CheckCircle className="w-6 h-6 text-safe-teal-light shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-white">Alert sent</p>
              <p className="text-sm text-slate-400 mt-0.5">Alert sent to email and Telegram. Tap Send once on WhatsApp.</p>
            </div>
          </div>
        )}

        {coords && (
          <div className="mt-4 p-4 rounded-2xl bg-slate-900/60 border border-slate-800/50">
            <p className="text-sm text-slate-500 mb-2">Your location</p>
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-slate-800 text-slate-200 font-medium text-sm hover:bg-slate-700 transition-colors"
            >
              <MapPin className="w-4 h-4 text-safe-teal-light" />
              Open in Google Maps
            </a>
          </div>
        )}

        {contactsWithPhone.length > 0 && (
          <div className="mt-4">
            {primaryContact && (
              <a
                href={`https://wa.me/${phoneDigits(primaryContact.phone)}?text=${encodeURIComponent(sosMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-3 w-full py-4 rounded-2xl bg-[#25D366]/20 text-[#25D366] font-semibold border border-[#25D366]/40 hover:bg-[#25D366]/30 transition-colors"
              >
                <MessageCircle className="w-6 h-6" />
                Send to {primaryContact.name} on WhatsApp
              </a>
            )}
            {contactsWithPhone.length > 1 && (
              <button
                type="button"
                onClick={openWhatsAppAll}
                className="mt-2 w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-800/80 text-slate-300 font-medium text-sm hover:bg-slate-700 border border-slate-700"
              >
                <MessageCircle className="w-4 h-4" />
                Open WhatsApp for all {contactsWithPhone.length} contacts
              </button>
            )}
            {otherContacts.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {otherContacts.map((c) => (
                  <a
                    key={c.id}
                    href={`https://wa.me/${phoneDigits(c.phone)}?text=${encodeURIComponent(sosMessage)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/80 text-slate-300 text-sm font-medium hover:bg-slate-700 border border-slate-700"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {c.name}
                  </a>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="mt-5 flex items-center gap-2 flex-wrap">
          {contactsWithPhone.length > 0 && (
            <>
              {contactsWithPhone.map((c) => (
                <a
                  key={`sms-${c.id}`}
                  href={`sms:${phoneDigits(c.phone)}?body=${encodeURIComponent(sosMessage)}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800/80 text-slate-400 text-sm hover:bg-slate-700 border border-slate-700"
                >
                  <Smartphone className="w-3.5 h-3.5" /> SMS to {c.name}
                </a>
              ))}
            </>
          )}
          {typeof navigator !== "undefined" && "share" in navigator && typeof navigator.share === "function" && (
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800/80 text-slate-400 text-sm hover:bg-slate-700 border border-slate-700"
            >
              <Share2 className="w-3.5 h-3.5" /> Share
            </button>
          )}
          <button
            type="button"
            onClick={handleCopySos}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800/80 text-slate-400 text-sm hover:bg-slate-700 border border-slate-700"
          >
            <Copy className="w-3.5 h-3.5" /> Copy
          </button>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={recording === "audio" ? stopRecording : startAudioRecording}
            className={`flex flex-col items-center gap-2 p-5 rounded-2xl border transition-colors ${
              recording === "audio" ? "bg-safe-coral/20 border-safe-coral/40 text-safe-coral" : "bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-300"
            }`}
          >
            <Mic className="w-7 h-7" />
            <span className="text-sm font-medium">{recording === "audio" ? "Stop" : "Record audio"}</span>
          </button>
          <button
            type="button"
            onClick={recording === "video" ? stopRecording : startVideoRecording}
            className={`flex flex-col items-center gap-2 p-5 rounded-2xl border transition-colors ${
              recording === "video" ? "bg-safe-coral/20 border-safe-coral/40 text-safe-coral" : "bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-300"
            }`}
          >
            <Video className="w-7 h-7" />
            <span className="text-sm font-medium">{recording === "video" ? "Stop" : "Record video"}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={toggleStealth}
          className="mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-400 text-sm hover:bg-slate-800 hover:text-slate-300 transition-colors"
        >
          <Moon className="w-4 h-4" />
          {stealth ? "Show screen" : "Stealth mode"}
        </button>
      </main>

      <Nav />
    </div>
  );
}

export default function EmergencyPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-500">Loading…</div>}>
      <EmergencyContent />
    </Suspense>
  );
}
