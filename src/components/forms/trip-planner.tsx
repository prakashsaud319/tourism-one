"use client";
import { useMemo, useState } from "react";
import { useLocale } from "@/i18n/locale-provider";
import { AlertTriangle, CalendarDays, Info, Sparkles, Users } from "lucide-react";
import { destinations, getDestination } from "@/modules/destinations/data";
import { tripPlanSchema } from "@/schemas/forms";
import { checkItinerary } from "@/modules/trip-planner/constraints";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
export function TripPlanner() {
  const { t } = useLocale();
  const [result, setResult] = useState<string[]>([]);
  const [planNote, setPlanNote] = useState("");
  const [planSource, setPlanSource] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(destinations[0].slug);
  const [lastRequest, setLastRequest] = useState<{ days: number; travellers: number; interests: string } | null>(null);
  const [saveMessage, setSaveMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [daysInput, setDaysInput] = useState(3);
  const [travellersInput, setTravellersInput] = useState(2);
  const [startMonth, setStartMonth] = useState(0);
  const destination = useMemo(() => getDestination(selected) ?? destinations[0], [selected]);
  const warnings = useMemo(
    () => checkItinerary({ destination, days: daysInput || 1, travellers: travellersInput || 1, startMonth: startMonth || undefined }),
    [destination, daysInput, travellersInput, startMonth],
  );
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const parsed = tripPlanSchema.safeParse({ destinationSlug: selected, days: form.get("days"), travellers: form.get("travellers"), interests: form.get("interests") });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check the planner details."); return; }
    setError(""); setBusy(true);
    try {
      const response = await fetch("/api/trip-plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      const payload = (await response.json()) as { data?: { outline: string[]; source: string; note: string }; error?: string };
      if (!response.ok || !payload.data) throw new Error(payload.error ?? "Planner request failed");
      setResult(payload.data.outline);
      setLastRequest({ days: parsed.data.days, travellers: parsed.data.travellers, interests: parsed.data.interests ?? "" });
      setSaveMessage("");
      setPlanSource(payload.data.source === "gemini" ? "Gemini outline" : "Rule-based outline");
      setPlanNote(payload.data.note);
    } catch {
      setError("The planner service could not be reached. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }
  async function saveItinerary() {
    if (!result.length || !lastRequest) return;
    setSaving(true);
    try {
      const response = await fetch("/api/trip-plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${destination.name} - ${lastRequest.days} day outline`,
          destinationSlug: destination.slug,
          days: lastRequest.days,
          travellers: lastRequest.travellers,
          interests: lastRequest.interests.split(",").map((item) => item.trim()).filter(Boolean),
          outline: result,
          source: planSource === "Gemini outline" ? "gemini" : "rule-based",
        }),
      });
      const payload = await response.json();
      if (response.ok) setSaveMessage("Itinerary saved to your account. Find it in Tourist workspace > Trip planning.");
      else if (response.status === 401) setSaveMessage("Sign in to save this itinerary to your account.");
      else setSaveMessage(payload.message ?? payload.error ?? "Itinerary could not be saved yet.");
    } catch {
      setSaveMessage("Itinerary could not be saved. Check your connection.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
      <Card className="h-fit p-6 sm:p-8">
        <Badge tone="clay">Gemini-ready planner</Badge>
        <h2 className="mt-4 font-display text-3xl text-forest-900">{t("planner.title")}</h2>
        <p className="mt-2 text-sm leading-6 text-ink/65">Uses Gemini when configured, otherwise a transparent rule-based outline. It never claims live availability or prices.</p>
        <form onSubmit={submit} className="mt-6 grid gap-5">
          <div className="grid gap-2"><Label htmlFor="destination">{t("planner.destination")}</Label><select id="destination" value={selected} onChange={(e) => setSelected(e.target.value)} className="h-11 rounded-xl border border-forest-900/15 bg-white px-4 text-sm font-semibold">{destinations.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}</select></div>
          <div className="grid grid-cols-2 gap-4"><div className="grid gap-2"><Label htmlFor="days">{t("planner.days")}</Label><Input id="days" name="days" type="number" min="1" max="30" value={daysInput} onChange={(e) => setDaysInput(Number(e.target.value))} required /></div><div className="grid gap-2"><Label htmlFor="travellers">{t("planner.travellers")}</Label><Input id="travellers" name="travellers" type="number" min="1" max="50" value={travellersInput} onChange={(e) => setTravellersInput(Number(e.target.value))} required /></div></div>
          <div className="grid gap-2"><Label htmlFor="start-month">Start month (optional)</Label><select id="start-month" value={startMonth} onChange={(e) => setStartMonth(Number(e.target.value))} className="h-11 rounded-xl border border-forest-900/15 bg-white px-4 text-sm font-semibold"><option value={0}>Not decided</option>{["January","February","March","April","May","June","July","August","September","October","November","December"].map((month, index) => <option key={month} value={index + 1}>{month}</option>)}</select></div>
          <div className="grid gap-2"><Label htmlFor="interests">{t("planner.interests")}</Label><Input id="interests" name="interests" placeholder="Culture, nature, accessibility..." /></div>
          <div className="rounded-xl border border-forest-900/10 bg-cream p-4">
            <p className="text-xs font-black uppercase tracking-wide text-ink/50">Constraint checks</p>
            <ul className="mt-2 space-y-2">
              {warnings.map((warning) => (
                <li key={warning.code} className="flex gap-2 text-sm leading-6 text-ink/75">
                  {warning.level === "warning" ? <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-clay" /> : <Info className="mt-0.5 h-4 w-4 shrink-0 text-moss" />}
                  {warning.message}
                </li>
              ))}
            </ul>
          </div>
          {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</p>}
          <Button type="submit" size="lg" disabled={busy}><Sparkles className="h-4 w-4" /> {busy ? t("planner.generating") : t("planner.generate")}</Button>
        </form>
      </Card>
      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-display text-3xl text-forest-900">{destination.name}</h2><p className="mt-1 text-sm text-ink/60">{destination.district} · {destination.province}</p></div><Badge tone="sand">Sample destination data</Badge></div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2"><p className="flex gap-2 rounded-xl bg-forest-50 p-4 text-sm leading-6"><CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-forest-700" />{destination.bestSeason}</p><p className="flex gap-2 rounded-xl bg-sand p-4 text-sm leading-6"><Users className="mt-0.5 h-5 w-5 shrink-0 text-clay" />{destination.accessNote}</p></div>
        {result.length ? <><div className="mt-6 flex flex-wrap items-center gap-3"><Badge tone="green">{planSource}</Badge><p className="text-sm text-ink/60">{planNote}</p></div><ol className="mt-4 space-y-3">{result.map((item) => <li key={item} className="rounded-xl border border-forest-900/10 p-4 text-sm leading-6">{item}</li>)}</ol>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button onClick={saveItinerary} disabled={saving}>{saving ? t("common.saving") : t("planner.save")}</Button>
          {saveMessage && <p role="status" className="text-sm font-semibold text-ink/65">{saveMessage}</p>}
        </div></> : <div className="mt-6 rounded-xl border border-dashed border-forest-900/25 p-8 text-center text-sm leading-6 text-ink/65">Choose a destination and generate an outline. Always verify transport, weather, permits and opening arrangements with current local sources.</div>}
      </Card>
    </div>
  );
}
