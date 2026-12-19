"use client";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { destinations } from "@/modules/destinations/data";
export function SmartMap() {
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let cancelled = false;
    async function init() {
      try {
        const L = await import("leaflet");
        if (cancelled || !ref.current) return;
        map = L.map(ref.current, { scrollWheelZoom: false }).setView([28.7, 82.2], 7);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; OpenStreetMap contributors", maxZoom: 18 }).addTo(map);
        destinations.forEach((destination) => {
          const icon = L.divIcon({ className: "", html: '<span style="display:block;width:18px;height:18px;border-radius:999px;background:#c46a3d;border:3px solid #fbf8f1;box-shadow:0 4px 14px rgba(0,0,0,.3)"></span>', iconSize: [18, 18], iconAnchor: [9, 9] });
          L.marker([destination.latitude, destination.longitude], { icon }).addTo(map!).bindPopup(`<strong>${destination.name}</strong><br>${destination.district}<br><a href="/destinations/${destination.slug}">Open destination</a>`);
        });
      } catch { setFailed(true); }
    }
    void init();
    return () => { cancelled = true; map?.remove(); };
  }, []);
  return (
    <div>
      {failed ? <div className="rounded-xl2 border border-dashed border-forest-900/25 bg-white p-8 text-center">The map tiles could not load. Use the destination list below instead.</div> : <div ref={ref} className="h-[560px] overflow-hidden rounded-xl2 border border-forest-900/15 shadow-soft" aria-label="Interactive map of sample Nepal destinations" />}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {destinations.map((destination) => <Link key={destination.id} href={`/destinations/${destination.slug}`} className="rounded-xl border border-forest-900/10 bg-white p-4 shadow-card hover:border-clay"><strong className="text-forest-900">{destination.name}</strong><span className="mt-1 block text-sm text-ink/60">{destination.latitude.toFixed(3)}, {destination.longitude.toFixed(3)} · {destination.verificationStatus}</span></Link>)}
      </div>
    </div>
  );
}
