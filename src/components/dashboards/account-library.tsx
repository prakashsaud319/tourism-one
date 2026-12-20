"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface SavedRow { id: string; note: string | null; destination: { slug: string; name: string; district: string; province: string; verificationStatus: string } }
interface PlanRow { isPublic?: boolean; sharePath?: string | null; id: string; title: string; travellers: number; interests: string[]; itinerary: { days?: number; outline?: string[] } | null; aiProvider: string | null; destination: { slug: string; name: string } | null; updatedAt: string }

function useAccountList<T>(url: string) {
  const [rows, setRows] = useState<T[] | null>(null);
  const [message, setMessage] = useState("Loading...");
  const load = useCallback(async () => {
    try {
      const response = await fetch(url);
      const payload = await response.json();
      if (!response.ok) {
        setMessage(response.status === 401
          ? "Sign in to see account-saved items. Device-saved places still appear below where available."
          : payload.message ?? payload.error ?? "Could not load.");
        setRows([]);
        return;
      }
      setRows(payload.data ?? []);
      setMessage("");
    } catch {
      setMessage("Could not be reached.");
      setRows([]);
    }
  }, [url]);
  useEffect(() => { void load(); }, [load]);
  return { rows, message, setMessage, load };
}

export function AccountSavedPlaces() {
  const { rows, message } = useAccountList<SavedRow>("/api/saved");
  if (rows === null || message) return <p role="status" className="mb-6 rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message || "Loading..."}</p>;
  if (!rows.length) return null;
  return (
    <div className="mb-8">
      <h3 className="font-display text-2xl text-forest-900">Saved to your account</h3>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {rows.map((row) => (
          <Card key={row.id} className="p-5">
            <div className="flex items-center justify-between gap-2">
              <strong className="text-forest-900">{row.destination.name}</strong>
              <Badge tone={row.destination.verificationStatus === "VERIFIED" ? "green" : "clay"}>{row.destination.verificationStatus}</Badge>
            </div>
            <p className="mt-1 text-sm text-ink/60">{row.destination.district}, {row.destination.province}</p>
            {row.note && <p className="mt-2 text-sm text-ink/70">{row.note}</p>}
            <Link href={`/destinations/${row.destination.slug}`} className="mt-3 inline-block text-sm font-bold text-forest-700 hover:underline">Open destination</Link>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function SavedItineraries() {
  const { rows, message, setMessage, load } = useAccountList<PlanRow>("/api/trip-plans");
  const [busyId, setBusyId] = useState("");
  const [shareLinks, setShareLinks] = useState<Record<string, string>>({});
  async function toggleShare(plan: PlanRow) {
    setBusyId(plan.id);
    try {
      const response = await fetch(`/api/trip-plans/${plan.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ share: !plan.isPublic }),
      });
      const payload = await response.json();
      if (response.ok) {
        setMessage(payload.message);
        if (payload.data?.sharePath) {
          const url = `${window.location.origin}${payload.data.sharePath}`;
          setShareLinks((prev) => ({ ...prev, [plan.id]: url }));
          try { await navigator.clipboard.writeText(url); setMessage(`${payload.message} Link copied.`); } catch { /* link shown below */ }
        }
        await load();
      } else {
        setMessage(payload.message ?? payload.error ?? "Sharing could not be changed.");
      }
    } finally {
      setBusyId("");
    }
  }
  async function remove(id: string) {
    setBusyId(id);
    try {
      const response = await fetch(`/api/trip-plans/${id}`, { method: "DELETE" });
      if (response.ok) { setMessage("Itinerary deleted."); await load(); }
      else setMessage("Itinerary could not be deleted.");
    } finally {
      setBusyId("");
    }
  }
  return (
    <div className="space-y-4">
      {message && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>}
      {rows && rows.length === 0 && !message && (
        <p className="text-sm font-semibold text-ink/60">No saved itineraries yet. Generate one in the AI Trip Planner and choose "Save this itinerary".</p>
      )}
      {rows?.map((plan) => (
        <Card key={plan.id} className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-black text-forest-900">{plan.title}</h3>
              <p className="mt-1 text-xs font-bold uppercase tracking-wide text-ink/50">
                {plan.itinerary?.days ?? "-"} days · {plan.travellers} travellers · {plan.aiProvider === "gemini" ? "Gemini outline" : "Rule-based outline"}
                {plan.destination ? ` · ${plan.destination.name}` : ""}
              </p>
            </div>
            <span className="flex gap-2">
              <Button size="sm" variant="outline" disabled={busyId === plan.id} onClick={() => toggleShare(plan)}>
                {plan.isPublic ? "Stop sharing" : "Share link"}
              </Button>
              <Button size="sm" variant="ghost" disabled={busyId === plan.id} onClick={() => remove(plan.id)}>Delete</Button>
            </span>
          </div>
          {(shareLinks[plan.id] || plan.sharePath) && plan.isPublic && (
            <p className="mt-3 break-all rounded-xl bg-forest-50 p-3 text-sm font-semibold text-forest-900">
              {shareLinks[plan.id] ?? `${typeof window !== "undefined" ? window.location.origin : ""}${plan.sharePath}`}
            </p>
          )}
          {plan.interests.length > 0 && <p className="mt-3 text-sm text-ink/65">Interests: {plan.interests.join(", ")}</p>}
          <ol className="mt-4 space-y-2">
            {(plan.itinerary?.outline ?? []).map((item, index) => (
              <li key={index} className="rounded-xl border border-forest-900/10 p-3 text-sm leading-6">{item}</li>
            ))}
          </ol>
        </Card>
      ))}
      <Button asChild variant="outline"><Link href="/ai-trip-planner">Open trip planner</Link></Button>
    </div>
  );
}
