import { NextResponse } from "next/server";
import { listDestinations } from "@/modules/destinations/repository";
import { sampleBusinesses } from "@/modules/businesses/data";
import { getDb } from "@/services/database/client";

/**
 * Map features: destinations plus local businesses.
 * Businesses use their own verified coordinates when the database has them;
 * sample listings are shown at their linked destination and labelled as such,
 * never as a precise business location.
 */
export async function GET() {
  const destinations = await listDestinations();
  const destinationFeatures = destinations.data.map((d) => ({
    id: d.id,
    kind: "destination" as const,
    name: d.name,
    slug: d.slug,
    category: d.category,
    district: d.district,
    province: d.province,
    latitude: d.latitude,
    longitude: d.longitude,
    verificationStatus: d.verificationStatus,
    coordinateSource: "destination record",
  }));

  let businessFeatures: Array<Record<string, unknown>> = [];
  let businessSource = "sample";
  const db = await getDb();
  if (db) {
    try {
      const rows = await db.business.findMany({
        where: { verificationStatus: "VERIFIED", latitude: { not: null }, longitude: { not: null } },
        include: { category: true },
        orderBy: { name: "asc" },
      });
      businessFeatures = rows.map((r: any) => ({
        id: r.id,
        kind: "business" as const,
        name: r.name,
        slug: r.slug,
        category: r.category?.name ?? "Business",
        district: r.district,
        province: r.province ?? "",
        latitude: Number(r.latitude),
        longitude: Number(r.longitude),
        verificationStatus: r.verificationStatus,
        coordinateSource: "verified business coordinates",
      }));
      businessSource = "database-verified";
    } catch {
      businessFeatures = [];
    }
  }
  if (!businessFeatures.length) {
    businessSource = "sample";
    businessFeatures = sampleBusinesses.flatMap((business, index) => {
      const destination = destinations.data.find((d) => d.slug === business.destinationSlug);
      if (!destination) return [];
      // Small deterministic offset so the business marker does not hide the destination marker.
      const angle = (index + 1) * 1.1;
      return [{
        id: business.id,
        kind: "business" as const,
        name: business.name,
        slug: business.slug,
        category: business.category,
        district: business.district,
        province: destination.province,
        latitude: destination.latitude + Math.sin(angle) * 0.045,
        longitude: destination.longitude + Math.cos(angle) * 0.045,
        verificationStatus: business.verificationStatus,
        coordinateSource: "shown near linked destination (sample)",
      }];
    });
  }

  return NextResponse.json({
    data: { destinations: destinationFeatures, businesses: businessFeatures },
    source: { destinations: destinations.source, businesses: businessSource },
    note: "Sample records are labelled SAMPLE. Business markers without verified coordinates are shown near their linked destination, not at a precise address.",
  });
}
