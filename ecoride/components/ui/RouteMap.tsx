"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin, Loader2 } from "lucide-react";

interface Location {
  name: string;
  coordinates?: [number, number]; // [lng, lat] — optional, will geocode by name if absent
}

interface RouteMapProps {
  origin: Location;
  destination: Location;
  height?: string;
  className?: string;
}

const TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";

/** Geocode a place name to [lng, lat] via Mapbox Geocoding API */
async function geocode(name: string): Promise<[number, number] | null> {
  if (!TOKEN) return null;
  try {
    const res = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(name)}.json` +
        `?country=in&types=place,locality,region&limit=1&access_token=${TOKEN}`
    );
    const data = await res.json();
    const center = data?.features?.[0]?.center;
    return center ? [center[0], center[1]] : null;
  } catch {
    return null;
  }
}

export function RouteMap({ origin, destination, height = "320px", className = "" }: RouteMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    if (!TOKEN) {
      setStatus("error");
      return;
    }

    let cancelled = false;

    async function init() {
      // Resolve coordinates — use provided if available, otherwise geocode
      const [originCoords, destCoords] = await Promise.all([
        origin.coordinates ? Promise.resolve(origin.coordinates) : geocode(origin.name),
        destination.coordinates ? Promise.resolve(destination.coordinates) : geocode(destination.name),
      ]);

      if (cancelled || !mapContainerRef.current) return;

      if (!originCoords || !destCoords) {
        setStatus("error");
        return;
      }

      // Dynamically import mapbox-gl (heavyweight, client-only)
      const mapboxgl = (await import("mapbox-gl")).default;
      if (cancelled) return;

      mapboxgl.accessToken = TOKEN;

      // --- Custom dark eco map style ---
      const map = new mapboxgl.Map({
        container: mapContainerRef.current!,
        style: {
          version: 8,
          name: "EcoRide Dark",
          sources: {
            "osm-tiles": {
              type: "raster",
              tiles: [
                "https://cartodb-basemaps-a.global.ssl.fastly.net/dark_all/{z}/{x}/{y}.png",
              ],
              tileSize: 256,
              attribution: "© OpenStreetMap © CARTO",
            },
          } as any,
          layers: [
            {
              id: "background",
              type: "raster",
              source: "osm-tiles",
              paint: { "raster-opacity": 1 },
            },
          ],
        },
        center: [
          (originCoords[0] + destCoords[0]) / 2,
          (originCoords[1] + destCoords[1]) / 2,
        ],
        zoom: 5,
        attributionControl: false,
        interactive: true,
      });

      mapRef.current = map;

      map.on("load", async () => {
        if (cancelled) return;

        // Draw route line via Directions API
        try {
          const dirRes = await fetch(
            `https://api.mapbox.com/directions/v5/mapbox/driving/` +
              `${originCoords[0]},${originCoords[1]};${destCoords[0]},${destCoords[1]}` +
              `?geometries=geojson&overview=full&access_token=${TOKEN}`
          );
          const dirData = await dirRes.json();
          const routeGeometry = dirData?.routes?.[0]?.geometry;

          if (routeGeometry && !cancelled) {
            map.addSource("route", {
              type: "geojson",
              data: { type: "Feature", properties: {}, geometry: routeGeometry },
            });

            // Outer glow
            map.addLayer({
              id: "route-glow",
              type: "line",
              source: "route",
              layout: { "line-join": "round", "line-cap": "round" },
              paint: {
                "line-color": "#22c55e",
                "line-width": 10,
                "line-opacity": 0.25,
                "line-blur": 4,
              },
            });

            // Main line
            map.addLayer({
              id: "route-line",
              type: "line",
              source: "route",
              layout: { "line-join": "round", "line-cap": "round" },
              paint: {
                "line-color": "#16a34a",
                "line-width": 4,
                "line-opacity": 0.95,
              },
            });

            // Fit bounds to route
            const coords = routeGeometry.coordinates as [number, number][];
            const bounds = coords.reduce(
              (b: any, c) => b.extend(c),
              new mapboxgl.LngLatBounds(coords[0], coords[0])
            );
            map.fitBounds(bounds, { padding: 60, maxZoom: 10, duration: 1200 });
          }
        } catch {
          // Route draw failed — map still shows, just no line
        }

        if (cancelled) return;

        // Origin marker (green)
        const originEl = document.createElement("div");
        originEl.style.cssText =
          "width:14px;height:14px;border-radius:50%;background:#16a34a;border:3px solid #fff;box-shadow:0 0 0 3px rgba(22,163,74,0.4)";
        new mapboxgl.Marker({ element: originEl })
          .setLngLat(originCoords)
          .setPopup(new mapboxgl.Popup({ offset: 12 }).setText(origin.name))
          .addTo(map);

        // Destination marker (amber)
        const destEl = document.createElement("div");
        destEl.style.cssText =
          "width:14px;height:14px;border-radius:50%;background:#f59e0b;border:3px solid #fff;box-shadow:0 0 0 3px rgba(245,158,11,0.4)";
        new mapboxgl.Marker({ element: destEl })
          .setLngLat(destCoords)
          .setPopup(new mapboxgl.Popup({ offset: 12 }).setText(destination.name))
          .addTo(map);

        setStatus("ready");
      });

      map.on("error", () => {
        if (!cancelled) setStatus("error");
      });
    }

    init();

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [origin.name, destination.name]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={`relative overflow-hidden rounded-3xl ${className}`} style={{ height }}>
      {/* Map canvas */}
      <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" />

      {/* Loading overlay */}
      {status === "loading" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#1a1a2e]">
          <Loader2 className="w-8 h-8 text-green-500 animate-spin mb-3" />
          <span className="text-sm text-gray-400">Loading map…</span>
        </div>
      )}

      {/* Error fallback — still useful, shows a nice card not a world photo */}
      {status === "error" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-surface-low gap-3">
          <div className="flex items-center gap-2 text-text-secondary text-sm font-medium">
            <MapPin className="w-5 h-5 text-brand-primary" />
            {origin.name}
          </div>
          <div className="w-0.5 h-10 bg-brand-primary/30" />
          <div className="flex items-center gap-2 text-text-secondary text-sm font-medium">
            <MapPin className="w-5 h-5 text-amber-500" />
            {destination.name}
          </div>
        </div>
      )}

      {/* Legend overlay — only when map is ready */}
      {status === "ready" && (
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <div className="bg-black/60 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
            {origin.name}
          </div>
          <div className="bg-black/60 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
            {destination.name}
          </div>
        </div>
      )}
    </div>
  );
}
