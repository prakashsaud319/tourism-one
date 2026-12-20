"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { ACCESSIBILITY_ATTRIBUTES } from "@/modules/accessibility/profile";

interface AttributeRecord {
  attribute: string; state: string; label: string; notes: string;
}
interface Profile {
  name: string; summary: string; knownCount: number; unknownCount: number;
  attributes: AttributeRecord[];
}

export function InclusivePanel() {
  const [slug, setSlug] = useState("khaptad-national-park");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [sustainability, setSustainability] = useState<any>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadProfile(target: string) {
    const response = await fetch(`/api/accessibility/profile/${target}`).catch(() => null);
    const payload = response ? await response.json().catch(() => null) : null;
    setProfile(payload?.data ?? null);
    if (!payload?.data) setError("Destination not found. Try a slug from Discover, e.g. rara-lake.");
    else setError("");
  }

  useEffect(() => {
    loadProfile("khaptad-national-park");
    fetch("/api/sustainability")
      .then((r) => (r.ok ? r.json() : null))
      .then((payload) => setSustainability(payload?.data ?? null))
      .catch(() => undefined);
  }, []);

  async function submitAssessment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const get = (k: string) => String(form.get(k) ?? "").trim();
    setMessage(""); setError("");
    const response = await fetch("/api/accessibility/assessments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetType: "destination", targetSlug: get("targetSlug"),
        attribute: get("attribute"), state: get("state"), evidenceNote: get("evidenceNote"),
      }),
    }).catch(() => null);
    const payload = response ? await response.json().catch(() => ({})) : {};
    if (response?.ok) {
      setMessage(payload.message ?? "Assessment submitted for human verification.");
      event.currentTarget.reset();
    } else {
      setError(payload.message ?? payload.error ?? "Sign in to submit an accessibility assessment.");
    }
  }

  const selectClass = "h-11 w-full rounded-xl border border-forest-900/15 bg-white px-3 text-sm font-semibold";
  const areaClass = "rounded-xl border border-forest-900/15 bg-white px-4 py-3 text-sm focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-100";
  const stateLabel = (state: string) =>
    state === "available" ? "Available (evidenced)" :
    state === "not-available" ? "Not available (evidenced)" : "Unknown — not assessed";

  return (
    <div className="grid gap-8">
      <Card className="p-6">
        <h2 className="font-display text-2xl text-forest-900">Accessibility profile lookup</h2>
        <p className="mt-2 text-sm leading-6 text-ink/60">
          Three states only: available, not available, unknown. Unknown never means either —
          and no place is labelled fully accessible on partial information.
        </p>
        <form className="mt-4 flex flex-wrap gap-3" onSubmit={(e) => { e.preventDefault(); loadProfile(slug.trim()); }}>
          <Input value={slug} onChange={(e) => setSlug(e.target.value)} aria-label="Destination slug"
            placeholder="destination-slug" className="min-w-56 flex-1" />
          <Button type="submit">View profile</Button>
          <Button asChild variant="outline"><Link href="/discover">Browse destinations</Link></Button>
        </form>
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</p>}
        {profile && (
          <div className="mt-6">
            <h3 className="font-display text-3xl text-forest-900">{profile.name}</h3>
            <p className="mt-2 leading-7 text-ink/72">{profile.summary}</p>
            <p className="mt-2 text-sm font-bold text-ink/60">
              Known attributes: {profile.knownCount} · Unknown: {profile.unknownCount}
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Accessibility attributes for {profile.name}</caption>
                <thead>
                  <tr className="border-b border-forest-900/15 text-xs uppercase tracking-wide text-clay">
                    <th className="py-2 pr-4">Attribute</th>
                    <th className="py-2 pr-4">State</th>
                    <th className="py-2">Evidence label</th>
                  </tr>
                </thead>
                <tbody>
                  {profile.attributes.map((record) => (
                    <tr key={record.attribute} className="border-b border-forest-900/8">
                      <td className="py-2 pr-4 font-semibold text-forest-900">{record.attribute}</td>
                      <td className="py-2 pr-4">{stateLabel(record.state)}</td>
                      <td className="py-2">{record.label}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Card>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="font-display text-2xl text-forest-900">Submit an assessment</h2>
          <p className="mt-2 text-sm leading-6 text-ink/60">
            Community assessments enter human verification before they change any profile.
          </p>
          <form onSubmit={submitAssessment} className="mt-5 grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="targetSlug">Destination slug</Label>
              <Input id="targetSlug" name="targetSlug" required placeholder="khaptad-national-park" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="attribute">Attribute</Label>
              <select id="attribute" name="attribute" className={selectClass}>
                {ACCESSIBILITY_ATTRIBUTES.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="state">Evidenced state</Label>
              <select id="state" name="state" className={selectClass}>
                <option value="available">Available</option>
                <option value="not-available">Not available</option>
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="evidenceNote">Evidence</Label>
              <textarea id="evidenceNote" name="evidenceNote" required minLength={15} rows={3} className={areaClass}
                placeholder="What did you observe, when, and where exactly?" />
            </div>
            {message && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>}
            <div className="flex gap-3">
              <Button type="submit">Submit for verification</Button>
              <Button asChild variant="outline"><Link href="/sign-in">Sign in</Link></Button>
            </div>
          </form>
        </Card>

        <Card className="p-6">
          <h2 className="font-display text-2xl text-forest-900">Responsible travel</h2>
          {sustainability ? (
            <>
              <ul className="mt-4 grid gap-3 leading-7 text-ink/72">
                {sustainability.responsibleTravelGuidance.map((item: string) => (
                  <li key={item} className="rounded-xl bg-sand/60 p-3 text-sm font-semibold">{item}</li>
                ))}
              </ul>
              <p className="mt-4 text-sm font-semibold text-clay">{sustainability.scoringPolicy}</p>
              <p className="mt-2 text-sm text-ink/60">{sustainability.sensitiveLocationPolicy}</p>
              <p className="mt-2 text-sm text-ink/60">
                Protected/conservation records held: {sustainability.protectedAndConservationRecords.length}.
                Community-linked business records: {sustainability.communityLinkedBusinessRecords.length}.
              </p>
            </>
          ) : (
            <p className="mt-4 font-semibold text-ink/60">Loading sustainability information...</p>
          )}
        </Card>
      </div>
    </div>
  );
}
