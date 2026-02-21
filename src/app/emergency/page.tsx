"use client";

import { useCallback, useEffect, useRef, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Mic, Video, MapPin, Moon, X } from "lucide-react";

function EmergencyContent() {
  const searchParams = useSearchParams();
  const active = searchParams.get("active") === "1";
  const [stealth, setStealth] = useState(false);
  const [recording, setRecording] = useState<"idle" | "audio" | "video">("idle");
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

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
    if (typeof navigator !== "undefined" && navigator.geolocation && active) {
      navigator.geolocation.getCurrentPosition(
        (p) => setLocation({ lat: p.coords.latitude, lng: p.coords.longitude }),
        () => {},
        { enableHighAccuracy: true }
      );
    }
    return () => stopRecording();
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

  return (
    <div className="min-h-screen pb-20">
      {stealth && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black" role="presentation">
          <div className="text-center text-gray-600 text-sm p-4">
            Screen hidden. Tap to show. Your location and evidence are still being shared.
          </div>
          <button
            type="button"
            className="absolute inset-0 w-full h-full"
            onClick={() => setStealth(false)}
            aria-label="Exit stealth mode"
          />
        </div>
      )}

      <header className="pt-safe pt-6 px-4 pb-4 border-b border-slate-800 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-100">Emergency mode</h1>
          <p className="text-sm text-slate-400">
            {active ? "Alert sent. Record evidence if safe." : "Record & share evidence."}
          </p>
        </div>
        {active && (
          <Link
            href="/"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            aria-label="Back to home"
          >
            <X className="w-5 h-5" />
          </Link>
        )}
      </header>

      <main className="px-4 max-w-md mx-auto">
        {location && (
          <div className="mt-4 flex items-center gap-2 p-3 rounded-xl bg-slate-800/60 text-slate-300 text-sm">
            <MapPin className="w-4 h-4 text-safe-teal-light shrink-0" />
            <span>
              Location: {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
            </span>
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={recording === "audio" ? stopRecording : startAudioRecording}
            className={`flex flex-col items-center gap-2 p-6 rounded-2xl border transition-colors ${
              recording === "audio"
                ? "bg-safe-coral/20 border-safe-coral/50 text-safe-coral"
                : "bg-slate-800/60 border-slate-700/50 hover:border-safe-teal/50 text-slate-200"
            }`}
          >
            <Mic className="w-8 h-8" />
            <span className="text-sm font-medium">{recording === "audio" ? "Stop" : "Record audio"}</span>
          </button>
          <button
            type="button"
            onClick={recording === "video" ? stopRecording : startVideoRecording}
            className={`flex flex-col items-center gap-2 p-6 rounded-2xl border transition-colors ${
              recording === "video"
                ? "bg-safe-coral/20 border-safe-coral/50 text-safe-coral"
                : "bg-slate-800/60 border-slate-700/50 hover:border-safe-teal/50 text-slate-200"
            }`}
          >
            <Video className="w-8 h-8" />
            <span className="text-sm font-medium">{recording === "video" ? "Stop" : "Record video"}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={toggleStealth}
          className="mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 transition-colors"
        >
          <Moon className="w-5 h-5" />
          {stealth ? "Show screen" : "Stealth mode (black screen)"}
        </button>
      </main>

      <Nav />
    </div>
  );
}

export default function EmergencyPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-400">Loading…</div>}>
      <EmergencyContent />
    </Suspense>
  );
}
