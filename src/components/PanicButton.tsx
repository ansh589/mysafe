"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";

export function PanicButton() {
  const router = useRouter();
  const [pressing, setPressing] = useState(false);

  const triggerAlert = useCallback(async () => {
    let lat: number | null = null;
    let lng: number | null = null;
    const address: string | null = null;
    try {
      if (typeof navigator !== "undefined" && navigator.geolocation) {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0,
          });
        });
        lat = pos.coords.latitude;
        lng = pos.coords.longitude;
      }
    } catch {
      // ignore
    }
    try {
      const res = await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lat, lng, address }),
      });
      if (res.ok) {
        router.push("/emergency?active=1");
      }
    } catch {
      router.push("/emergency?active=1");
    }
  }, [router]);

  const handlePress = useCallback(() => {
    setPressing(true);
    triggerAlert();
  }, [triggerAlert]);

  return (
    <button
      type="button"
      onClick={handlePress}
      onTouchStart={(e) => {
        e.preventDefault();
        handlePress();
      }}
      className={`
        w-32 h-32 rounded-full flex items-center justify-center
        bg-safe-coral text-white shadow-lg shadow-safe-coral/40
        transition-all duration-200 tap-highlight-none
        ${pressing ? "scale-95 opacity-90" : "hover:scale-105 active:scale-95"}
        animate-pulse-slow
      `}
      aria-label="Emergency — send alert to trusted contacts"
    >
      <AlertTriangle className="w-14 h-14" strokeWidth={2.5} />
    </button>
  );
}
