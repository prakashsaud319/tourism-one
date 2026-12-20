"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";

interface CommunityEvent {
  id: string; name: string; description: string; locationLabel: string;
  district: string; province: string; startDate: string; endDate: string;
  organizer?: string; state: string;
}

export function EventsPanel() {
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [note, setNote] = useState("Loading approved community events...");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/community/events")
      .then((r) => (r.ok ? r.json() : null))
      .then((payload) => {
        if (!payload) { setNote("Events could not be loaded."); return; }
        setEvents(payload.data ?? []);
        setNote(payload.note ?? (payload.data?.length ? "" : "No approved upcoming events yet. Past events are never shown as upcoming, and dates are never invented."));
      })
      .catch(() => setNote("Events could not be reached."));
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const get = (k: string) => String(form.get(k) ?? "").trim();
    setError(""); setMessage("");
    const response = await fetch("/api/community/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: get("name"), description: get("description"),
        locationLabel: get("locationLabel"), district: get("district"), province: get("province"),
        startDate: new Date(get("startDate")).toISOString(),
        endDate: new Date(get("endDate")).toISOString(),
        organizer: get("organizer"), sourceNote: get("sourceNote"),
      }),
    }).catch(() => null);
    const payload = response ? await response.json().catch(() => ({})) : {};
    if (response?.ok) {
      setMessage(payload.message ?? "Event submitted for review.");
      event.currentTarget.reset();
    } else {
      setError(payload.message ?? payload.error ?? "Sign in as a community member to submit an event.");
    }
  }

  const field = (label: string, name: string, type = "text", placeholder?: string) => (
    <div className="grid gap-2">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} type={type} placeholder={placeholder} required />
    </div>
  );
  const areaClass = "rounded-xl border border-forest-900/15 bg-white px-4 py-3 text-sm focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-100";

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
      <div>
        {note && <p className="rounded-xl border border-dashed border-forest-900/25 bg-white p-6 text-sm font-semibold text-ink/65">{note}</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          {events.map((event) => (
            <Card key={event.id} className="p-6">
              <span className="rounded-full bg-sand px-3 py-1 text-xs font-black text-[#6b5320]">{event.state}</span>
              <h2 className="mt-3 font-display text-2xl text-forest-900">{event.name}</h2>
              <p className="mt-1 text-sm text-ink/60">
                {new Date(event.startDate).toLocaleDateString()} – {new Date(event.endDate).toLocaleDateString()}
                {" · "}{event.locationLabel}, {event.district}
              </p>
              <p className="mt-3 leading-7 text-ink/72">{event.description}</p>
              {event.organizer && <p className="mt-2 text-sm font-semibold text-ink/60">Organizer: {event.organizer}</p>}
            </Card>
          ))}
        </div>
      </div>
      <Card className="h-fit p-6">
        <h2 className="font-display text-2xl text-forest-900">Submit a local event</h2>
        <p className="mt-2 text-sm leading-6 text-ink/60">
          Festivals and community programmes enter pending review. Dates and organizers are never invented.
        </p>
        <form onSubmit={submit} className="mt-5 grid gap-4">
          {field("Event name", "name", "text", "e.g. Gaura Festival celebration")}
          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <textarea id="description" name="description" required minLength={20} rows={3} className={areaClass} />
          </div>
          {field("Location", "locationLabel", "text", "Village / venue")}
          <div className="grid grid-cols-2 gap-3">
            {field("District", "district")}
            {field("Province", "province")}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {field("Start date", "startDate", "date")}
            {field("End date", "endDate", "date")}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="organizer">Organizing group (optional)</Label>
            <Input id="organizer" name="organizer" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="sourceNote">Source</Label>
            <textarea id="sourceNote" name="sourceNote" required minLength={10} rows={2}
              placeholder="Municipality notice, organizer announcement..." className={areaClass} />
          </div>
          {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</p>}
          {message && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>}
          <div className="flex gap-3">
            <Button type="submit">Submit for review</Button>
            <Button asChild variant="outline"><Link href="/sign-in">Sign in</Link></Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
