"use client";
import { useMemo, useState } from "react";
import { CalendarDays, Sparkles, Users } from "lucide-react";
import { destinations, getDestination } from "@/modules/destinations/data";
import { tripPlanSchema } from "@/schemas/forms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
export function TripPlanner() {
  const [result, setResult] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(destinations[0].slug);
  const destination = useMemo(() => getDestination(selected) ?? destinations[0], [selected]);
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const parsed = tripPlanSchema.safeParse({ destinationSlug: selected, days: form.get("days"), travellers: form.get("travellers"), interests: form.get("interests") });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check the planner details."); return; }
    setError("");
    const days = parsed.data.days;
    const outline = Array.from({ length: days }, (_, index) => {
      if (index === 0) return `Day 1: Arrive, confirm local transport and conditions, then orient around ${destination.name}.`;
      if (index === days - 1 && days > 1) return `Day ${days}: Leave buffer time for weather or road changes, settle local payments, and depart responsibly.`;
      const experience = destination.experiences[(index - 1) % destination.experiences.length];
      return `Day ${index + 1}: Focus on ${experience.toLowerCase()}, with a local guide or community-approved host where available.`;
    });
    if (parsed.data.interests) outline.push(`Interest note: prioritise “${parsed.data.interests}” when verified listings become available.`);
    setResult(outline);
  }
  return (
    <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
      <Card className="h-fit p-6 sm:p-8">
        <Badge tone="clay">Gemini not connected</Badge>
        <h2 className="mt-4 font-display text-3xl text-forest-900">Build a trip outline</h2>
        <p className="mt-2 text-sm leading-6 text-ink/65">Phase 1 uses transparent rules and sample destination data. It does not claim live availability, prices or AI generation.</p>
        <form onSubmit={submit} className="mt-6 grid gap-5">
          <div className="grid gap-2"><Label htmlFor="destination">Destination</Label><select id="destination" value={selected} onChange={(e) => setSelected(e.target.value)} className="h-11 rounded-xl border border-forest-900/15 bg-white px-4 text-sm font-semibold">{destinations.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}</select></div>
          <div className="grid grid-cols-2 gap-4"><div className="grid gap-2"><Label htmlFor="days">Days</Label><Input id="days" name="days" type="number" min="1" max="30" defaultValue="3" required /></div><div className="grid gap-2"><Label htmlFor="travellers">Travellers</Label><Input id="travellers" name="travellers" type="number" min="1" max="50" defaultValue="2" required /></div></div>
          <div className="grid gap-2"><Label htmlFor="interests">Interests</Label><Input id="interests" name="interests" placeholder="Culture, nature, accessibility..." /></div>
          {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</p>}
          <Button type="submit" size="lg"><Sparkles className="h-4 w-4" /> Generate outline</Button>
        </form>
      </Card>
      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-display text-3xl text-forest-900">{destination.name}</h2><p className="mt-1 text-sm text-ink/60">{destination.district} · {destination.province}</p></div><Badge tone="sand">Sample destination data</Badge></div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2"><p className="flex gap-2 rounded-xl bg-forest-50 p-4 text-sm leading-6"><CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-forest-700" />{destination.bestSeason}</p><p className="flex gap-2 rounded-xl bg-sand p-4 text-sm leading-6"><Users className="mt-0.5 h-5 w-5 shrink-0 text-clay" />{destination.accessNote}</p></div>
        {result.length ? <ol className="mt-6 space-y-3">{result.map((item) => <li key={item} className="rounded-xl border border-forest-900/10 p-4 text-sm leading-6">{item}</li>)}</ol> : <div className="mt-6 rounded-xl border border-dashed border-forest-900/25 p-8 text-center text-sm leading-6 text-ink/65">Choose a destination and generate an outline. Always verify transport, weather, permits and opening arrangements with current local sources.</div>}
      </Card>
    </div>
  );
}
