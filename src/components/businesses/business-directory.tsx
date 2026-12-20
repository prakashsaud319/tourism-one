"use client";
import { useEffect, useMemo, useState } from "react";
import { useLocale } from "@/i18n/locale-provider";
import Link from "next/link";
import { Accessibility, Languages, MapPin, Search, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { DirectoryBusiness } from "@/modules/businesses/data";
import { EnquiryForm } from "./enquiry-form";

const selectClass = "h-11 rounded-xl border border-forest-900/15 bg-white px-3 text-sm font-semibold focus:border-forest-600 focus:outline-none";

export function BusinessDirectory() {
  const { t } = useLocale();
  const [all, setAll] = useState<DirectoryBusiness[]>([]);
  const [source, setSource] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [language, setLanguage] = useState("");
  const [accessibility, setAccessibility] = useState("");
  const [message, setMessage] = useState("Loading directory...");

  useEffect(() => {
    (async () => {
      try {
        const response = await fetch("/api/businesses");
        const payload = await response.json();
        setAll(payload.data ?? []);
        setSource(payload.source ?? "");
        setMessage(payload.note ?? "");
      } catch {
        setMessage("Directory could not be reached.");
      }
    })();
  }, []);

  const categories = useMemo(() => [...new Set(all.map((b) => b.category))].sort(), [all]);
  const languages = useMemo(() => [...new Set(all.flatMap((b) => b.languages))].sort(), [all]);
  const accessOptions = useMemo(() => [...new Set(all.flatMap((b) => b.accessibility))].sort(), [all]);

  const visible = all.filter((b) => {
    if (query && !`${b.name} ${b.description} ${b.district}`.toLowerCase().includes(query.toLowerCase())) return false;
    if (category && b.category !== category) return false;
    if (language && !b.languages.includes(language)) return false;
    if (accessibility && !b.accessibility.includes(accessibility)) return false;
    return true;
  });

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl text-forest-900">{t("directory.title")}</h2>
          <p className="mt-1 text-sm text-ink/60">{message}</p>
        </div>
        {source && <Badge tone={source === "database-verified" ? "green" : "sand"}>{source === "database-verified" ? "Verified listings" : "Sample listings"}</Badge>}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-ink/40" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("directory.search")} className="pl-9" aria-label="Search businesses" />
        </label>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className={selectClass} aria-label="Category">
          <option value="">{t("directory.allCategories")}</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={language} onChange={(e) => setLanguage(e.target.value)} className={selectClass} aria-label="Language">
          <option value="">{t("directory.anyLanguage")}</option>
          {languages.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
        <select value={accessibility} onChange={(e) => setAccessibility(e.target.value)} className={selectClass} aria-label="Accessibility">
          <option value="">{t("directory.anyAccessibility")}</option>
          {accessOptions.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>

      {visible.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-forest-900/25 bg-white p-8 text-center text-sm font-semibold text-ink/60">
          No listings match these filters yet. Verified local businesses will appear here as they are approved.
        </p>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((business) => (
            <Card key={business.id} className="flex h-full flex-col p-6">
              <div className="flex items-center justify-between gap-2">
                <Badge tone="sand">{business.category}</Badge>
                <Badge tone={business.verificationStatus === "VERIFIED" ? "green" : "clay"}>{business.verificationStatus}</Badge>
              </div>
              <h3 className="mt-4 text-xl font-black text-forest-900"><Link href={`/local-connect/${business.slug}`} className="hover:underline">{business.name}</Link></h3>
              <p className="mt-1 flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-clay">
                <MapPin className="h-3.5 w-3.5" /> {business.district}, {business.province}
              </p>
              <p className="mt-3 flex-1 text-sm leading-6 text-ink/65">{business.description}</p>
              {business.languages.length > 0 && (
                <p className="mt-4 flex items-center gap-2 text-xs font-bold text-ink/55"><Languages className="h-4 w-4" /> {business.languages.join(" · ")}</p>
              )}
              {business.accessibility.length > 0 && (
                <p className="mt-2 flex items-center gap-2 text-xs font-bold text-ink/55"><Accessibility className="h-4 w-4" /> {business.accessibility.join(" · ")}</p>
              )}
              <div className="mt-5 flex items-center justify-between border-t border-forest-900/10 pt-4 text-xs font-bold text-ink/55">
                <span className="flex items-center gap-1"><ShieldCheck className="h-4 w-4" /> {business.verificationStatus === "VERIFIED" ? "Verified profile" : "Sample profile format"}</span>
                {business.destinationSlug && <Link href={`/destinations/${business.destinationSlug}`} className="text-forest-700 hover:underline">Destination</Link>}
              </div>
              <EnquiryForm businessId={business.id} businessName={business.name} verified={business.verificationStatus === "VERIFIED"} />
              {(business.phone || business.email) && (
                <p className="mt-3 text-sm font-semibold text-forest-800">
                  {business.phone && <a href={`tel:${business.phone}`} className="hover:underline">{business.phone}</a>}
                  {business.phone && business.email && " · "}
                  {business.email && <a href={`mailto:${business.email}`} className="hover:underline">{business.email}</a>}
                </p>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
