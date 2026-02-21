"use client";

import Link from "next/link";
import { Shield, Users, Settings, Zap } from "lucide-react";
import { Nav } from "@/components/Nav";
import { PanicButton } from "@/components/PanicButton";

export default function Home() {
  return (
    <div className="min-h-screen pb-20 bg-slate-950">
      <header className="pt-safe pt-6 px-5 pb-2">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-safe-teal/15 flex items-center justify-center">
            <Shield className="w-6 h-6 text-safe-teal-light" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-white tracking-tight">SafeCircle</h1>
            <p className="text-sm text-slate-500">You’re in control</p>
          </div>
        </div>
      </header>

      <main className="px-5 max-w-md mx-auto">
        <section className="mt-10 flex flex-col items-center text-center">
          <h2 className="text-lg font-medium text-slate-200 mb-1">One tap sends help</h2>
          <p className="text-slate-500 text-sm mb-6 max-w-[280px]">
            Alert sent to email and Telegram. Tap Send once on WhatsApp.
          </p>
          <PanicButton />
          <p className="mt-4 text-xs text-slate-600">Allow location when asked</p>
        </section>

        <section className="mt-12 space-y-2">
          <Link
            href="/contacts"
            className="flex items-center gap-4 p-4 rounded-2xl bg-slate-900/60 hover:bg-slate-800/60 transition-colors border border-slate-800/50"
          >
            <div className="w-11 h-11 rounded-xl bg-safe-teal/15 flex items-center justify-center">
              <Users className="w-5 h-5 text-safe-teal-light" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="font-medium text-slate-200">Trusted contacts</h3>
              <p className="text-sm text-slate-500">Who gets your alerts</p>
            </div>
          </Link>
          <Link
            href="/settings"
            className="flex items-center gap-4 p-4 rounded-2xl bg-slate-900/60 hover:bg-slate-800/60 transition-colors border border-slate-800/50"
          >
            <div className="w-11 h-11 rounded-xl bg-slate-800 flex items-center justify-center">
              <Settings className="w-5 h-5 text-slate-400" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="font-medium text-slate-200">Trigger word & stealth</h3>
              <p className="text-sm text-slate-500">Emergency phrase, black screen</p>
            </div>
          </Link>
          <Link
            href="/emergency"
            className="flex items-center gap-4 p-4 rounded-2xl bg-slate-900/60 hover:bg-slate-800/60 transition-colors border border-slate-800/50"
          >
            <div className="w-11 h-11 rounded-xl bg-safe-coral/15 flex items-center justify-center">
              <Zap className="w-5 h-5 text-safe-coral" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="font-medium text-slate-200">Emergency mode</h3>
              <p className="text-sm text-slate-500">Record evidence, stealth</p>
            </div>
          </Link>
        </section>
      </main>

      <Nav />
    </div>
  );
}
