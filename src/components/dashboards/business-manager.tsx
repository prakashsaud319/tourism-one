"use client";
import { useCallback, useEffect, useState } from "react";
import { useLocale } from "@/i18n/locale-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { businessSubmissionSchema } from "@/schemas/forms";

export interface OwnService { id: string; name: string; description: string | null; priceAmount: number | null; currency: string; capacity: number | null; isActive: boolean }
export interface OwnBusiness {
  id: string; name: string; description: string; district: string; province: string;
  phone: string | null; email: string | null; accessibility: string[]; languages: string[];
  verificationStatus: string; category: { name: string; slug: string }; services: OwnService[];
}

const CATEGORIES = [
  ["homestay", "Homestay"], ["lodge", "Lodge"], ["hotel", "Hotel"], ["restaurant", "Restaurant"],
  ["guide-service", "Guide Service"], ["cultural-experience", "Cultural Experience"],
  ["community-trek", "Community Trek"], ["transport", "Transport"], ["handicraft", "Handicraft"],
] as const;

function useOwnBusinesses() {
  const [rows, setRows] = useState<OwnBusiness[] | null>(null);
  const [message, setMessage] = useState("Loading your listings...");
  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/businesses/mine");
      const payload = await response.json();
      if (!response.ok) {
        setMessage(response.status === 401
          ? "Sign in with a Local Business account to create and manage listings."
          : payload.message ?? payload.error ?? "Listings could not load.");
        setRows([]);
        return;
      }
      setRows(payload.data ?? []);
      setMessage("");
    } catch {
      setMessage("Listings could not be reached.");
      setRows([]);
    }
  }, []);
  useEffect(() => { void load(); }, [load]);
  return { rows, message, load };
}

function statusTone(status: string) {
  return status === "VERIFIED" ? "green" : status === "REJECTED" ? "clay" : "sand";
}

export function BusinessProfileManager() {
  const { t } = useLocale();
  const { rows, message, load } = useOwnBusinesses();
  const [editing, setEditing] = useState<OwnBusiness | null>(null);
  const [formMessage, setFormMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setFormMessage("");
    const form = new FormData(event.currentTarget);
    const values = {
      name: form.get("name"), categorySlug: form.get("categorySlug"),
      description: form.get("description"), district: form.get("district"),
      province: form.get("province"), phone: form.get("phone"), email: form.get("email"),
      accessibility: form.get("accessibility"), languages: form.get("languages"),
    };
    const parsed = businessSubmissionSchema.safeParse(values);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check the form."); return; }
    setBusy(true);
    try {
      const response = editing
        ? await fetch(`/api/businesses/${editing.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) })
        : await fetch("/api/businesses", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      const payload = await response.json();
      if (!response.ok) {
        setFormMessage(response.status === 401 ? "Sign in with a Local Business account first." : payload.message ?? payload.error ?? "Could not save.");
        return;
      }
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

  const initial = editing;
  return (
    <div className="space-y-6">
      {message && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>}
      {rows && rows.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {rows.map((business) => (
            <Card key={business.id} className="p-5">
              <div className="flex items-center justify-between gap-2">
                <strong className="text-forest-900">{business.name}</strong>
                <Badge tone={statusTone(business.verificationStatus)}>{business.verificationStatus}</Badge>
              </div>
              <p className="mt-1 text-sm text-ink/60">{business.category.name} · {business.district}, {business.province} · {business.services.length} service(s)</p>
              <Button size="sm" variant="outline" className="mt-4" onClick={() => setEditing(business)}>{t("biz.editListing")}</Button>
            </Card>
          ))}
        </div>
      )}
      <Card className="p-6 sm:p-8">
        <h3 className="font-display text-2xl text-forest-900">{editing ? `${t("common.edit")} "${editing.name}"` : t("biz.create")}</h3>
        <p className="mt-1 text-sm text-ink/60">
          New listings start as PENDING and appear publicly only after verification.
          Editing a verified listing sends it back for re-review.
        </p>
        <form key={editing?.id ?? "new"} onSubmit={submit} className="mt-6 grid gap-5">
          <div className="grid gap-5 md:grid-cols-2">
            <div className="grid gap-2"><Label htmlFor="biz-name">{t("biz.name")}</Label><Input id="biz-name" name="name" required defaultValue={initial?.name ?? ""} placeholder="e.g. Mahakali River Homestay" /></div>
            <div className="grid gap-2"><Label htmlFor="biz-category">{t("common.category")}</Label>
              <select id="biz-category" name="categorySlug" defaultValue={initial?.category.slug ?? "homestay"} className="h-11 rounded-xl border border-forest-900/15 bg-white px-4 text-sm font-semibold">
                {CATEGORIES.map(([slug, label]) => <option key={slug} value={slug}>{label}</option>)}
              </select>
            </div>
            <div className="grid gap-2"><Label htmlFor="biz-district">{t("common.district")}</Label><Input id="biz-district" name="district" required defaultValue={initial?.district ?? ""} placeholder="Kanchanpur" /></div>
            <div className="grid gap-2"><Label htmlFor="biz-province">{t("common.province")}</Label><Input id="biz-province" name="province" required defaultValue={initial?.province ?? ""} placeholder="Sudurpashchim" /></div>
            <div className="grid gap-2"><Label htmlFor="biz-phone">Phone (optional)</Label><Input id="biz-phone" name="phone" defaultValue={initial?.phone ?? ""} placeholder="+977-..." /></div>
            <div className="grid gap-2"><Label htmlFor="biz-email">Email (optional)</Label><Input id="biz-email" name="email" type="email" defaultValue={initial?.email ?? ""} placeholder="you@example.com" /></div>
            <div className="grid gap-2"><Label htmlFor="biz-languages">{t("biz.languages")}</Label><Input id="biz-languages" name="languages" defaultValue={initial?.languages.join(", ") ?? ""} placeholder="Nepali, Doteli, English" /></div>
            <div className="grid gap-2"><Label htmlFor="biz-accessibility">{t("biz.accessibility")}</Label><Input id="biz-accessibility" name="accessibility" defaultValue={initial?.accessibility.join(", ") ?? ""} placeholder="Ground-floor rooms, Step-free route option" /></div>
          </div>
          <div className="grid gap-2"><Label htmlFor="biz-description">{t("common.description")}</Label><Textarea id="biz-description" name="description" required defaultValue={initial?.description ?? ""} placeholder="What you offer, who runs it, and how a reviewer can verify it. Minimum 20 characters." /></div>
          {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</p>}
          {formMessage && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{formMessage}</p>}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={busy}>{busy ? t("common.saving") : editing ? t("biz.saveChanges") : t("biz.submitVerification")}</Button>
            {editing && <Button type="button" variant="ghost" onClick={() => setEditing(null)}>{t("common.cancel")}</Button>}
          </div>
        </form>
      </Card>
    </div>
  );
}

export function ServicesManager() {
  const { t } = useLocale();
  const { rows, message, load } = useOwnBusinesses();
  const [selectedId, setSelectedId] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const selected = rows?.find((row) => row.id === selectedId) ?? rows?.[0] ?? null;

  async function addService(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    const form = new FormData(event.currentTarget);
    const price = String(form.get("priceAmount") ?? "").trim();
    const capacity = String(form.get("capacity") ?? "").trim();
    setBusy(true);
    try {
      const response = await fetch(`/api/businesses/${selected.id}/services`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          description: form.get("description") ?? "",
          ...(price ? { priceAmount: Number(price) } : {}),
          ...(capacity ? { capacity: Number(capacity) } : {}),
        }),
      });
      const payload = await response.json();
      setFormMessage(response.ok ? "Service added." : payload.error ?? "Service could not be added.");
      if (response.ok) { (event.target as HTMLFormElement).reset(); await load(); }
    } finally {
      setBusy(false);
    }
  }

  async function toggle(service: OwnService) {
    if (!selected) return;
    await fetch(`/api/businesses/${selected.id}/services/${service.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !service.isActive }),
    });
    await load();
  }

  async function remove(service: OwnService) {
    if (!selected) return;
    await fetch(`/api/businesses/${selected.id}/services/${service.id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="space-y-6">
      {message && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>}
      {rows && rows.length === 0 && !message && (
        <p className="text-sm font-semibold text-ink/60">Create a business listing first in "My business profile", then add services here.</p>
      )}
      {selected && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <Label htmlFor="svc-business">{t("biz.listing")}</Label>
            <select id="svc-business" value={selected.id} onChange={(e) => setSelectedId(e.target.value)} className="h-11 rounded-xl border border-forest-900/15 bg-white px-4 text-sm font-semibold">
              {rows!.map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}
            </select>
            <Badge tone={statusTone(selected.verificationStatus)}>{selected.verificationStatus}</Badge>
          </div>
          <div className="space-y-3">
            {selected.services.length === 0 && <p className="text-sm font-semibold text-ink/60">No services yet. Add rooms, tours, meals or rentals below.</p>}
            {selected.services.map((service) => (
              <Card key={service.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div>
                  <strong className="text-forest-900">{service.name}</strong>
                  <p className="mt-1 text-sm text-ink/60">
                    {service.priceAmount !== null ? `NPR ${service.priceAmount.toLocaleString()}` : "Price on enquiry"}
                    {service.capacity ? ` · capacity ${service.capacity}` : ""}
                    {service.description ? ` · ${service.description}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={service.isActive ? "green" : "sand"}>{service.isActive ? "Active" : "Paused"}</Badge>
                  <Button size="sm" variant="outline" onClick={() => toggle(service)}>{service.isActive ? t("biz.pause") : t("biz.activate")}</Button>
                  <Button size="sm" variant="ghost" onClick={() => remove(service)}>{t("common.delete")}</Button>
                </div>
              </Card>
            ))}
          </div>
          <Card className="p-6">
            <h3 className="font-display text-2xl text-forest-900">{t("biz.addService")}</h3>
            <form onSubmit={addService} className="mt-5 grid gap-5">
              <div className="grid gap-5 md:grid-cols-3">
                <div className="grid gap-2"><Label htmlFor="svc-name">{t("biz.serviceName")}</Label><Input id="svc-name" name="name" required placeholder="e.g. Double room with breakfast" /></div>
                <div className="grid gap-2"><Label htmlFor="svc-price">{t("biz.price")}</Label><Input id="svc-price" name="priceAmount" type="number" min="0" placeholder="2500" /></div>
                <div className="grid gap-2"><Label htmlFor="svc-capacity">{t("biz.capacity")}</Label><Input id="svc-capacity" name="capacity" type="number" min="1" placeholder="4" /></div>
              </div>
              <div className="grid gap-2"><Label htmlFor="svc-description">Description (optional)</Label><Textarea id="svc-description" name="description" placeholder="What is included, timing, group size..." /></div>
              {formMessage && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{formMessage}</p>}
              <Button type="submit" className="w-fit" disabled={busy}>{busy ? t("common.saving") : t("biz.addService")}</Button>
            </form>
          </Card>
        </>
      )}
    </div>
  );
}
