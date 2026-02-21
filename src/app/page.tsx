"use client";

import Link from "next/link";
import { Shield, Users, Settings, Zap } from "lucide-react";
import { Nav } from "@/components/Nav";
import { PanicButton } from "@/components/PanicButton";

export default function Home() {
  return (
    <div className="min-h-screen pb-20 bg-security-bg">
      <header className="pt-safe pt-6 px-5 pb-2 border-b border-security-border">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-security-card border border-security-border flex items-center justify-center">
            <Shield className="w-6 h-6 text-security-accent-light" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-white tracking-tight">SafeCircle</h1>
            <p className="text-sm text-security-muted">Security & emergency</p>
          </div>
        </div>
      </header>

      <main className="px-5 max-w-md mx-auto">
        <section className="mt-10 flex flex-col items-center text-center">
          <h2 className="text-lg font-medium text-white mb-1">One tap sends help</h2>
          <p className="text-security-muted text-sm mb-6 max-w-[280px]">
            Alert sent to email and Telegram. Tap Send once on WhatsApp.
          </p>
          <PanicButton />
          <p className="mt-4 text-xs text-security-muted">Allow location when asked</p>
        </section>

        <section className="mt-12 space-y-2">
          <Link
            href="/contacts"
            className="flex items-center gap-4 p-4 rounded-xl bg-security-card border border-security-border hover:border-security-border-light transition-colors"
          >
            <div className="w-11 h-11 rounded-lg bg-security-surface border border-security-border flex items-center justify-center">
              <Users className="w-5 h-5 text-security-accent-light" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="font-medium text-white">Trusted contacts</h3>
              <p className="text-sm text-security-muted">Who gets your alerts</p>
            </div>
          </Link>
          <Link
            href="/settings"
            className="flex items-center gap-4 p-4 rounded-xl bg-security-card border border-security-border hover:border-security-border-light transition-colors"
          >
            <div className="w-11 h-11 rounded-lg bg-security-surface border border-security-border flex items-center justify-center">
              <Settings className="w-5 h-5 text-security-muted-light" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="font-medium text-white">Trigger word & stealth</h3>
              <p className="text-sm text-security-muted">Emergency phrase, black screen</p>
            </div>
          </Link>
          <Link
            href="/emergency"
            className="flex items-center gap-4 p-4 rounded-xl bg-security-card border border-security-border hover:border-security-border-light transition-colors"
          >
            <div className="w-11 h-11 rounded-lg bg-security-surface border border-security-panic/30 flex items-center justify-center">
              <Zap className="w-5 h-5 text-security-panic" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="font-medium text-white">Emergency mode</h3>
              <p className="text-sm text-security-muted">Record evidence, stealth</p>
            </div>
          </Link>
        </section>
      </main>

      <Nav />
    </div>
  );
}
