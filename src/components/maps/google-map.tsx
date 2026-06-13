"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { loadGoogleMaps } from "@/lib/google-maps/loader";

type GoogleMapProps = {
  latitude?: number | null;
  longitude?: number | null;
  label?: string;
  height?: string;
};

export function GoogleMap({
  latitude,
  longitude,
  label,
  height = "320px",
}: GoogleMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<unknown>(null);
  const markerRef = useRef<unknown>(null);
  const [error, setError] = useState<string | null>(null);
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  useEffect(() => {
    if (!apiKey || latitude == null || longitude == null || !mapRef.current) {
      return;
    }

    loadGoogleMaps(apiKey, [])
      .then(() => {
        if (!mapRef.current || !window.google?.maps) return;

        const center = { lat: latitude, lng: longitude };

        if (!mapInstanceRef.current) {
          mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
            center,
            zoom: 15,
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: true,
          });
        } else {
          (mapInstanceRef.current as { setCenter: (c: typeof center) => void }).setCenter(
            center
          );
        }

        if (markerRef.current) {
          (markerRef.current as { setMap: (map: null) => void }).setMap(null);
        }

        markerRef.current = new window.google.maps.Marker({
          position: center,
          map: mapInstanceRef.current,
          title: label,
        });
      })
      .catch(() => setError("Failed to load Google Maps"));
  }, [apiKey, latitude, longitude, label]);

  if (!apiKey) {
    return (
      <div
        className="flex items-center justify-center border border-dashed border-border bg-muted/30 text-sm text-muted-foreground"
        style={{ height }}
      >
        <MapPin className="mr-2 h-4 w-4" />
        Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to enable maps
      </div>
    );
  }

  if (latitude == null || longitude == null) {
    return (
      <div
        className="flex items-center justify-center border border-dashed border-border bg-muted/30 text-sm text-muted-foreground"
        style={{ height }}
      >
        <MapPin className="mr-2 h-4 w-4" />
        Select an address to view the map
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="flex items-center justify-center border border-destructive/30 bg-destructive/5 text-sm text-destructive"
        style={{ height }}
      >
        {error}
      </div>
    );
  }

  return (
    <div ref={mapRef} className="w-full border border-border" style={{ height }} />
  );
}
