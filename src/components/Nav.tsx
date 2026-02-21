"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, Users, Settings, History } from "lucide-react";

const navItems = [
  { href: "/", label: "Home", icon: Shield },
  { href: "/contacts", label: "Contacts", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/alerts", label: "Alerts", icon: History },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-800 bg-slate-900/95 backdrop-blur safe-area-inset-bottom">
      <div className="flex items-center justify-around h-16 pb-safe-bottom max-w-lg mx-auto px-2">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center justify-center gap-0.5 min-w-[64px] py-2 rounded-lg transition-colors tap-highlight-none ${
                active ? "text-safe-teal-light" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Icon className="w-6 h-6" strokeWidth={2} />
              <span className="text-xs font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
