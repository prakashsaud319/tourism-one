import { NextResponse } from "next/server";
import { requireAuthorityDb } from "@/modules/authentication/authority";
import { destinations } from "@/modules/destinations/data";
import { sampleBusinesses } from "@/modules/businesses/data";
import { toStatusCounts } from "@/modules/analytics/summary";
import {
  averageScore, buildIssues, findPossibleDuplicates, isStale, scoreBusiness, scoreDestination,
} from "@/modules/analytics/quality";

/**
 * Platform analytics from real records only. No visitor, revenue or tourism
 * statistics are invented; every number is a count of rows in the database.
 * Without a database connection, counts describe the labelled SAMPLE set.
 */
export async function GET() {
  const auth = await requireAuthorityDb();
  if ("error" in auth) {
    // Still allow the labelled sample summary for signed-out preview? No:
    // analytics is authority-only. Return the auth error as-is.
    return auth.error;
  }
  const db = auth.db;
  const since30d = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [
    destinationGroups, businessGroups, reportGroups, enquiryGroups, userGroups,
    savedCount, tripPlanCount, unreadNotifications, decisions30d,
    businessesWithoutServices, topSaved,
  ] = await Promise.all([
    db.destination.groupBy({ by: ["verificationStatus"], _count: true }),
    db.business.groupBy({ by: ["verificationStatus"], _count: true }),
    db.communityReport.groupBy({ by: ["status"], _count: true }),
    db.enquiry.groupBy({ by: ["status"], _count: true }),
    db.user.groupBy({ by: ["role"], _count: true }),
    db.savedDestination.count(),
    db.travelPlan.count(),
    db.notification.count({ where: { readAt: null } }),
    db.verificationRecord.count({ where: { createdAt: { gte: since30d } } }),
    db.business.count({ where: { services: { none: {} } } }),
    db.savedDestination.groupBy({
      by: ["destinationId"], _count: true,
      orderBy: { _count: { destinationId: "desc" } }, take: 5,
    }),
  ]);
  const [destinationRows, businessRows] = await Promise.all([
    db.destination.findMany({
      select: {
        name: true, district: true, summary: true, description: true, facilities: true,
        experiences: true, bestSeason: true, accessNote: true, source: true,
        verificationStatus: true, updatedAt: true,
        images: { select: { licence: true } },
      },
    }),
    db.business.findMany({
      select: {
        name: true, district: true, description: true, phone: true, email: true,
        languages: true, accessibility: true, verificationStatus: true,
        latitude: true, longitude: true, updatedAt: true,
        _count: { select: { services: true, evidence: true } },
      },
    }),
  ]);
  const destinationScores = destinationRows.map((d: any) => scoreDestination({
    name: d.name, summary: d.summary, description: d.description,
    facilities: d.facilities, experiences: d.experiences,
    bestSeason: d.bestSeason, accessNote: d.accessNote, source: d.source,
    verificationStatus: d.verificationStatus,
    imageCount: d.images.length,
    licensedImageCount: d.images.filter((image: any) => image.licence && !/sample/i.test(image.licence)).length,
    updatedAt: d.updatedAt,
  }));
  const businessScores = businessRows.map((b: any) => scoreBusiness({
    name: b.name, description: b.description, phone: b.phone, email: b.email,
    languages: b.languages, accessibility: b.accessibility,
    verificationStatus: b.verificationStatus,
    serviceCount: b._count.services, evidenceCount: b._count.evidence,
    hasCoordinates: b.latitude !== null && b.longitude !== null,
    updatedAt: b.updatedAt,
  }));
  const duplicates = findPossibleDuplicates([
    ...destinationRows.map((d: any) => ({ name: d.name, district: d.district })),
    ...businessRows.map((b: any) => ({ name: b.name, district: b.district })),
  ]);
  const qualityIssues = buildIssues({
    destinationsWithoutLicensedImage: destinationRows.filter(
      (d: any) => !d.images.some((image: any) => image.licence && !/sample/i.test(image.licence)),
    ).length,
    destinationsStale: destinationRows.filter((d: any) => isStale(d.updatedAt)).length,
    destinationsUnverified: destinationRows.filter((d: any) => d.verificationStatus !== "VERIFIED").length,
    businessesWithoutServices,
    businessesWithoutEvidence: businessRows.filter((b: any) => b._count.evidence === 0).length,
    businessesWithoutCoordinates: businessRows.filter((b: any) => b.latitude === null || b.longitude === null).length,
    businessesWithoutContact: businessRows.filter((b: any) => !b.phone && !b.email).length,
    possibleDuplicates: duplicates.length,
    reportsNeedingEvidence: reportGroups.find((r: any) => r.status === "NEEDS_EVIDENCE")?._count ?? 0,
  });
  const topSavedNames = await Promise.all(
    topSaved.map(async (row: any) => {
      const destination = await db.destination.findUnique({ where: { id: row.destinationId }, select: { name: true, slug: true } });
      return { name: destination?.name ?? "Unknown", slug: destination?.slug ?? "", saves: row._count };
    }),
  );
  return NextResponse.json({
    source: "database",
    generatedAt: new Date().toISOString(),
    destinations: toStatusCounts(destinationGroups, "verificationStatus"),
    businesses: toStatusCounts(businessGroups, "verificationStatus"),
    reports: toStatusCounts(reportGroups, "status"),
    enquiries: toStatusCounts(enquiryGroups, "status"),
    usersByRole: toStatusCounts(userGroups, "role"),
    savedPlaces: savedCount,
    tripPlans: tripPlanCount,
    unreadNotifications,
    verificationDecisions30d: decisions30d,
    dataQuality: {
      businessesWithoutServices,
      destinationScore: averageScore(destinationScores),
      businessScore: averageScore(businessScores),
      issues: qualityIssues,
      lowestRecords: [...destinationScores, ...businessScores].sort((a, b) => a.score - b.score).slice(0, 6),
    },
    topSavedDestinations: topSavedNames,
  });
}
