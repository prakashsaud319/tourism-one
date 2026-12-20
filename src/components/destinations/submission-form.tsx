"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { TOURISM_TYPES } from "@/modules/destinations/intelligence";

const selectClass =
  "h-11 w-full rounded-xl border border-forest-900/15 bg-white px-3 text-sm font-semibold focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-100";
const areaClass =
  "rounded-xl border border-forest-900/15 bg-white px-4 py-3 text-sm focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-100";

interface MySubmission {
  id: string; name: string; district: string; province: string; status: string;
  reviewerNote?: string; createdAt: string;
}

export function SubmissionForm() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [mine, setMine] = useState<MySubmission[]>([]);

  async function loadMine() {
    const response = await fetch("/api/submissions/mine").catch(() => null);
    if (response?.ok) setMine((await response.json()).data ?? []);
  }
  useEffect(() => { void loadMine(); }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const get = (key: string) => String(form.get(key) ?? "").trim();
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: get("name"), summary: get("summary"), description: get("description"),
          district: get("district"), province: get("province"), municipality: get("municipality"),
          category: get("category"),
          tourismTypes: form.getAll("tourismTypes").map(String),
          latitude: Number(get("latitude")), longitude: Number(get("longitude")),
          sourceNote: get("sourceNote"), imageUrl: get("imageUrl"),
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(payload.message ?? payload.error ?? "Submission failed. Sign in as a community member or business.");
      } else {
        setMessage(payload.message ?? "Submitted for review.");
        event.currentTarget.reset();
        void loadMine();
      }
    } catch {
      setError("Network problem — submission was not saved.");
    } finally {
      setBusy(false);
    }
  }

  const field = (label: string, name: string, placeholder?: string, type = "text") => (
    <div className="grid gap-2">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} type={type} placeholder={placeholder} required />
    </div>
  );

  return (
    <div className="grid gap-6">
      <Card className="p-6 sm:p-8">
        <p className="mb-5 rounded-xl bg-sand p-4 text-sm font-semibold leading-6 text-[#6b5320]">
          Suggestions from community members and local businesses enter <strong>pending review</strong>.
          They never become verified records automatically — a tourism authority decides.
        </p>
        <form onSubmit={submit} className="grid gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            {field("Destination name", "name", "e.g. Surma Sarovar")}
            <div className="grid gap-2">
              <Label htmlFor="category">Category</Label>
              <select id="category" name="category" className={selectClass} defaultValue="Heritage">
                {["Heritage", "Temple", "National Park", "Wildlife Reserve", "Conservation Area", "Lake", "Mountain", "River", "Town", "Sacred Landscape", "City & Lake"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            {field("District", "district", "e.g. Bajhang")}
            {field("Province", "province", "e.g. Sudurpashchim")}
            <div className="grid gap-2">
              <Label htmlFor="municipality">Municipality (optional)</Label>
              <Input id="municipality" name="municipality" placeholder="e.g. Surma" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              {field("Latitude", "latitude", "29.6000", "number")}
              {field("Longitude", "longitude", "81.2000", "number")}
            </div>
          </div>
          <fieldset className="grid gap-2">
            <legend className="text-sm font-bold text-ink/80">Tourism types</legend>
            <div className="flex flex-wrap gap-3">
              {TOURISM_TYPES.map((type) => (
                <label key={type} className="flex items-center gap-2 text-sm font-semibold text-ink/70">
                  <input type="checkbox" name="tourismTypes" value={type} className="h-4 w-4 accent-forest-700" />
                  {type}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-2">
            <Label htmlFor="summary">Short summary</Label>
            <Input id="summary" name="summary" required placeholder="One or two sentences" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Detailed description</Label>
            <textarea id="description" name="description" required minLength={30} rows={5} className={areaClass}
              placeholder="What is this place, why does it matter, what can visitors do?" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="sourceNote">Source (required for verification)</Label>
            <textarea id="sourceNote" name="sourceNote" required minLength={10} rows={3} className={areaClass}
              placeholder="Official page, local government notice, field visit date, publication..." />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="imageUrl">Photo URL (optional, only images you have rights to)</Label>
            <Input id="imageUrl" name="imageUrl" type="url" placeholder="https://..." />
          </div>
          {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</p>}
          {message && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" size="lg" disabled={busy}>{busy ? "Submitting..." : "Submit for review"}</Button>
            <Button asChild variant="outline"><Link href="/sign-in">Sign in</Link></Button>
          </div>
        </form>
      </Card>
      {mine.length > 0 && (
        <Card className="p-6">
          <h2 className="font-display text-2xl text-forest-900">My submissions</h2>
          <ul className="mt-4 space-y-2">
            {mine.map((item) => (
              <li key={item.id} className="flex flex-wrap justify-between gap-2 rounded-xl border border-forest-900/10 px-4 py-3 text-sm">
                <span><strong className="text-forest-900">{item.name}</strong> · {item.district}, {item.province}</span>
                <span className="font-black text-clay">{item.status}</span>
                {item.reviewerNote && <span className="w-full text-ink/60">Reviewer: {item.reviewerNote}</span>}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
