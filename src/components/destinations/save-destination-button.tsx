"use client";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
const key = "tourism-one-saved-destinations";
export function readSaved(): string[] { try { return JSON.parse(localStorage.getItem(key) ?? "[]") as string[]; } catch { return []; } }
export function SaveDestinationButton({ slug }: { slug: string }) {
  const { t } = useLocale();
  const [saved, setSaved] = useState(false);
  const [accountSaved, setAccountSaved] = useState(false);
  useEffect(() => {
    setSaved(readSaved().includes(slug));
    (async () => {
      try {
        const response = await fetch("/api/saved");
        if (!response.ok) return;
        const payload = await response.json();
        if ((payload.data ?? []).some((row: { destination: { slug: string } }) => row.destination.slug === slug)) {
          setAccountSaved(true);
          setSaved(true);
        }
      } catch { /* device state already shown */ }
    })();
  }, [slug]);
  async function toggle() {
    const current = readSaved();
    const next = current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug];
    localStorage.setItem(key, JSON.stringify(next));
    const nowSaved = next.includes(slug);
    setSaved(nowSaved);
    try {
      const response = nowSaved
        ? await fetch("/api/saved", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ destinationSlug: slug }) })
        : await fetch(`/api/saved?destinationSlug=${encodeURIComponent(slug)}`, { method: "DELETE" });
      setAccountSaved(response.ok && nowSaved);
    } catch {
      setAccountSaved(false);
    }
  }
  const label = saved ? (accountSaved ? t("saved.account") : t("saved.device")) : t("saved.save");
  return <Button variant={saved ? "accent" : "outline"} onClick={toggle}>{saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}{label}</Button>;
}
