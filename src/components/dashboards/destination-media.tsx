"use client";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { destinationImageSchema } from "@/schemas/forms";

interface MediaImage { id: string; url: string; altText: string; credit: string | null; licence: string | null; isPrimary: boolean }

export function DestinationMedia({ destinationId, destinationName }: { destinationId: string; destinationName: string }) {
  const [images, setImages] = useState<MediaImage[] | null>(null);
  const [message, setMessage] = useState("Loading images...");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await fetch(`/api/admin/destinations/${destinationId}/images`);
      const payload = await response.json();
      if (!response.ok) {
        setMessage(payload.message ?? payload.error ?? "Images could not load.");
        setImages([]);
        return;
      }
      setImages(payload.data ?? []);
      setMessage("");
    } catch {
      setMessage("Images could not be reached.");
      setImages([]);
    }
  }, [destinationId]);

  useEffect(() => { void load(); }, [load]);

  async function addImage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const parsed = destinationImageSchema.safeParse({
      url: form.get("url"), altText: form.get("altText"),
      credit: form.get("credit"), licence: form.get("licence"),
      isPrimary: form.get("isPrimary") === "on",
    });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check the form. Credit and licence are required."); return; }
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/destinations/${destinationId}/images`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data),
      });
      const payload = await response.json();
      setMessage(payload.message ?? payload.error ?? "");
      if (response.ok) { (event.target as HTMLFormElement).reset(); await load(); }
    } finally {
      setBusy(false);
    }
  }

  async function makePrimary(image: MediaImage) {
    await fetch(`/api/admin/destinations/${destinationId}/images/${image.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isPrimary: true }),
    });
    await load();
  }

  async function remove(image: MediaImage) {
    await fetch(`/api/admin/destinations/${destinationId}/images/${image.id}`, { method: "DELETE" });
    await load();
  }

  return (
    <Card className="p-6">
      <h3 className="font-display text-2xl text-forest-900">Media for {destinationName}</h3>
      <p className="mt-1 text-sm text-ink/60">Every image needs a credit and licence. Uncredited media cannot enter the gallery.</p>
      {message && <p role="status" className="mt-4 rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>}
      {images && images.length > 0 && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image) => (
            <div key={image.id} className="overflow-hidden rounded-xl border border-forest-900/10">
              <div className="relative aspect-[16/10]">
                <Image src={image.url} alt={image.altText} fill sizes="320px" className="object-cover" unoptimized />
                {image.isPrimary && <span className="absolute left-3 top-3"><Badge tone="green">Primary</Badge></span>}
              </div>
              <div className="p-4">
                <p className="text-sm font-bold text-forest-900">{image.altText}</p>
                <p className="mt-1 text-xs leading-5 text-ink/60">Credit: {image.credit ?? "-"}<br />Licence: {image.licence ?? "-"}</p>
                <div className="mt-3 flex gap-2">
                  {!image.isPrimary && <Button size="sm" variant="outline" onClick={() => makePrimary(image)}>Make primary</Button>}
                  <Button size="sm" variant="ghost" onClick={() => remove(image)}>Remove</Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <form onSubmit={addImage} className="mt-6 grid gap-4 border-t border-forest-900/10 pt-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-2"><Label htmlFor="img-url">Image URL</Label><Input id="img-url" name="url" type="url" required placeholder="https://..." /></div>
          <div className="grid gap-2"><Label htmlFor="img-alt">Alt text</Label><Input id="img-alt" name="altText" required placeholder="Describe the image for screen readers" /></div>
          <div className="grid gap-2"><Label htmlFor="img-credit">Credit (required)</Label><Input id="img-credit" name="credit" required placeholder="Photographer / organisation" /></div>
          <div className="grid gap-2"><Label htmlFor="img-licence">Licence (required)</Label><Input id="img-licence" name="licence" required placeholder="e.g. CC BY 4.0, or written permission on file" /></div>
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold text-ink/70">
          <input type="checkbox" name="isPrimary" className="h-4 w-4 accent-forest-700" /> Make this the primary image
        </label>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</p>}
        <Button type="submit" className="w-fit" disabled={busy}>{busy ? "Adding..." : "Add image"}</Button>
      </form>
    </Card>
  );
}
