"use client";

import { useEffect, useState } from "react";
import { Nav } from "@/components/Nav";
import { Mic, Moon, Save, Video, AudioLines, Heart } from "lucide-react";

export default function SettingsPage() {
  const [triggerWord, setTriggerWord] = useState("");
  const [stealthOn, setStealthOn] = useState(false);
  const [recordVoiceOnAlert, setRecordVoiceOnAlert] = useState(true);
  const [recordVideoOnAlert, setRecordVideoOnAlert] = useState(true);
  const [voiceDuration, setVoiceDuration] = useState(15);
  const [videoDuration, setVideoDuration] = useState(20);
  const [communityVolunteers, setCommunityVolunteers] = useState(false);
  const [volunteerRadiusKm, setVolunteerRadiusKm] = useState(3);
  const [volunteerMaxNotify, setVolunteerMaxNotify] = useState(3);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/settings");
        if (res.ok) {
          const data = await res.json();
          setTriggerWord(data.triggerWord ?? "");
          setStealthOn(data.stealthMode === "true");
          setRecordVoiceOnAlert(data.recordVoiceOnAlert !== "false");
          setRecordVideoOnAlert(data.recordVideoOnAlert !== "false");
          const vd = parseInt(data.voiceDuration, 10);
          const vid = parseInt(data.videoDuration, 10);
          if (!Number.isNaN(vd) && vd >= 5 && vd <= 60) setVoiceDuration(vd);
          if (!Number.isNaN(vid) && vid >= 5 && vid <= 60) setVideoDuration(vid);
          setCommunityVolunteers(data.communityVolunteersEnabled === "true");
          const vr = parseInt(data.volunteerNotifyRadiusKm, 10);
          const vm = parseInt(data.volunteerMaxNotify, 10);
          if (!Number.isNaN(vr) && vr >= 1 && vr <= 50) setVolunteerRadiusKm(vr); // default 2–3 km for nearby
          if (!Number.isNaN(vm) && vm >= 1 && vm <= 5) setVolunteerMaxNotify(vm);
        }
      } catch {
        // ignore
      }
    })();
  }, []);

  const save = async () => {
    try {
      await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "triggerWord", value: triggerWord }),
      });
      await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "stealthMode", value: String(stealthOn) }),
      });
      await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "recordVoiceOnAlert", value: String(recordVoiceOnAlert) }),
      });
      await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "recordVideoOnAlert", value: String(recordVideoOnAlert) }),
      });
      await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "voiceDuration", value: String(voiceDuration) }),
      });
      await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "videoDuration", value: String(videoDuration) }),
      });
      await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "communityVolunteersEnabled", value: String(communityVolunteers) }),
      });
      await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "volunteerNotifyRadiusKm", value: String(volunteerRadiusKm) }),
      });
      await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "volunteerMaxNotify", value: String(volunteerMaxNotify) }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen pb-20 bg-security-bg">
      <header className="pt-safe pt-6 px-4 pb-4 border-b border-security-border">
        <h1 className="text-xl font-semibold text-white">Settings</h1>
        <p className="text-sm text-security-muted mt-0.5">Trigger word & stealth mode</p>
      </header>

      <main className="px-4 max-w-md mx-auto">
        <div className="mt-6 space-y-6">
          <div className="p-4 rounded-xl bg-security-card border border-security-border">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-security-surface border border-security-border flex items-center justify-center">
                <Mic className="w-5 h-5 text-security-accent-light" />
              </div>
              <div>
                <h2 className="font-medium text-white">Emergency trigger word</h2>
                <p className="text-sm text-security-muted">Say this word to activate alert (e.g. Help, Bachao)</p>
              </div>
            </div>
            <input
              type="text"
              value={triggerWord}
              onChange={(e) => setTriggerWord(e.target.value)}
              placeholder="e.g. Help or Bachao"
              className="w-full px-4 py-2.5 rounded-lg bg-security-surface border border-security-border text-white placeholder-security-muted focus:outline-none focus:ring-2 focus:ring-security-accent/50"
            />
          </div>

          <div className="p-4 rounded-xl bg-security-card border border-security-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-security-surface border border-security-border flex items-center justify-center">
                  <Moon className="w-5 h-5 text-security-muted-light" />
                </div>
                <div>
                  <h2 className="font-medium text-white">Stealth mode</h2>
                  <p className="text-sm text-security-muted">Black screen after activation</p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={stealthOn}
                onClick={() => setStealthOn((v) => !v)}
                className={`relative w-12 h-7 rounded-full transition-colors ${stealthOn ? "bg-security-accent" : "bg-security-border"}`}
              >
                <span className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow ${stealthOn ? "left-6" : "left-1"}`} />
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-security-card border border-security-border">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-security-surface border border-security-border flex items-center justify-center">
                  <Heart className="w-5 h-5 text-security-accent-light" />
                </div>
                <div>
                  <h2 className="font-medium text-white">Community volunteers</h2>
                  <p className="text-sm text-security-muted">Notify nearby app users (2–3 km) when SOS is triggered — they get an in-app alert with vibration</p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={communityVolunteers}
                onClick={() => setCommunityVolunteers((v) => !v)}
                className={`relative w-12 h-7 rounded-full transition-colors flex-shrink-0 ${communityVolunteers ? "bg-security-accent" : "bg-security-border"}`}
              >
                <span className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow ${communityVolunteers ? "left-6" : "left-1"}`} />
              </button>
            </div>
            {communityVolunteers && (
              <div className="mt-3 flex flex-wrap gap-4 text-sm text-security-muted">
                <label>Radius (km, e.g. 2–3) <input type="number" min={1} max={50} value={volunteerRadiusKm} onChange={(e) => setVolunteerRadiusKm(Number(e.target.value) || 3)} className="w-14 ml-1 px-2 py-1 rounded bg-security-surface border border-security-border text-white text-center" /></label>
                <label>Max volunteers (1–5) <input type="number" min={1} max={5} value={volunteerMaxNotify} onChange={(e) => setVolunteerMaxNotify(Number(e.target.value) || 3)} className="w-12 ml-1 px-2 py-1 rounded bg-security-surface border border-security-border text-white text-center" /></label>
              </div>
            )}
          </div>

          <div className="p-4 rounded-xl bg-security-card border border-security-border">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-security-surface border border-security-panic/30 flex items-center justify-center">
                <AudioLines className="w-5 h-5 text-security-panic" />
              </div>
              <div>
                <h2 className="font-medium text-white">Record voice on alert</h2>
                <p className="text-sm text-security-muted">Auto-record voice after panic, then send to contacts</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                role="switch"
                aria-checked={recordVoiceOnAlert}
                onClick={() => setRecordVoiceOnAlert((v) => !v)}
                className={`relative w-12 h-7 rounded-full transition-colors ${recordVoiceOnAlert ? "bg-security-accent" : "bg-security-border"}`}
              >
                <span className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow ${recordVoiceOnAlert ? "left-6" : "left-1"}`} />
              </button>
              <label className="text-sm text-security-muted">
                Duration <input type="number" min={5} max={60} value={voiceDuration} onChange={(e) => setVoiceDuration(Number(e.target.value) || 15)} className="w-12 ml-1 px-1 py-0.5 rounded bg-security-surface border border-security-border text-white text-center" /> sec
              </label>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-security-card border border-security-border">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-security-surface border border-security-panic/30 flex items-center justify-center">
                <Video className="w-5 h-5 text-security-panic" />
              </div>
              <div>
                <h2 className="font-medium text-white">Record video on alert</h2>
                <p className="text-sm text-security-muted">Auto-record video after voice, then send to contacts</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                role="switch"
                aria-checked={recordVideoOnAlert}
                onClick={() => setRecordVideoOnAlert((v) => !v)}
                className={`relative w-12 h-7 rounded-full transition-colors ${recordVideoOnAlert ? "bg-security-accent" : "bg-security-border"}`}
              >
                <span className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow ${recordVideoOnAlert ? "left-6" : "left-1"}`} />
              </button>
              <label className="text-sm text-security-muted">
                Duration <input type="number" min={5} max={60} value={videoDuration} onChange={(e) => setVideoDuration(Number(e.target.value) || 20)} className="w-12 ml-1 px-1 py-0.5 rounded bg-security-surface border border-security-border text-white text-center" /> sec
              </label>
            </div>
          </div>

          <button
            type="button"
            onClick={save}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-security-accent text-white font-medium hover:bg-security-accent-light transition-colors"
          >
            <Save className="w-5 h-5" />
            {saved ? "Saved" : "Save settings"}
          </button>
        </div>
      </main>

      <Nav />
    </div>
  );
}
