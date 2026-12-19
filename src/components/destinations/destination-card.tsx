import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { Destination } from "@/types/domain";
import { Badge } from "@/components/ui/badge";
export function DestinationCard({ destination }: { destination: Destination }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl2 border border-forest-900/10 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-soft">
      <Link href={`/destinations/${destination.slug}`} className="relative block aspect-[4/3] overflow-hidden">
        <Image src={destination.imageUrl} alt={destination.name} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
        <span className="absolute left-4 top-4"><Badge tone="sand">{destination.category}</Badge></span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3"><h3 className="font-display text-2xl leading-tight text-forest-900">{destination.name}</h3><ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-clay" /></div>
        <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink/55"><MapPin className="h-3.5 w-3.5" />{destination.district} · {destination.province}</p>
        <p className="mt-3 flex-1 text-sm leading-6 text-ink/72">{destination.summary}</p>
        <div className="mt-5 flex items-center justify-between border-t border-forest-900/10 pt-4"><Badge tone="clay">{destination.verificationStatus} data</Badge><Link href={`/destinations/${destination.slug}`} className="text-sm font-bold text-forest-800 hover:text-clay">View destination</Link></div>
      </div>
    </article>
  );
}
