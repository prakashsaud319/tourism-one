"use client";
import Link from "next/link";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import { Bot, MapPin, Send, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { BUDGET_CATEGORIES } from "@/modules/ai/assistant-engine";

interface Recommendation {
  slug: string; name: string; district: string; province: string; summary: string;
  imageUrl: string; reasons: string[]; reliability: string; verificationStatus: string;
  latitude: number; longitude: number; bestSeason: string;
}
interface ItineraryDay { day: number; title: string; activities: string[]; note: string }
interface ChatResult {
  reply: string; provider: string; questions: string[];
  recommendations: Recommendation[];
  itinerary: { days: ItineraryDay[]; totalStraightLineKm: number; warnings: Array<{ message: string }>; note: string } | null;
  selectedSlugs: string[];
  preferences: Record<string, unknown>;
  reliabilityNote: string;
}

const EXAMPLES = [
  "Plan a 3-day trip to Khaptad",
  "Suggest destinations in Sudurpashchim within NPR 30000 budget",
  "Create a 5-day nature and cultural trip for 2 people",
  "Find destinations suitable for family travel",
  "Plan a trip with accessible facilities",
  "Suggest nearby attractions around Pokhara",
];

export function TravelAssistant() {
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; text: string }>>([
    { role: "assistant", text: "Where would you like to travel in Nepal? Tell me your budget, available days, interests, and starting location. I'll help you create a practical travel plan from real destination records — and I'll say clearly what is not yet verified." },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ChatResult | null>(null);
  const [preferences, setPreferences] = useState<Record<string, unknown> | undefined>(undefined);
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
  const [budgetItems, setBudgetItems] = useState<Array<{ category: string; label: string; minNpr: string; maxNpr: string }>>([]);
  const [budgetResult, setBudgetResult] = useState<{ knownMin: number; knownMax: number; perPersonMin: number; perPersonMax: number; unknownCategories: string[]; note: string } | null>(null);
  const [saveMessage, setSaveMessage] = useState("");
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<unknown>(null);

  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    setMessages((m) => [...m, { role: "user", text: message }]);
    setInput("");
    setBusy(true);
    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, preferences, selectedSlugs }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessages((m) => [...m, { role: "assistant", text: payload.error ?? "The assistant is unavailable right now. Your previous plan is unchanged." }]);
        return;
      }
      const data = payload.data as ChatResult;
      setResult(data);
      setPreferences(data.preferences);
      setSelectedSlugs(data.selectedSlugs);
      const followUp = data.questions.length ? `\n\nTo refine this: ${data.questions.join(" ")}` : "";
      setMessages((m) => [...m, { role: "assistant", text: `${data.reply}${followUp}\n\n(${data.provider})` }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", text: "Network problem — the assistant could not be reached. Nothing was changed." }]);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!result?.recommendations.length || !mapRef.current) return;
    let cancelled = false;
    (async () => {
      const L = await import("leaflet");
      if (cancelled || !mapRef.current) return;
      if (leafletMap.current) (leafletMap.current as { remove: () => void }).remove();
      const points = result.recommendations.filter((r) => selectedSlugs.includes(r.slug));
      const shown = points.length ? points : result.recommendations;
      const map = L.map(mapRef.current, { scrollWheelZoom: false });
      leafletMap.current = map;
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors", maxZoom: 18,
      }).addTo(map);
      const latLngs = shown.map((r) => [r.latitude, r.longitude] as [number, number]);
      shown.forEach((r, index) => {
        const icon = L.divIcon({
          className: "",
          html: `<span style="display:grid;place-items:center;width:26px;height:26px;border-radius:999px;background:#123524;color:#fbf8f1;font-weight:900;font-size:13px;border:2px solid #fbf8f1">${index + 1}</span>`,
          iconSize: [26, 26], iconAnchor: [13, 13],
        });
        L.marker([r.latitude, r.longitude], { icon }).addTo(map)
          .bindPopup(`<strong>${index + 1}. ${r.name}</strong><br>${r.district}, ${r.province}`);
      });
      if (latLngs.length > 1) {
        L.polyline(latLngs, { color: "#c46a3d", weight: 3, dashArray: "6 6" }).addTo(map);
        map.fitBounds(L.latLngBounds(latLngs).pad(0.15));
      } else {
        map.setView(latLngs[0], 9);
      }
    })();
    return () => { cancelled = true; };
  }, [result, selectedSlugs]);

  async function calculate() {
    const items = budgetItems
      .filter((i) => i.label && i.minNpr)
      .map((i) => ({
        category: i.category, label: i.label,
        minNpr: Number(i.minNpr), maxNpr: i.maxNpr ? Number(i.maxNpr) : undefined,
        source: "user-estimate" as const,
      }));
    const response = await fetch("/api/ai/budget/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        travellers: Number(preferences?.travellers ?? 1),
        days: Number(preferences?.days ?? 1),
        items,
      }),
    });
    const payload = await response.json().catch(() => ({}));
    if (response.ok) setBudgetResult(payload.data);
  }

  async function saveTrip() {
    if (!result?.itinerary) return;
    setSaveMessage("");
    const response = await fetch("/api/trip-plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        destinationSlug: selectedSlugs[0],
        title: `Trip: ${result.recommendations.filter((r) => selectedSlugs.includes(r.slug)).map((r) => r.name).join(" → ") || "Nepal"}`,
        days: Number(preferences?.days ?? result.itinerary.days.length),
        travellers: Number(preferences?.travellers ?? 1),
        interests: (preferences?.interests as string[]) ?? [],
        outline: result.itinerary.days.map((d) => `Day ${d.day}: ${d.title}`),
        source: "rule-based",
      }),
    }).catch(() => null);
    const payload = response ? await response.json().catch(() => ({})) : {};
    setSaveMessage(
      response?.ok
        ? "Saved to your account. Share it from your tourist dashboard."
        : payload.message ?? payload.error ?? "Sign in to save this trip to your account.",
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
      <div>
        <Card className="p-5">
          <div className="max-h-[480px] space-y-4 overflow-y-auto pr-1" aria-live="polite">
            {messages.map((message, index) => (
              <div key={index} className={message.role === "user" ? "flex justify-end" : "flex gap-3"}>
                {message.role === "assistant" && <Bot className="mt-1 h-5 w-5 shrink-0 text-clay" />}
                <p className={message.role === "user"
                  ? "max-w-[85%] whitespace-pre-wrap rounded-2xl bg-forest-900 px-4 py-3 leading-7 text-cream"
                  : "max-w-[90%] whitespace-pre-wrap rounded-2xl bg-sand/60 px-4 py-3 leading-7 text-ink/85"}>
                  {message.role === "user" && <User className="mb-1 h-4 w-4" />}
                  {message.text}
                </p>
              </div>
            ))}
            {busy && <p className="text-sm font-semibold text-ink/55">Searching real destination records...</p>}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {EXAMPLES.map((example) => (
              <button key={example} onClick={() => send(example)}
                className="rounded-full border border-forest-900/15 bg-white px-3 py-1.5 text-xs font-bold text-ink/70 hover:border-clay">
                {example}
              </button>
            ))}
          </div>
          <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); void send(input); }}>
            <Input value={input} onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. 4-day nature trip in Sudurpashchim from Mahendranagar, budget NPR 25000"
              aria-label="Message the travel assistant" maxLength={2000} />
            <Button type="submit" disabled={busy || !input.trim()}><Send className="h-4 w-4" /> Send</Button>
          </form>
          <p className="mt-3 text-xs leading-5 text-ink/55">
            Follow-ups work: “make it cheaper”, “add one more nature destination”, “remove the last destination”.
            The assistant only uses held records and labels their verification status.
          </p>
        </Card>

        {result && result.recommendations.length > 0 && (
          <div className="mt-6">
            <h2 className="font-display text-3xl text-forest-900">Recommended from real records</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {result.recommendations.map((rec) => (
                <Card key={rec.slug} className="overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={rec.imageUrl} alt={rec.name} loading="lazy" className="h-36 w-full object-cover" />
                  <div className="p-5">
                    <strong className="flex items-center gap-2 text-forest-900">
                      <MapPin className="h-4 w-4 text-clay" />{rec.name}
                    </strong>
                    <p className="mt-1 text-sm text-ink/60">{rec.district}, {rec.province} · {rec.reliability}</p>
                    <p className="mt-2 text-sm leading-6 text-ink/70">{rec.summary}</p>
                    <ul className="mt-3 space-y-1 text-sm font-semibold text-moss">
                      {rec.reasons.map((reason) => <li key={reason}>• {reason}</li>)}
                    </ul>
                    <p className="mt-3 text-xs text-ink/55">{rec.bestSeason}</p>
                    <Button asChild variant="outline" className="mt-4">
                      <Link href={`/destinations/${rec.slug}`}>Open destination</Link>
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-6">
        <Card className="p-5">
          <h2 className="font-display text-2xl text-forest-900">Trip map</h2>
          {result?.recommendations.length
            ? <div ref={mapRef} className="mt-4 h-72 overflow-hidden rounded-xl border border-forest-900/10" aria-label="Itinerary map" />
            : <p className="mt-3 text-sm leading-6 text-ink/60">Ask for a trip and the recommended stops appear here in sequence. Dashed lines are straight-line order only — use the Smart Map for road routes.</p>}
          <Button asChild variant="outline" className="mt-4"><Link href="/smart-map">Open Smart Map</Link></Button>
        </Card>

        {result?.itinerary && (
          <Card className="p-5">
            <h2 className="font-display text-2xl text-forest-900">Day-by-day itinerary</h2>
            <ol className="mt-4 space-y-4">
              {result.itinerary.days.map((day) => (
                <li key={day.day} className="border-l-4 border-clay pl-4">
                  <strong className="text-forest-900">Day {day.day}: {day.title}</strong>
                  <ul className="mt-1 space-y-1 text-sm text-ink/70">
                    {day.activities.map((activity) => <li key={activity}>• {activity}</li>)}
                  </ul>
                  <p className="mt-1 text-xs leading-5 text-ink/55">{day.note}</p>
                </li>
              ))}
            </ol>
            {result.itinerary.warnings.map((warning) => (
              <p key={warning.message} className="mt-3 rounded-xl bg-sand p-3 text-sm font-semibold text-[#6b5320]">{warning.message}</p>
            ))}
            <p className="mt-3 text-xs leading-5 text-ink/55">{result.itinerary.note}</p>
            <Button className="mt-4" onClick={saveTrip}>Save trip</Button>
            {saveMessage && <p role="status" className="mt-2 text-sm font-semibold text-ink/65">{saveMessage}</p>}
          </Card>
        )}

        <Card className="p-5">
          <h2 className="font-display text-2xl text-forest-900">Budget (your estimates)</h2>
          <p className="mt-2 text-sm leading-6 text-ink/60">
            No prices are held for destinations yet, so nothing is invented. Enter your own NPR estimates;
            they stay labelled as yours, and missing categories are shown as unknown.
          </p>
          <div className="mt-4 space-y-3">
            {budgetItems.map((item, index) => (
              <div key={index} className="grid grid-cols-2 gap-2">
                <select value={item.category} aria-label="Budget category"
                  onChange={(e) => setBudgetItems(budgetItems.map((b, i) => i === index ? { ...b, category: e.target.value } : b))}
                  className="h-11 rounded-xl border border-forest-900/15 bg-white px-2 text-sm font-semibold">
                  {BUDGET_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <Input value={item.label} placeholder="Label" aria-label="Budget label"
                  onChange={(e) => setBudgetItems(budgetItems.map((b, i) => i === index ? { ...b, label: e.target.value } : b))} />
                <Input value={item.minNpr} placeholder="Min NPR" inputMode="numeric" aria-label="Minimum NPR"
                  onChange={(e) => setBudgetItems(budgetItems.map((b, i) => i === index ? { ...b, minNpr: e.target.value } : b))} />
                <Input value={item.maxNpr} placeholder="Max NPR (optional)" inputMode="numeric" aria-label="Maximum NPR"
                  onChange={(e) => setBudgetItems(budgetItems.map((b, i) => i === index ? { ...b, maxNpr: e.target.value } : b))} />
              </div>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <Button variant="outline" onClick={() => setBudgetItems([...budgetItems, { category: "Transportation", label: "", minNpr: "", maxNpr: "" }])}>
              Add cost
            </Button>
            <Button onClick={calculate}>Calculate</Button>
          </div>
          {budgetResult && (
            <div className="mt-4 rounded-xl bg-sand/60 p-4 text-sm leading-6">
              <p><strong>Known total:</strong> NPR {budgetResult.knownMin.toLocaleString()} – {budgetResult.knownMax.toLocaleString()}</p>
              <p><strong>Per person:</strong> NPR {budgetResult.perPersonMin.toLocaleString()} – {budgetResult.perPersonMax.toLocaleString()}</p>
              <p className="mt-2 text-ink/65">{budgetResult.note}</p>
            </div>
          )}
          <div className="mt-4 grid gap-1">
            <Label>Currency</Label>
            <p className="text-sm font-semibold text-ink/60">NPR (Nepalese rupee)</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
