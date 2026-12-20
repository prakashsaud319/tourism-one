import { NextResponse } from "next/server";
import { destinations } from "@/modules/destinations/data";
import { sampleBusinesses } from "@/modules/businesses/data";

/** Counts of the labelled SAMPLE records, for preview before the database connects. */
export async function GET() {
  return NextResponse.json({
    source: "sample",
    note: "Counts describe labelled SAMPLE records only, not visitors, revenue or official tourism statistics.",
    destinations: [{ status: "SAMPLE", count: destinations.length }],
    businesses: [{ status: "SAMPLE", count: sampleBusinesses.length }],
    reports: [],
    enquiries: [],
    usersByRole: [],
    savedPlaces: 0,
    tripPlans: 0,
    unreadNotifications: 0,
    verificationDecisions30d: 0,
    dataQuality: { businessesWithoutServices: sampleBusinesses.length },
    topSavedDestinations: [],
  });
}
