"use client";

import Link from "next/link";
import { Shield, MapPin, Mic, Zap } from "lucide-react";
import { Nav } from "@/components/Nav";
import { PanicButton } from "@/components/PanicButton";

export default function Home() {
  return (
    <div className="min-h-screen pb-20">
      <header className="pt-safe pt-6 px-4 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-safe-teal/20 flex items-center justify-center">
            <Shield className="w-6 h-6 text-safe-teal-light" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-slate-100">SafeCircle</h1>
            <p className="text-sm text-slate-400">You’re in control</p>
          </div>
        </div>
      </header>

      <main className="px-4 max-w-md mx-auto">
        <section className="mt-8 flex flex-col items-center">
          <h2 className="text-slate-200 font-medium text-center mb-1">Send alert & your location</h2>
          <p className="text-slate-400 text-sm mb-4 text-center">In danger? Tap the red button below to send your live location to trusted contacts.</p>
          <PanicButton />
          <p className="mt-3 text-xs text-slate-500 text-center max-w-[260px]">This button sends an alert with your current GPS location. Allow location when the browser asks.</p>
        </section>

        <section className="mt-10 grid grid-cols-1 gap-3">
          <Link
            href="/contacts"
            className="flex items-center gap-4 p-4 rounded-2xl bg-slate-800/60 border border-slate-700/50 hover:border-safe-teal/50 transition-colors"
          >
            <div className="w-12 h-12 rounded-xl bg-safe-teal/20 flex items-center justify-center">
              <MapPin className="w-6 h-6 text-safe-teal-light" />
            </div>
            <div className="flex-1">
              <h2 className="font-medium text-slate-200">Trusted contacts</h2>
              <p className="text-sm text-slate-400">Add people who get your alerts</p>
            </div>
          </Link>
          <Link
            href="/settings"
            className="flex items-center gap-4 p-4 rounded-2xl bg-slate-800/60 border border-slate-700/50 hover:border-safe-teal/50 transition-colors"
          >
            <div className="w-12 h-12 rounded-xl bg-slate-700 flex items-center justify-center">
              <Mic className="w-6 h-6 text-slate-300" />
            </div>
            <div className="flex-1">
              <h2 className="font-medium text-slate-200">Trigger word & stealth</h2>
              <p className="text-sm text-slate-400">Set emergency phrase and stealth mode</p>
            </div>
          </Link>
          <Link
            href="/emergency"
            className="flex items-center gap-4 p-4 rounded-2xl bg-slate-800/60 border border-slate-700/50 hover:border-safe-coral/30 transition-colors"
          >
            <div className="w-12 h-12 rounded-xl bg-safe-coral/20 flex items-center justify-center">
              <Zap className="w-6 h-6 text-safe-coral" />
            </div>
            <div className="flex-1">
              <h2 className="font-medium text-slate-200">Emergency mode</h2>
              <p className="text-sm text-slate-400">Record & share evidence, stealth screen</p>
            </div>
          </Link>
        </section>
      </main>

      <Nav />
    </div>
  );
}
