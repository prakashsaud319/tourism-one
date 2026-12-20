import { NextResponse } from "next/server";
import { destinations } from "@/modules/destinations/data";
import { sampleBusinesses } from "@/modules/businesses/data";
import {
  averageScore, buildIssues, findPossibleDuplicates, isStale, scoreBusiness, scoreDestination,
} from "@/modules/analytics/quality";

/** Counts + data-quality signals of the labelled SAMPLE records, for preview. */
export async function GET() {
  const destinationScores = destinations.map((d) => scoreDestination({
    name: d.name, summary: d.summary, description: d.description,
    facilities: d.facilities, experiences: d.experiences,
    bestSeason: d.bestSeason, accessNote: d.accessNote, source: d.source,
    verificationStatus: d.verificationStatus,
    imageCount: 1, licensedImageCount: 0, updatedAt: d.lastUpdated,
  }));
  const businessScores = sampleBusinesses.map((b) => scoreBusiness({
    name: b.name, description: b.description, phone: b.phone, email: b.email,
    languages: b.languages, accessibility: b.accessibility,
    verificationStatus: b.verificationStatus,
    serviceCount: 0, evidenceCount: 0, hasCoordinates: false, updatedAt: null,
  }));
  const duplicates = findPossibleDuplicates([
    ...destinations.map((d) => ({ name: d.name, district: d.district })),
    ...sampleBusinesses.map((b) => ({ name: b.name, district: b.district })),
  ]);
  const issues = buildIssues({
    destinationsWithoutLicensedImage: destinations.length,
    destinationsStale: destinations.filter((d) => isStale(d.lastUpdated)).length,
    destinationsUnverified: destinations.filter((d) => d.verificationStatus !== "VERIFIED").length,
    businessesWithoutServices: sampleBusinesses.length,
    businessesWithoutEvidence: sampleBusinesses.length,
    businessesWithoutCoordinates: sampleBusinesses.length,
    businessesWithoutContact: sampleBusinesses.filter((b) => !b.phone && !b.email).length,
    possibleDuplicates: duplicates.length,
    reportsNeedingEvidence: 0,
  });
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
    dataQuality: {
      businessesWithoutServices: sampleBusinesses.length,
      destinationScore: averageScore(destinationScores),
      businessScore: averageScore(businessScores),
      issues,
      lowestRecords: [...destinationScores, ...businessScores].sort((a, b) => a.score - b.score).slice(0, 6),
    },
    topSavedDestinations: [],
  });
}
