"use client";

import { useEffect, useState } from "react";
import { Nav } from "@/components/Nav";
import { MapPin, Calendar } from "lucide-react";

type Alert = {
  id: string;
  lat: number | null;
  lng: number | null;
  address: string | null;
  triggeredAt: string;
  resolvedAt: string | null;
};

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/alerts");
        if (res.ok) setAlerts(await res.json());
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="min-h-screen pb-20 bg-security-bg">
      <header className="pt-safe pt-6 px-4 pb-4 border-b border-security-border">
        <h1 className="text-xl font-semibold text-white">Alert history</h1>
        <p className="text-sm text-security-muted mt-0.5">Past emergency alerts</p>
      </header>

      <main className="px-4 max-w-md mx-auto">
        {loading ? (
          <p className="text-security-muted text-sm mt-6">Loading…</p>
        ) : alerts.length === 0 ? (
          <p className="text-security-muted text-sm mt-6">No alerts yet.</p>
        ) : (
          <ul className="mt-6 space-y-3">
            {alerts.map((a) => (
              <li
                key={a.id}
                className="p-4 rounded-xl bg-security-card border border-security-border flex gap-3"
              >
                <div className="w-10 h-10 rounded-full bg-security-panic/20 border border-security-panic/40 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-security-panic" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 text-security-muted text-sm">
                    <Calendar className="w-4 h-4 shrink-0" />
                    {new Date(a.triggeredAt).toLocaleString()}
                  </div>
                  <div className="mt-2 text-security-muted-light text-sm">
                    {a.lat != null && a.lng != null ? (
                      <>
                        <span className="font-medium text-white">Location: </span>
                        {a.lat.toFixed(5)}, {a.lng.toFixed(5)}
                        {" · "}
                        <a
                          href={`https://www.google.com/maps?q=${a.lat},${a.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-security-accent-light hover:underline"
                        >
                          View on map
                        </a>
                      </>
                    ) : (
                      <span className="text-security-muted">Location not available (allow location when sending alert)</span>
                    )}
                  </div>
                  {a.address && <p className="text-security-muted text-sm mt-1 truncate">{a.address}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>

      <Nav />
    </div>
  );
}
