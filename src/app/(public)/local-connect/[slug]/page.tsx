import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Accessibility, Languages, MapPin, ShieldCheck, Star } from "lucide-react";
import { sampleBusinesses } from "@/modules/businesses/data";
import { getDestination, destinations } from "@/modules/destinations/data";
import { haversineKm } from "@/modules/destinations/intelligence";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EnquiryForm } from "@/components/businesses/enquiry-form";
import { BusinessReviews } from "@/components/businesses/business-reviews";

export function generateStaticParams() {
  return sampleBusinesses.map((b) => ({ slug: b.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const business = sampleBusinesses.find((b) => b.slug === slug);
  return { title: business?.name ?? "Local business", description: business?.description };
}

export default async function BusinessProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const business = sampleBusinesses.find((b) => b.slug === slug);
  if (!business) notFound();
  const linked = business.destinationSlug ? getDestination(business.destinationSlug) : undefined;
  const nearby = linked
    ? destinations
        .filter((d) => d.slug !== linked.slug)
        .map((d) => ({ ...d, distanceKm: haversineKm(linked.latitude, linked.longitude, d.latitude, d.longitude) }))
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .slice(0, 4)
    : [];
  return (
    <>
      <section className="bg-forest-900 text-cream">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2">
            <Badge tone="sand">{business.category}</Badge>
            <Badge tone="clay">{business.verificationStatus} listing</Badge>
          </div>
          <h1 className="mt-5 font-display text-5xl leading-none sm:text-6xl">{business.name}</h1>
          <p className="mt-4 flex items-center gap-2 font-semibold text-cream/82">
            <MapPin className="h-5 w-5 text-gold" />{business.district}, {business.province} Province
          </p>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-cream/82">{business.description}</p>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
        <div className="space-y-8">
          <Card className="p-6">
            <h2 className="flex items-center gap-2 font-display text-2xl text-forest-900">
              <ShieldCheck className="h-5 w-5 text-clay" /> Listing status
            </h2>
            <p className="mt-3 leading-7 text-ink/72">
              This is a <strong>SAMPLE</strong> profile showing the format. It is not a verified business,
              and no prices, opening hours, ratings or availability are claimed. Verified businesses
              appear here with their services, business-provided prices labelled as such, and reviews.
            </p>
            {business.languages.length > 0 && (
              <p className="mt-4 flex items-center gap-2 text-sm font-bold text-ink/60">
                <Languages className="h-4 w-4" /> Languages: {business.languages.join(" · ")}
              </p>
            )}
            {business.accessibility.length > 0 && (
              <p className="mt-2 flex items-center gap-2 text-sm font-bold text-ink/60">
                <Accessibility className="h-4 w-4" /> Accessibility (business-provided in sample): {business.accessibility.join(" · ")}
              </p>
            )}
            {(business.phone || business.email) ? (
              <p className="mt-4 font-semibold text-forest-800">{business.phone} {business.email}</p>
            ) : (
              <p className="mt-4 text-sm text-ink/60">No public contact details are held for this sample listing.</p>
            )}
          </Card>
          {linked && (
            <div>
              <h2 className="font-display text-3xl text-forest-900">Nearby destinations</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <Link href={`/destinations/${linked.slug}`} className="rounded-xl border border-clay/50 bg-sand/50 p-4 shadow-card hover:border-clay">
                  <strong className="text-forest-900">{linked.name}</strong>
                  <span className="mt-1 block text-sm text-ink/60">Linked destination</span>
                </Link>
                {nearby.map((item) => (
                  <Link key={item.slug} href={`/destinations/${item.slug}`} className="rounded-xl border border-forest-900/10 bg-white p-4 shadow-card hover:border-clay">
                    <strong className="text-forest-900">{item.name}</strong>
                    <span className="mt-1 block text-sm text-ink/60">{item.distanceKm} km straight-line from {linked.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
          <BusinessReviews businessId={business.id} />
        </div>
        <aside className="space-y-5">
          <Card className="p-6">
            <h2 className="flex items-center gap-2 font-display text-2xl text-forest-900">
              <Star className="h-5 w-5 text-clay" /> Enquire
            </h2>
            <p className="mt-2 text-sm leading-6 text-ink/65">
              An enquiry is not a booking. Availability is confirmed only by the business itself.
            </p>
            <EnquiryForm businessId={business.id} businessName={business.name} verified={business.verificationStatus === "VERIFIED"} />
            <Button asChild variant="outline" className="mt-4 w-full"><Link href="/smart-map">View on Smart Map</Link></Button>
            <Button asChild variant="outline" className="mt-2 w-full"><Link href="/local-connect">All local businesses</Link></Button>
          </Card>
        </aside>
      </section>
    </>
  );
}
