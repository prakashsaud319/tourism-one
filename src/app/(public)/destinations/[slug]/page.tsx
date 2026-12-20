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
import { DestinationReviews } from "@/components/destinations/destination-reviews";
import { ShareDestinationButton } from "@/components/destinations/share-destination-button";
import { nearbyDestinations, relatedDestinations, reliabilityLabel, tourismTypesFor } from "@/modules/destinations/intelligence";
import { sampleBusinesses } from "@/modules/businesses/data";
export function generateStaticParams() { return destinations.map((destination) => ({ slug: destination.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const destination = getDestination((await params).slug);
  return { title: destination?.name ?? "Destination", description: destination?.summary };
}
export default async function DestinationPage({ params }: { params: Promise<{ slug: string }> }) {
  const destination = getDestination((await params).slug);
  if (!destination) notFound();
  const nearby = nearbyDestinations(destinations, destination, 4);
  const related = relatedDestinations(destinations, destination, 4);
  const services = sampleBusinesses.filter((b) => b.destinationSlug === destination.slug);
  const reliability = reliabilityLabel(destination);
  return (
    <>
      <section className="relative isolate overflow-hidden bg-forest-900 text-cream">
        <Image src={destination.imageUrl} alt={destination.name} fill priority sizes="100vw" className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-900/95 via-forest-900/45 to-forest-900/10" />
        <div className="mx-auto flex min-h-[560px] max-w-7xl flex-col justify-end px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2"><Badge tone="sand">{destination.category}</Badge><Badge tone="clay">{destination.verificationStatus} record</Badge><Badge tone="green">{reliability}</Badge>{tourismTypesFor(destination).map((type) => <Badge key={type} tone="sand">{type}</Badge>)}</div>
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
          <div>
            <h2 className="font-display text-3xl text-forest-900">Accessibility</h2>
            <p className="mt-4 leading-7 text-ink/72">{destination.accessibilityInfo ?? "Accessibility information (wheelchair access, accessible toilets, walking conditions, resting facilities) has not been confirmed for this record yet. It will be shown here only after verification — never guessed."}</p>
          </div>
          <div>
            <h2 className="font-display text-3xl text-forest-900">Nearby services</h2>
            {services.length ? (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {services.map((service) => (
                  <Card key={service.id} className="p-5">
                    <strong className="text-forest-900">{service.name}</strong>
                    <p className="mt-1 text-sm font-semibold text-clay">{service.category} · {service.verificationStatus}</p>
                    <p className="mt-2 text-sm leading-6 text-ink/65">{service.description}</p>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="mt-4 leading-7 text-ink/72">No verified accommodation, restaurant, guide, transport or emergency listings are linked to this destination yet. <Link href="/local-connect" className="font-bold text-forest-800 underline">Browse Local Connect</Link> or <Link href="/register/business" className="font-bold text-forest-800 underline">register a business</Link>.</p>
            )}
          </div>
          <div>
            <h2 className="font-display text-3xl text-forest-900">Nearby destinations</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {nearby.map((item) => (
                <Link key={item.slug} href={`/destinations/${item.slug}`} className="rounded-xl border border-forest-900/10 bg-white p-4 shadow-card hover:border-clay">
                  <strong className="text-forest-900">{item.name}</strong>
                  <span className="mt-1 block text-sm text-ink/60">{item.district}, {item.province} · {item.distanceKm} km straight-line</span>
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h2 className="font-display text-3xl text-forest-900">Related destinations</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {related.map((item) => (
                <Link key={item.slug} href={`/destinations/${item.slug}`} className="rounded-xl border border-forest-900/10 bg-white p-4 shadow-card hover:border-clay">
                  <strong className="text-forest-900">{item.name}</strong>
                  <span className="mt-1 block text-sm text-ink/60">{item.category} · {item.district}, {item.province}</span>
                </Link>
              ))}
            </div>
          </div>
          <DestinationReviews slug={destination.slug} />
          <div><h2 className="font-display text-3xl text-forest-900">Facilities in this sample record</h2><div className="mt-5 flex flex-wrap gap-2">{destination.facilities.map((item) => <Badge key={item} tone="green" className="px-3 py-2 text-xs normal-case tracking-normal">{item}</Badge>)}</div></div>
        </div>
        <aside className="space-y-5">
          <Card className="p-6">
            <h2 className="font-display text-2xl text-forest-900">Plan responsibly</h2>
            <p className="mt-4 flex gap-3 text-sm leading-6 text-ink/70"><CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-clay" />{destination.bestSeason}</p>
            <p className="mt-4 flex gap-3 text-sm leading-6 text-ink/70"><Route className="mt-0.5 h-5 w-5 shrink-0 text-clay" />{destination.accessNote}</p>
            <div className="mt-6 grid gap-3"><SaveDestinationButton slug={destination.slug} /><ShareDestinationButton name={destination.name} /><OfflineSaveButton slug={destination.slug} imageUrl={destination.imageUrl} /><Button asChild><Link href="/ai-trip-planner">Plan a trip outline</Link></Button><Button asChild variant="outline"><Link href="/smart-map"><Map className="h-4 w-4" /> View on Smart Map</Link></Button><Button asChild variant="outline"><Link href={`/report-incorrect?slug=${destination.slug}`}>Report incorrect information</Link></Button></div>
          </Card>
          <Card className="bg-sand/60 p-6">
            <h2 className="flex items-center gap-2 font-black text-forest-900"><ShieldCheck className="h-5 w-5 text-clay" /> Source and verification</h2>
            <dl className="mt-4 space-y-3 text-sm leading-6"><div><dt className="font-bold">Status</dt><dd>{destination.verificationStatus} · {reliability}</dd></div><div><dt className="font-bold">Confidence</dt><dd>{destination.confidenceLevel ?? "NEEDS_CONFIRMATION"}</dd></div><div><dt className="font-bold">Last updated</dt><dd>{destination.lastUpdated}</dd></div><div><dt className="font-bold">Coordinates</dt><dd>{destination.latitude}, {destination.longitude}</dd></div><div><dt className="font-bold">Source</dt><dd className="text-ink/68">{destination.source}</dd></div><div><dt className="font-bold">Image</dt><dd className="text-ink/68">{destination.imageSource}</dd></div></dl>
          </Card>
        </aside>
      </section>
    </>
  );
}
