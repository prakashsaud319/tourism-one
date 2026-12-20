"use client";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";

export function CorrectionForm({ initialSlug = "" }: { initialSlug?: string }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const get = (k: string) => String(form.get(k) ?? "").trim();
    setError(""); setMessage("");
    const response = await fetch("/api/community/corrections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetType: get("targetType"), targetSlug: get("targetSlug"), field: get("field"),
        currentValue: get("currentValue"), correction: get("correction"), evidenceNote: get("evidenceNote"),
      }),
    }).catch(() => null);
    const payload = response ? await response.json().catch(() => ({})) : {};
    if (response?.ok) {
      setMessage(payload.message ?? "Correction submitted for authorized review.");
      event.currentTarget.reset();
    } else {
      setError(payload.message ?? payload.error ?? "Sign in to report incorrect information.");
    }
  }

  const selectClass = "h-11 w-full rounded-xl border border-forest-900/15 bg-white px-3 text-sm font-semibold";
  const areaClass = "rounded-xl border border-forest-900/15 bg-white px-4 py-3 text-sm focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-100";
  return (
    <Card className="p-6 sm:p-8">
      <p className="mb-5 rounded-xl bg-sand p-4 text-sm font-semibold leading-6 text-[#6b5320]">
        Your report goes to an authorized reviewer. The original record is never overwritten directly —
        history is preserved and every decision is recorded.
      </p>
      <form onSubmit={submit} className="grid gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="targetType">Record type</Label>
            <select id="targetType" name="targetType" className={selectClass} defaultValue="destination">
              <option value="destination">Destination</option>
              <option value="business">Business listing</option>
            </select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="targetSlug">Destination / business slug</Label>
            <Input id="targetSlug" name="targetSlug" defaultValue={initialSlug} required placeholder="e.g. khaptad-national-park" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="field">Incorrect field</Label>
            <select id="field" name="field" className={selectClass} defaultValue="facilities">
              {["name", "location", "coordinates", "facilities", "accessibility", "contact", "opening-hours", "prices", "description", "other"].map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="currentValue">What it currently says (optional)</Label>
            <Input id="currentValue" name="currentValue" />
          </div>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="correction">Correct information</Label>
          <textarea id="correction" name="correction" required minLength={10} rows={4} className={areaClass}
            placeholder="What should it say, and how do you know?" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="evidenceNote">Supporting evidence (optional)</Label>
          <textarea id="evidenceNote" name="evidenceNote" rows={2} className={areaClass}
            placeholder="Official notice, photo description, field visit date..." />
        </div>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</p>}
        {message && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>}
        <div className="flex gap-3">
          <Button type="submit" size="lg">Submit correction</Button>
          <Button asChild variant="outline"><Link href="/sign-in">Sign in</Link></Button>
        </div>
      </form>
    </Card>
  );
}
