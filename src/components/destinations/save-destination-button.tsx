"use client";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
const key = "tourism-one-saved-destinations";
export function readSaved(): string[] { try { return JSON.parse(localStorage.getItem(key) ?? "[]") as string[]; } catch { return []; } }
export function SaveDestinationButton({ slug }: { slug: string }) {
  const [saved, setSaved] = useState(false);
  useEffect(() => { setSaved(readSaved().includes(slug)); }, [slug]);
  function toggle() {
    const current = readSaved();
    const next = current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug];
    localStorage.setItem(key, JSON.stringify(next)); setSaved(next.includes(slug));
  }
  return <Button variant={saved ? "accent" : "outline"} onClick={toggle}>{saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}{saved ? "Saved on this device" : "Save destination"}</Button>;
}
