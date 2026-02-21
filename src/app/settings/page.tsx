"use client";

import { useEffect, useState } from "react";
import { Nav } from "@/components/Nav";
import { Mic, Moon, Save } from "lucide-react";

export default function SettingsPage() {
  const [triggerWord, setTriggerWord] = useState("");
  const [stealthOn, setStealthOn] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/settings");
        if (res.ok) {
          const data = await res.json();
          setTriggerWord(data.triggerWord ?? "");
          setStealthOn(data.stealthMode === "true");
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
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen pb-20">
      <header className="pt-safe pt-6 px-4 pb-4 border-b border-slate-800">
        <h1 className="text-xl font-semibold text-slate-100">Settings</h1>
        <p className="text-sm text-slate-400 mt-0.5">Trigger word & stealth mode</p>
      </header>

      <main className="px-4 max-w-md mx-auto">
        <div className="mt-6 space-y-6">
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/50">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-safe-teal/20 flex items-center justify-center">
                <Mic className="w-5 h-5 text-safe-teal-light" />
              </div>
              <div>
                <h2 className="font-medium text-slate-200">Emergency trigger word</h2>
                <p className="text-sm text-slate-400">Say this word to activate alert (e.g. Help, Bachao)</p>
              </div>
            </div>
            <input
              type="text"
              value={triggerWord}
              onChange={(e) => setTriggerWord(e.target.value)}
              placeholder="e.g. Help or Bachao"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-600 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-safe-teal/50"
            />
          </div>

          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-700 flex items-center justify-center">
                  <Moon className="w-5 h-5 text-slate-300" />
                </div>
                <div>
                  <h2 className="font-medium text-slate-200">Stealth mode</h2>
                  <p className="text-sm text-slate-400">Black screen after activation</p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={stealthOn}
                onClick={() => setStealthOn((v) => !v)}
                className={`relative w-12 h-7 rounded-full transition-colors ${stealthOn ? "bg-safe-teal" : "bg-slate-600"}`}
              >
                <span
                  className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${stealthOn ? "left-6" : "left-1"}`}
                />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={save}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-safe-teal text-white font-medium hover:bg-safe-teal-light transition-colors"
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
