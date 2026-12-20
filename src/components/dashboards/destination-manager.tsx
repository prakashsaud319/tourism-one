"use client";
import { useCallback, useEffect, useState } from "react";
import { useLocale } from "@/i18n/locale-provider";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { destinationAdminSchema } from "@/schemas/forms";
import { DestinationMedia } from "./destination-media";

interface AdminDestination {
  id: string; name: string; slug: string; summary: string; description: string;
  district: string; province: string; municipality: string | null;
  latitude: number; longitude: number; facilities: string[]; experiences: string[];
  bestSeason: string | null; accessNote: string | null; source: string;
  verificationStatus: string; category: { name: string; slug: string }; updatedAt: string;
}

const CATEGORIES = [
  ["national-park", "National Park"], ["conservation-area", "Conservation Area"],
  ["lake", "Lake"], ["city-lake", "City & Lake"], ["heritage", "Heritage"],
  ["sacred-landscape", "Sacred Landscape"], ["village", "Village"], ["trekking-route", "Trekking Route"],
] as const;

const STATUSES = ["", "SAMPLE", "PENDING", "VERIFIED", "NEEDS_REVIEW", "REJECTED"];

function statusTone(status: string) {
  return status === "VERIFIED" ? "green" : status === "REJECTED" ? "clay" : "sand";
}

export function DestinationManager() {
  const { t } = useLocale();
  const [rows, setRows] = useState<AdminDestination[] | null>(null);
  const [message, setMessage] = useState("Loading destinations...");
  const [statusFilter, setStatusFilter] = useState("");
  const [editing, setEditing] = useState<AdminDestination | null>(null);
  const [formMessage, setFormMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const params = statusFilter ? `?status=${statusFilter}` : "";
    try {
      const response = await fetch(`/api/admin/destinations${params}`);
      const payload = await response.json();
      if (!response.ok) {
        setMessage(payload.code === "DATABASE_NOT_CONFIGURED"
          ? "Database connection is not configured yet. The 7 SAMPLE destinations are seeded in Supabase and will appear here once connected."
          : payload.error ?? "Destinations could not load.");
        setRows([]);
        return;
      }
      setRows(payload.data ?? []);
      setMessage("");
    } catch {
      setMessage("Destinations could not be reached.");
      setRows([]);
    }
  }, [statusFilter]);

  useEffect(() => { void load(); }, [load]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setFormMessage("");
    const form = new FormData(event.currentTarget);
    const parsed = destinationAdminSchema.safeParse({
      name: form.get("name"), categorySlug: form.get("categorySlug"),
      summary: form.get("summary"), description: form.get("description"),
      district: form.get("district"), province: form.get("province"),
      municipality: form.get("municipality") ?? "",
      latitude: Number(form.get("latitude")), longitude: Number(form.get("longitude")),
      facilities: form.get("facilities") ?? "", experiences: form.get("experiences") ?? "",
      bestSeason: form.get("bestSeason") ?? "", accessNote: form.get("accessNote") ?? "",
      source: form.get("source"),
    });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check the form."); return; }
    setBusy(true);
    try {
      const response = editing
        ? await fetch(`/api/admin/destinations/${editing.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) })
        : await fetch("/api/admin/destinations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      const payload = await response.json();
      if (!response.ok) { setFormMessage(payload.message ?? payload.error ?? "Could not save."); return; }
      setFormMessage(payload.message ?? "Saved.");
      setEditing(null);
      (event.target as HTMLFormElement).reset();
      await load();
    } catch {
      setFormMessage("Could not save. Check your connection.");
    } finally {
      setBusy(false);
    }
  }

  async function archive(row: AdminDestination) {
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/destinations/${row.id}`, { method: "DELETE" });
      const payload = await response.json();
      setFormMessage(payload.message ?? payload.error ?? "");
      await load();
    } finally {
      setBusy(false);
    }
  }

  const initial = editing;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Label htmlFor="dest-status">{t("common.status")}</Label>
        <select id="dest-status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-11 rounded-xl border border-forest-900/15 bg-white px-3 text-sm font-semibold">
          {STATUSES.map((status) => <option key={status} value={status}>{status || "All statuses"}</option>)}
        </select>
        {rows && <span className="text-sm font-semibold text-ink/55">{rows.length} record(s)</span>}
      </div>
      {message && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>}
      {rows && rows.length > 0 && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-forest-50 text-forest-900"><tr><th className="p-4">Destination</th><th className="p-4">District</th><th className="p-4">Status</th><th className="p-4">Source</th><th className="p-4">Actions</th></tr></thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-t border-forest-900/10 align-top">
                    <td className="p-4"><strong className="text-forest-900">{row.name}</strong><span className="block text-xs text-ink/50">{row.category.name} · {row.latitude}, {row.longitude}</span></td>
                    <td className="p-4">{row.district}<span className="block text-xs text-ink/50">{row.province}</span></td>
                    <td className="p-4"><Badge tone={statusTone(row.verificationStatus)}>{row.verificationStatus}</Badge></td>
                    <td className="max-w-[220px] p-4 text-xs leading-5 text-ink/60">{row.source}</td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="outline" onClick={() => setEditing(row)}>{t("common.edit")}</Button>
                        <Button size="sm" variant="ghost" asChild><Link href={`/destinations/${row.slug}`}>{t("dest.view")}</Link></Button>
                        {row.verificationStatus !== "REJECTED" && <Button size="sm" variant="ghost" disabled={busy} onClick={() => archive(row)}>{t("dest.archive")}</Button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      {editing && <DestinationMedia destinationId={editing.id} destinationName={editing.name} />}
      <Card className="p-6 sm:p-8">
        <h3 className="font-display text-2xl text-forest-900">{editing ? `${t("common.edit")} "${editing.name}"` : t("dest.add")}</h3>
        <p className="mt-1 text-sm text-ink/60">
          Source is required for every record. New destinations start PENDING and publish as verified only after approval in the verification queue.
          Coordinates also set the PostGIS point used by nearby search.
        </p>
        <form key={editing?.id ?? "new"} onSubmit={submit} className="mt-6 grid gap-5">
          <div className="grid gap-5 md:grid-cols-2">
            <div className="grid gap-2"><Label htmlFor="dest-name">{t("common.name")}</Label><Input id="dest-name" name="name" required defaultValue={initial?.name ?? ""} placeholder="e.g. Ghodaghodi Lake" /></div>
            <div className="grid gap-2"><Label htmlFor="dest-category">{t("common.category")}</Label>
              <select id="dest-category" name="categorySlug" defaultValue={initial?.category.slug ?? "lake"} className="h-11 rounded-xl border border-forest-900/15 bg-white px-4 text-sm font-semibold">
                {CATEGORIES.map(([slug, label]) => <option key={slug} value={slug}>{label}</option>)}
              </select>
            </div>
            <div className="grid gap-2"><Label htmlFor="dest-district">{t("common.district")}</Label><Input id="dest-district" name="district" required defaultValue={initial?.district ?? ""} /></div>
            <div className="grid gap-2"><Label htmlFor="dest-province">{t("common.province")}</Label><Input id="dest-province" name="province" required defaultValue={initial?.province ?? ""} /></div>
            <div className="grid gap-2"><Label htmlFor="dest-municipality">{t("dest.municipality")}</Label><Input id="dest-municipality" name="municipality" defaultValue={initial?.municipality ?? ""} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2"><Label htmlFor="dest-lat">{t("dest.latitude")}</Label><Input id="dest-lat" name="latitude" type="number" step="any" required defaultValue={initial?.latitude ?? ""} placeholder="28.68" /></div>
              <div className="grid gap-2"><Label htmlFor="dest-lng">{t("dest.longitude")}</Label><Input id="dest-lng" name="longitude" type="number" step="any" required defaultValue={initial?.longitude ?? ""} placeholder="80.94" /></div>
            </div>
            <div className="grid gap-2"><Label htmlFor="dest-facilities">{t("dest.facilities")}</Label><Input id="dest-facilities" name="facilities" defaultValue={initial?.facilities.join(", ") ?? ""} /></div>
            <div className="grid gap-2"><Label htmlFor="dest-experiences">{t("dest.experiences")}</Label><Input id="dest-experiences" name="experiences" defaultValue={initial?.experiences.join(", ") ?? ""} /></div>
            <div className="grid gap-2"><Label htmlFor="dest-season">{t("dest.bestSeason")}</Label><Input id="dest-season" name="bestSeason" defaultValue={initial?.bestSeason ?? ""} /></div>
            <div className="grid gap-2"><Label htmlFor="dest-access">{t("dest.accessNote")}</Label><Input id="dest-access" name="accessNote" defaultValue={initial?.accessNote ?? ""} /></div>
          </div>
          <div className="grid gap-2"><Label htmlFor="dest-summary">{t("dest.summary")}</Label><Textarea id="dest-summary" name="summary" required defaultValue={initial?.summary ?? ""} placeholder="One or two sentences for cards and search results." /></div>
          <div className="grid gap-2"><Label htmlFor="dest-description">{t("common.description")}</Label><Textarea id="dest-description" name="description" required defaultValue={initial?.description ?? ""} placeholder="Full visitor-facing description. Minimum 30 characters." /></div>
          <div className="grid gap-2"><Label htmlFor="dest-source">{t("dest.source")}</Label><Input id="dest-source" name="source" required defaultValue={initial?.source ?? ""} placeholder="Official publication, field visit date, or authority record" /></div>
          {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</p>}
          {formMessage && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{formMessage}</p>}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={busy}>{busy ? t("common.saving") : editing ? t("biz.saveChanges") : t("dest.createPending")}</Button>
            {editing && <Button type="button" variant="ghost" onClick={() => setEditing(null)}>{t("common.cancel")}</Button>}
          </div>
        </form>
      </Card>
    </div>
  );
}
