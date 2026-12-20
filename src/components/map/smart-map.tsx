"use client";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { destinations } from "@/modules/destinations/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface NearbyResult { slug: string; name: string; district: string; distanceKm: number; verificationStatus: string }
export function SmartMap() {
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [radiusKm, setRadiusKm] = useState(150);
  const [manualLat, setManualLat] = useState("");
  const [manualLng, setManualLng] = useState("");
  const [nearby, setNearby] = useState<NearbyResult[] | null>(null);
  const [nearbyNote, setNearbyNote] = useState("");
  const [searching, setSearching] = useState(false);

  async function runNearby(lat: number, lng: number) {
    setSearching(true);
    try {
      const response = await fetch(`/api/destinations/nearby?lat=${lat}&lng=${lng}&radiusKm=${radiusKm}`);
      const payload = await response.json();
      if (!response.ok) { setNearbyNote(payload.error ?? "Nearby search failed."); setNearby([]); return; }
      setNearby(payload.data);
      setNearbyNote(payload.data.length
        ? `${payload.data.length} destination(s) within ${radiusKm} km, nearest first. ${payload.note}`
        : `No destinations within ${radiusKm} km of that point. Try a larger radius.`);
    } catch {
      setNearbyNote("Nearby search could not be reached.");
    } finally {
      setSearching(false);
    }
  }

  function nearMe() {
    if (!navigator.geolocation) { setNearbyNote("This browser does not support location. Enter coordinates manually."); return; }
    setNearbyNote("Waiting for your location...");
    navigator.geolocation.getCurrentPosition(
      (pos) => void runNearby(pos.coords.latitude, pos.coords.longitude),
      () => setNearbyNote("Location was not shared. Enter coordinates manually instead."),
      { timeout: 10000 },
    );
  }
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
      <div className="mt-6 rounded-xl2 border border-forest-900/12 bg-white p-5 shadow-card">
        <h2 className="font-display text-2xl text-forest-900">Nearby destinations</h2>
        <p className="mt-1 text-sm text-ink/60">Find destinations within a radius of your location, or any coordinates. Distances are straight-line, nearest first.</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button onClick={nearMe} disabled={searching}>{searching ? "Searching..." : "Near me"}</Button>
          <label className="flex items-center gap-2 text-sm font-semibold text-ink/70">
            Radius
            <select value={radiusKm} onChange={(e) => setRadiusKm(Number(e.target.value))} className="h-11 rounded-xl border border-forest-900/15 bg-white px-3 text-sm font-semibold" aria-label="Radius in kilometres">
              {[50, 100, 150, 250, 500].map((r) => <option key={r} value={r}>{r} km</option>)}
            </select>
          </label>
          <Input value={manualLat} onChange={(e) => setManualLat(e.target.value)} placeholder="Latitude e.g. 28.96" className="w-40" inputMode="decimal" aria-label="Latitude" />
          <Input value={manualLng} onChange={(e) => setManualLng(e.target.value)} placeholder="Longitude e.g. 80.18" className="w-44" inputMode="decimal" aria-label="Longitude" />
          <Button variant="outline" disabled={searching || !manualLat || !manualLng}
            onClick={() => runNearby(Number(manualLat), Number(manualLng))}>Search coordinates</Button>
        </div>
        {nearbyNote && <p role="status" className="mt-4 text-sm font-semibold text-ink/65">{nearbyNote}</p>}
        {nearby && nearby.length > 0 && (
          <ul className="mt-4 space-y-2">
            {nearby.map((item) => (
              <li key={item.slug}>
                <Link href={`/destinations/${item.slug}`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-forest-900/10 px-4 py-3 hover:border-clay">
                  <span><strong className="text-forest-900">{item.name}</strong> <span className="text-sm text-ink/55">· {item.district} · {item.verificationStatus}</span></span>
                  <span className="text-sm font-black text-clay">{item.distanceKm} km</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {destinations.map((destination) => <Link key={destination.id} href={`/destinations/${destination.slug}`} className="rounded-xl border border-forest-900/10 bg-white p-4 shadow-card hover:border-clay"><strong className="text-forest-900">{destination.name}</strong><span className="mt-1 block text-sm text-ink/60">{destination.latitude.toFixed(3)}, {destination.longitude.toFixed(3)} · {destination.verificationStatus}</span></Link>)}
      </div>
    </div>
  );
}
