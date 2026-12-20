import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, CheckCircle2, Map, MapPin, Route, ShieldCheck } from "lucide-react";
import { destinations, getDestination } from "@/modules/destinations/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SaveDestinationButton } from "@/components/destinations/save-destination-button";
import { OfflineSaveButton } from "@/components/destinations/offline-save-button";
import { DestinationGallery } from "@/components/destinations/destination-gallery";
export function generateStaticParams() { return destinations.map((destination) => ({ slug: destination.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const destination = getDestination((await params).slug);
  return { title: destination?.name ?? "Destination", description: destination?.summary };
}
export default async function DestinationPage({ params }: { params: Promise<{ slug: string }> }) {
  const destination = getDestination((await params).slug);
  if (!destination) notFound();
  return (
    <>
      <section className="relative isolate overflow-hidden bg-forest-900 text-cream">
        <Image src={destination.imageUrl} alt={destination.name} fill priority sizes="100vw" className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-900/95 via-forest-900/45 to-forest-900/10" />
        <div className="mx-auto flex min-h-[560px] max-w-7xl flex-col justify-end px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2"><Badge tone="sand">{destination.category}</Badge><Badge tone="clay">{destination.verificationStatus} record</Badge></div>
          <h1 className="mt-5 max-w-4xl font-display text-6xl leading-none sm:text-7xl">{destination.name}</h1>
          <p className="mt-4 flex items-center gap-2 font-semibold text-cream/82"><MapPin className="h-5 w-5 text-gold" />{destination.district} · {destination.province} Province</p>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-cream/82">{destination.summary}</p>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
        <div className="space-y-8">
          <div><h2 className="font-display text-3xl text-forest-900">Gallery</h2><div className="mt-5"><DestinationGallery slug={destination.slug} fallback={{ id: `sample-${destination.slug}`, url: destination.imageUrl, altText: destination.name, credit: destination.imageSource, licence: "Sample image - replace with licensed media before launch", isPrimary: true }} /></div></div>
          <div><h2 className="font-display text-4xl text-forest-900">About this destination</h2><p className="mt-4 text-base leading-8 text-ink/72">{destination.description}</p></div>
          <div><h2 className="font-display text-3xl text-forest-900">Experiences</h2><div className="mt-5 grid gap-3 sm:grid-cols-2">{destination.experiences.map((item) => <p key={item} className="flex items-center gap-3 rounded-xl border border-forest-900/10 bg-white p-4 font-semibold"><CheckCircle2 className="h-5 w-5 text-moss" />{item}</p>)}</div></div>
          <div><h2 className="font-display text-3xl text-forest-900">Facilities in this sample record</h2><div className="mt-5 flex flex-wrap gap-2">{destination.facilities.map((item) => <Badge key={item} tone="green" className="px-3 py-2 text-xs normal-case tracking-normal">{item}</Badge>)}</div></div>
        </div>
        <aside className="space-y-5">
          <Card className="p-6">
            <h2 className="font-display text-2xl text-forest-900">Plan responsibly</h2>
            <p className="mt-4 flex gap-3 text-sm leading-6 text-ink/70"><CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-clay" />{destination.bestSeason}</p>
            <p className="mt-4 flex gap-3 text-sm leading-6 text-ink/70"><Route className="mt-0.5 h-5 w-5 shrink-0 text-clay" />{destination.accessNote}</p>
            <div className="mt-6 grid gap-3"><SaveDestinationButton slug={destination.slug} /><OfflineSaveButton slug={destination.slug} imageUrl={destination.imageUrl} /><Button asChild><Link href="/ai-trip-planner">Plan a trip outline</Link></Button><Button asChild variant="outline"><Link href="/smart-map"><Map className="h-4 w-4" /> View on Smart Map</Link></Button></div>
          </Card>
          <Card className="bg-sand/60 p-6">
            <h2 className="flex items-center gap-2 font-black text-forest-900"><ShieldCheck className="h-5 w-5 text-clay" /> Source and verification</h2>
            <dl className="mt-4 space-y-3 text-sm leading-6"><div><dt className="font-bold">Status</dt><dd>{destination.verificationStatus}</dd></div><div><dt className="font-bold">Last updated</dt><dd>{destination.lastUpdated}</dd></div><div><dt className="font-bold">Coordinates</dt><dd>{destination.latitude}, {destination.longitude}</dd></div><div><dt className="font-bold">Source</dt><dd className="text-ink/68">{destination.source}</dd></div><div><dt className="font-bold">Image</dt><dd className="text-ink/68">{destination.imageSource}</dd></div></dl>
          </Card>
        </aside>
      </section>
    </>
  );
}
