import { NextResponse } from "next/server";
import { sampleBusinesses } from "@/modules/businesses/data";
import { getDestination, destinations } from "@/modules/destinations/data";
import { haversineKm } from "@/modules/destinations/intelligence";
import { getDb } from "@/services/database/client";

/** Public business profile. Only VERIFIED listings are public from the
 *  database; sample listings are labelled SAMPLE. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = await getDb();
  if (db) {
    const business = await db.business.findUnique({
      where: { slug },
      include: {
        category: { select: { name: true } },
        destination: { select: { slug: true, name: true } },
        services: { where: { isActive: true }, orderBy: { createdAt: "asc" } },
      },
    }).catch(() => null);
    if (business && business.verificationStatus === "VERIFIED") {
      const reviews = await db.businessReview.findMany({
        where: { businessId: business.id, status: "APPROVED" },
        orderBy: { createdAt: "desc" }, take: 50,
        select: { id: true, rating: true, body: true, createdAt: true },
      }).catch(() => []);
      return NextResponse.json({
        data: {
          ...business,
          latitude: business.latitude ? Number(business.latitude) : null,
          longitude: business.longitude ? Number(business.longitude) : null,
          category: business.category.name,
          reviews,
          averageRating: reviews.length
            ? Math.round((reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length) * 10) / 10
            : null,
        },
        source: "database-verified",
      });
    }
    if (business) {
      return NextResponse.json(
        { error: "This listing is not publicly verified yet.", verificationStatus: business.verificationStatus },
        { status: 404 },
      );
    }
  }
  const sample = sampleBusinesses.find((b) => b.slug === slug);
  if (!sample) return NextResponse.json({ error: "Business not found." }, { status: 404 });
  const linked = sample.destinationSlug ? getDestination(sample.destinationSlug) : undefined;
  const nearby = linked
    ? destinations
        .filter((d) => d.slug !== linked.slug)
        .map((d) => ({ slug: d.slug, name: d.name, distanceKm: haversineKm(linked.latitude, linked.longitude, d.latitude, d.longitude) }))
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .slice(0, 4)
    : [];
  return NextResponse.json({
    data: { ...sample, services: [], reviews: [], averageRating: null, linkedDestination: linked ? { slug: linked.slug, name: linked.name } : null, nearbyDestinations: nearby },
    source: "sample",
    note: "SAMPLE listing for format review. Prices, hours and availability are not held and are never invented.",
  });
}
