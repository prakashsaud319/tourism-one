import { NextResponse } from "next/server";
import { completenessIndicator, profileForSlug } from "@/modules/accessibility/profile";
import { getDb } from "@/services/database/client";

/** Attribute-level accessibility profile. Approved assessments override
 *  unknown; everything else stays honestly unknown. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const profile = profileForSlug(slug);
  if (!profile) return NextResponse.json({ error: "Destination not found." }, { status: 404 });
  const db = await getDb();
  if (db) {
    const approved = await db.accessibilityAssessment.findMany({
      where: { targetType: "destination", targetSlug: slug, status: "APPROVED" },
      orderBy: { createdAt: "desc" },
    }).catch(() => []);
    for (const assessment of approved as any[]) {
      const record = profile.attributes.find((a) => a.attribute === assessment.attribute);
      if (record && record.state === "unknown") {
        record.state = assessment.state;
        record.label = "Authority Verified";
        record.source = assessment.evidenceNote;
        record.lastUpdated = new Date(assessment.updatedAt).toISOString();
        record.notes = "Verified through human review of a community assessment.";
      }
    }
    profile.knownCount = profile.attributes.filter((a) => a.state !== "unknown").length;
    profile.unknownCount = profile.attributes.length - profile.knownCount;
  }
  return NextResponse.json({
    data: profile,
    completeness: completenessIndicator(profile.knownCount, profile.attributes.length),
  });
}
