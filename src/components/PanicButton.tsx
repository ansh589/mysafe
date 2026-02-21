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
        w-36 h-36 rounded-full flex items-center justify-center select-none
        bg-safe-coral text-white
        shadow-[0_0_0_4px_rgba(244,63,94,0.15)] hover:shadow-[0_0_0_6px_rgba(244,63,94,0.25)]
        transition-all duration-200 active:scale-95
        ${pressing ? "scale-95 opacity-90" : "hover:scale-[1.02]"}
      `}
      aria-label="Emergency — send alert to trusted contacts"
    >
      <AlertTriangle className="w-16 h-16" strokeWidth={2.2} />
    </button>
  );
}
