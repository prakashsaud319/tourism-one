"use client";
import "leaflet/dist/leaflet.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Layers, MapPin, Store } from "lucide-react";
import { destinations } from "@/modules/destinations/data";
import { clusterPoints } from "@/modules/map/cluster";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface NearbyResult { slug: string; name: string; district: string; distanceKm: number; verificationStatus: string }
interface MapFeature {
  id: string; kind: "destination" | "business"; name: string; slug: string;
  category: string; district: string; latitude: number; longitude: number;
  verificationStatus: string; coordinateSource: string;
}

const BASEMAPS = {
  streets: {
    label: "Streets",
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 18,
  },
  terrain: {
    label: "Terrain",
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    attribution: "Map data: &copy; OpenStreetMap contributors, SRTM | Map style: &copy; OpenTopoMap (CC-BY-SA)",
    maxZoom: 17,
  },
  satellite: {
    label: "Satellite",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri, Maxar, Earthstar Geographics",
    maxZoom: 18,
  },
} as const;
type BasemapKey = keyof typeof BASEMAPS;

const fallbackFeatures: MapFeature[] = destinations.map((d) => ({
  id: d.id, kind: "destination", name: d.name, slug: d.slug, category: d.category,
  district: d.district, latitude: d.latitude, longitude: d.longitude,
  verificationStatus: d.verificationStatus, coordinateSource: "destination record",
}));

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
}

export function SmartMap() {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const leafletRef = useRef<typeof import("leaflet") | null>(null);
  const baseLayerRef = useRef<import("leaflet").TileLayer | null>(null);
  const overlayRef = useRef<import("leaflet").LayerGroup | null>(null);

  const [failed, setFailed] = useState(false);
  const [features, setFeatures] = useState<MapFeature[]>(fallbackFeatures);
  const [sourceNote, setSourceNote] = useState("");
  const [basemap, setBasemap] = useState<BasemapKey>("streets");
  const [showDestinations, setShowDestinations] = useState(true);
  const [showBusinesses, setShowBusinesses] = useState(true);
  const [category, setCategory] = useState("All");
  const [zoom, setZoom] = useState(7);

  const [radiusKm, setRadiusKm] = useState(150);
  const [manualLat, setManualLat] = useState("");
  const [manualLng, setManualLng] = useState("");
  const [nearby, setNearby] = useState<NearbyResult[] | null>(null);
  const [nearbyNote, setNearbyNote] = useState("");
  const [searching, setSearching] = useState(false);

  const categories = useMemo(
    () => ["All", ...new Set(features.filter((f) => f.kind === "destination").map((f) => f.category))],
    [features],
  );
  const visible = useMemo(
    () => features.filter((f) =>
      (f.kind === "destination" ? showDestinations && (category === "All" || f.category === category) : showBusinesses)),
    [features, showDestinations, showBusinesses, category],
  );
  const clusters = useMemo(() => clusterPoints(visible, zoom), [visible, zoom]);

  useEffect(() => {
    (async () => {
      try {
        const response = await fetch("/api/map/features");
        if (!response.ok) return;
        const payload = await response.json();
        const all = [...(payload.data?.destinations ?? []), ...(payload.data?.businesses ?? [])] as MapFeature[];
        if (all.length) setFeatures(all);
        if (payload.note) setSourceNote(payload.note);
      } catch { /* fallback destination markers stay */ }
    })();
  }, []);

  const drawMarkers = useCallback(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    if (!L || !map) return;
    overlayRef.current?.remove();
    const group = L.layerGroup();
    for (const cluster of clusters) {
      if (cluster.isCluster) {
        const count = cluster.points.length;
        const size = count >= 10 ? 48 : 40;
        const icon = L.divIcon({
          className: "",
          html: `<span style="display:grid;place-items:center;width:${size}px;height:${size}px;border-radius:999px;background:#123524;color:#fbf8f1;font-weight:900;font-size:14px;border:3px solid #fbf8f1;box-shadow:0 6px 18px rgba(0,0,0,.35)">${count}</span>`,
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
        });
        const names = cluster.points.slice(0, 6).map((p) => escapeHtml(p.name)).join("<br>");
        L.marker([cluster.latitude, cluster.longitude], { icon })
          .addTo(group)
          .bindPopup(`<strong>${count} places here</strong><br>${names}${count > 6 ? "<br>..." : ""}<br><em>Click the cluster to zoom in.</em>`)
          .on("click", () => map.flyTo([cluster.latitude, cluster.longitude], Math.min(map.getZoom() + 2, 14)));
      } else {
        const feature = cluster.points[0];
        const isBusiness = feature.kind === "business";
        const icon = L.divIcon({
          className: "",
          html: isBusiness
            ? '<span style="display:block;width:16px;height:16px;border-radius:5px;background:#315c46;border:3px solid #fbf8f1;box-shadow:0 4px 14px rgba(0,0,0,.3)"></span>'
            : '<span style="display:block;width:18px;height:18px;border-radius:999px;background:#c46a3d;border:3px solid #fbf8f1;box-shadow:0 4px 14px rgba(0,0,0,.3)"></span>',
          iconSize: [18, 18],
          iconAnchor: [9, 9],
        });
        const href = isBusiness ? "/local-connect" : `/destinations/${feature.slug}`;
        const linkLabel = isBusiness ? "Open Local Connect" : "Open destination";
        L.marker([feature.latitude, feature.longitude], { icon })
          .addTo(group)
          .bindPopup(
            `<strong>${escapeHtml(feature.name)}</strong><br>${escapeHtml(feature.category)} · ${escapeHtml(feature.district)}<br>` +
            `<span>${escapeHtml(feature.verificationStatus)} record · ${escapeHtml(feature.coordinateSource)}</span><br>` +
            `<a href="${href}">${linkLabel}</a>`,
          );
      }
    }
    group.addTo(map);
    overlayRef.current = group;
  }, [clusters]);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const L = await import("leaflet");
        if (cancelled || !ref.current || mapRef.current) return;
        leafletRef.current = L;
        const map = L.map(ref.current, { scrollWheelZoom: false }).setView([28.7, 82.2], 7);
        mapRef.current = map;
        const base = BASEMAPS.streets;
        baseLayerRef.current = L.tileLayer(base.url, { attribution: base.attribution, maxZoom: base.maxZoom }).addTo(map);
        map.on("zoomend moveend", () => setZoom(map.getZoom()));
        drawMarkers();
      } catch { setFailed(true); }
    }
    void init();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { drawMarkers(); }, [drawMarkers]);

  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    if (!L || !map) return;
    baseLayerRef.current?.remove();
    const base = BASEMAPS[basemap];
    baseLayerRef.current = L.tileLayer(base.url, { attribution: base.attribution, maxZoom: base.maxZoom }).addTo(map);
    baseLayerRef.current.bringToBack();
  }, [basemap]);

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

  return (
    <div>
      <div className="mb-4 rounded-xl2 border border-forest-900/12 bg-white p-4 shadow-card">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <span className="flex items-center gap-2 text-sm font-black text-forest-900"><Layers className="h-4 w-4 text-clay" /> Layers</span>
          <label className="flex items-center gap-2 text-sm font-semibold text-ink/75">
            <input type="checkbox" checked={showDestinations} onChange={(e) => setShowDestinations(e.target.checked)} className="h-4 w-4 accent-forest-700" />
            <span className="inline-block h-3 w-3 rounded-full bg-clay" /> Destinations
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold text-ink/75">
            <input type="checkbox" checked={showBusinesses} onChange={(e) => setShowBusinesses(e.target.checked)} className="h-4 w-4 accent-forest-700" />
            <span className="inline-block h-3 w-3 rounded-[4px] bg-moss" /> Local businesses
          </label>
          <span className="text-xs font-semibold text-ink/50">
            {visible.length} place(s) shown · {clusters.filter((c) => c.isCluster).length} cluster(s) at this zoom
          </span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-black uppercase tracking-wide text-ink/45">Basemap</span>
          {(Object.keys(BASEMAPS) as BasemapKey[]).map((key) => (
            <button
              key={key}
              onClick={() => setBasemap(key)}
              aria-pressed={basemap === key}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-black transition",
                basemap === key ? "border-forest-900 bg-forest-900 text-cream" : "border-forest-900/15 bg-white text-ink/65 hover:border-clay",
              )}
            >
              {BASEMAPS[key].label}
            </button>
          ))}
          <span className="ml-2 text-xs font-black uppercase tracking-wide text-ink/45">Category</span>
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-black transition",
                category === item ? "border-clay bg-clay text-white" : "border-forest-900/15 bg-white text-ink/65 hover:border-clay",
              )}
            >
              {item}
            </button>
          ))}
        </div>
        {sourceNote && <p className="mt-3 text-xs leading-5 text-ink/55">{sourceNote}</p>}
      </div>

      {failed
        ? <div className="rounded-xl2 border border-dashed border-forest-900/25 bg-white p-8 text-center">The map tiles could not load. Use the destination list below instead.</div>
        : <div ref={ref} className="h-[560px] overflow-hidden rounded-xl2 border border-forest-900/15 shadow-soft" aria-label="Interactive map of Nepal destinations and local businesses" />}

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
        {destinations.map((destination) => (
          <Link key={destination.id} href={`/destinations/${destination.slug}`} className="rounded-xl border border-forest-900/10 bg-white p-4 shadow-card hover:border-clay">
            <strong className="flex items-center gap-2 text-forest-900"><MapPin className="h-4 w-4 text-clay" />{destination.name}</strong>
            <span className="mt-1 block text-sm text-ink/60">{destination.latitude.toFixed(3)}, {destination.longitude.toFixed(3)} · {destination.verificationStatus}</span>
          </Link>
        ))}
        <Link href="/local-connect" className="rounded-xl border border-forest-900/10 bg-sand/60 p-4 shadow-card hover:border-clay">
          <strong className="flex items-center gap-2 text-forest-900"><Store className="h-4 w-4 text-moss" />Local businesses</strong>
          <span className="mt-1 block text-sm text-ink/60">Toggle the business layer above, or browse the directory.</span>
        </Link>
      </div>
    </div>
  );
}
