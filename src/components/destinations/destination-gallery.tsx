"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface GalleryImage {
  id: string; url: string; altText: string;
  credit: string | null; licence: string | null; isPrimary: boolean;
}

export function DestinationGallery({ slug, fallback }: { slug: string; fallback: GalleryImage }) {
  const [images, setImages] = useState<GalleryImage[]>([fallback]);
  const [activeId, setActiveId] = useState(fallback.id);
  const [source, setSource] = useState("sample");

  useEffect(() => {
    (async () => {
      try {
        const response = await fetch(`/api/destinations/${slug}/images`);
        if (!response.ok) return;
        const payload = await response.json();
        if (payload.data?.length) {
          setImages(payload.data);
          setActiveId(payload.data[0].id);
          setSource(payload.source ?? "sample");
        }
      } catch { /* fallback image stays */ }
    })();
  }, [slug]);

  const active = images.find((image) => image.id === activeId) ?? images[0];
  return (
    <div>
      <div className="relative aspect-[16/9] overflow-hidden rounded-xl2 border border-forest-900/10 bg-forest-900">
        <Image
          key={active.id}
          src={active.url}
          alt={active.altText}
          fill
          sizes="(max-width: 1024px) 100vw, 760px"
          className="object-cover"
          unoptimized
        />
        <span className="absolute left-4 top-4"><Badge tone={source === "database" ? "green" : "sand"}>{source === "database" ? "Gallery" : "Sample image"}</Badge></span>
      </div>
      <p className="mt-3 text-xs leading-5 text-ink/55">
        {active.credit && <span>Credit: {active.credit}. </span>}
        {active.licence && <span>Licence: {active.licence}.</span>}
      </p>
      {images.length > 1 && (
        <div className="mt-4 flex flex-wrap gap-3" role="listbox" aria-label="Destination images">
          {images.map((image) => (
            <button
              key={image.id}
              onClick={() => setActiveId(image.id)}
              aria-selected={image.id === active.id}
              aria-label={image.altText}
              className={cn(
                "relative h-20 w-28 overflow-hidden rounded-xl border-2 transition",
                image.id === active.id ? "border-clay" : "border-transparent opacity-75 hover:opacity-100",
              )}
            >
              <Image src={image.url} alt="" fill sizes="112px" className="object-cover" unoptimized />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
