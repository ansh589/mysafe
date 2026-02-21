"use client";

import { useEffect, useRef, useState } from "react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type GoogleMap = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type GoogleMarker = any;

type LiveLocationMapProps = {
  lat: number;
  lng: number;
  /** Location that was sent with the alert (shown as a second marker) */
  sentLocation?: { lat: number; lng: number } | null;
  /** Callback when location updates (e.g. from watchPosition) */
  onLocationUpdate?: (lat: number, lng: number) => void;
  /** If true, request continuous location updates and move marker */
  live?: boolean;
  className?: string;
};

export function LiveLocationMap({ lat, lng, sentLocation, onLocationUpdate, live = true, className = "" }: LiveLocationMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<GoogleMap | null>(null);
  const markerRef = useRef<GoogleMarker | null>(null);
  const sentMarkerRef = useRef<GoogleMarker | null>(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mapInitError, setMapInitError] = useState(false);

  const apiKey = typeof window !== "undefined" ? process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY : undefined;

  // Load Google Maps script
  useEffect(() => {
    if (!apiKey) {
      setError("Google Maps API key not set");
      return;
    }
    if (typeof window === "undefined" || (window as Window & { google?: { maps: unknown } }).google?.maps) {
      setScriptLoaded(true);
      return;
    }
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`;
    script.async = true;
    script.defer = true;
    script.onload = () => setScriptLoaded(true);
    script.onerror = () => setError("Failed to load Google Maps");
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [apiKey]);

  // Init map and markers when script is loaded
  useEffect(() => {
    const g = (window as Window & { google?: { maps: { Map: new (el: HTMLElement, o: object) => GoogleMap; Marker: new (o: object) => GoogleMarker; Animation: { DROP: unknown } } } }).google;
    if (!scriptLoaded || !containerRef.current || !g?.maps) return;

    setMapInitError(false);
    try {
      const position = { lat, lng };
      const map = new g.maps.Map(containerRef.current, {
        zoom: 16,
        center: position,
        mapTypeControl: true,
        fullscreenControl: true,
        zoomControl: true,
        streetViewControl: false,
        styles: [
          { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] },
          { featureType: "transit", elementType: "labels", stylers: [{ visibility: "off" }] },
        ],
      });
      const marker = new g.maps.Marker({
        position,
        map,
        title: "You are here (live)",
        animation: g.maps.Animation.DROP,
      });
      let sentMarker: GoogleMarker | null = null;
      if (sentLocation && (sentLocation.lat !== lat || sentLocation.lng !== lng)) {
        sentMarker = new g.maps.Marker({
          position: { lat: sentLocation.lat, lng: sentLocation.lng },
          map,
          title: "Location sent with alert",
          animation: g.maps.Animation.DROP,
          icon: "https://maps.google.com/mapfiles/ms/icons/red-dot.png",
        });
        sentMarkerRef.current = sentMarker;
      }

      mapRef.current = map;
      markerRef.current = marker;
      return () => {
        marker.setMap(null);
        if (sentMarker) sentMarker.setMap(null);
        mapRef.current = null;
        markerRef.current = null;
        sentMarkerRef.current = null;
      };
    } catch (err) {
      setMapInitError(true);
    }
  }, [scriptLoaded, lat, lng, sentLocation?.lat, sentLocation?.lng]);

  // Update marker position when lat/lng change (e.g. from watchPosition)
  useEffect(() => {
    if (!scriptLoaded || !markerRef.current || !mapRef.current) return;
    const pos = { lat, lng };
    markerRef.current.setPosition(pos);
    mapRef.current.panTo(pos);
  }, [scriptLoaded, lat, lng]);

  // Optional: live tracking via watchPosition
  useEffect(() => {
    if (!live || !onLocationUpdate || typeof navigator === "undefined" || !navigator.geolocation) return;
    const id = navigator.geolocation.watchPosition(
      (p) => onLocationUpdate(p.coords.latitude, p.coords.longitude),
      () => {},
      { enableHighAccuracy: true, maximumAge: 5000 }
    );
    return () => navigator.geolocation.clearWatch(id);
  }, [live, onLocationUpdate]);

  const mapsLink = `https://www.google.com/maps?q=${lat},${lng}`;
  const fallbackBlock = (
    <div className={`rounded-xl bg-slate-800/60 border border-slate-700 p-4 ${className}`}>
      <p className="text-slate-400 text-sm mb-2">Map could not be loaded. You can still open your location in Google Maps.</p>
      <a
        href={mapsLink}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-lg bg-safe-teal/20 text-safe-teal-light font-medium px-4 py-2 text-sm hover:bg-safe-teal/30"
      >
        Open in Google Maps
      </a>
    </div>
  );

  if (error) {
    return (
      <div className={`rounded-xl bg-slate-800/60 border border-slate-700 p-4 text-slate-400 text-sm ${className}`}>
        <p className="mb-2">{error}. Add <code className="text-slate-300">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> to .env.local and enable Maps JavaScript API.</p>
        <a href={mapsLink} target="_blank" rel="noopener noreferrer" className="text-safe-teal-light hover:underline">Open location in Google Maps →</a>
      </div>
    );
  }

  if (mapInitError) return fallbackBlock;

  if (!scriptLoaded) {
    return (
      <div className={`rounded-xl bg-slate-800/60 border border-slate-700 flex items-center justify-center min-h-[200px] text-slate-400 ${className}`}>
        Loading map…
      </div>
    );
  }

  return (
    <div>
      <div ref={containerRef} className={`w-full h-[220px] rounded-xl overflow-hidden border border-slate-700 ${className}`} />
      <a
        href={mapsLink}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 block text-center text-safe-teal-light text-sm hover:underline"
      >
        Open in Google Maps
      </a>
    </div>
  );
}
