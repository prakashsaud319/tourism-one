"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, Download, Wifi, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";

const KEY = "tourism-one-offline-destinations";

function readOfflineSaved(): string[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[]; } catch { return []; }
}

export function OfflineSaveButton({ slug, imageUrl }: { slug: string; imageUrl?: string }) {
  const [saved, setSaved] = useState(false);
  const [online, setOnline] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setSaved(readOfflineSaved().includes(slug));
    setOnline(navigator.onLine);
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, [slug]);

  async function saveOffline() {
    const urls = [`/destinations/${slug}`, "/discover", ...(imageUrl ? [imageUrl] : [])];
    try {
      if ("serviceWorker" in navigator) {
        const registration = await navigator.serviceWorker.ready;
        registration.active?.postMessage({ type: "CACHE_URLS", urls });
      }
      // Also warm the HTTP cache directly so it works before the worker controls the page.
      await Promise.allSettled(urls.map((url) => fetch(url, { cache: "reload" })));
      const next = [...new Set([...readOfflineSaved(), slug])];
      localStorage.setItem(KEY, JSON.stringify(next));
      setSaved(true);
      setMessage("Saved for offline. This destination page will open without a connection.");
    } catch {
      setMessage("Could not save for offline. Check your connection and try again.");
    }
  }

  return (
    <div className="grid gap-2">
      <Button variant={saved ? "accent" : "outline"} onClick={saveOffline} disabled={!online && !saved}>
        {saved ? <CheckCircle2 className="h-4 w-4" /> : <Download className="h-4 w-4" />}
        {saved ? "Available offline" : "Save for offline"}
      </Button>
      <p className="flex items-center gap-1.5 text-xs font-semibold text-ink/55">
        {online ? <Wifi className="h-3.5 w-3.5 text-forest-700" /> : <WifiOff className="h-3.5 w-3.5 text-clay" />}
        {online ? "Online" : "Offline - showing saved content"}
      </p>
      {message && <p role="status" className="text-xs font-semibold text-ink/65">{message}</p>}
    </div>
  );
}
