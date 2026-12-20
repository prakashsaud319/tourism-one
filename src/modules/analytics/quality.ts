export interface QualityIssue {
  code: string;
  label: string;
  count: number;
  severity: "high" | "medium" | "low";
  fix: string;
}

export interface RecordScore {
  name: string;
  kind: "destination" | "business";
  score: number; // 0-100 completeness
  missing: string[];
}

export interface DestinationQualityInput {
  name: string;
  summary?: string | null;
  description?: string | null;
  facilities?: string[];
  experiences?: string[];
  bestSeason?: string | null;
  accessNote?: string | null;
  source?: string | null;
  verificationStatus: string;
  imageCount: number;
  licensedImageCount: number;
  updatedAt?: Date | string | null;
}

export interface BusinessQualityInput {
  name: string;
  description?: string | null;
  phone?: string | null;
  email?: string | null;
  languages?: string[];
  accessibility?: string[];
  verificationStatus: string;
  serviceCount: number;
  evidenceCount: number;
  hasCoordinates: boolean;
  updatedAt?: Date | string | null;
}

const STALE_DAYS = 180;

export function isStale(updatedAt: Date | string | null | undefined, now = new Date()): boolean {
  if (!updatedAt) return true;
  const then = new Date(updatedAt).getTime();
  if (Number.isNaN(then)) return true;
  return now.getTime() - then > STALE_DAYS * 24 * 60 * 60 * 1000;
}

function scoreFromChecks(checks: Array<[boolean, string]>): { score: number; missing: string[] } {
  const missing = checks.filter(([ok]) => !ok).map(([, label]) => label);
  const score = checks.length ? Math.round(((checks.length - missing.length) / checks.length) * 100) : 0;
  return { score, missing };
}

export function scoreDestination(input: DestinationQualityInput, now = new Date()): RecordScore {
  const { score, missing } = scoreFromChecks([
    [Boolean(input.summary?.trim()), "summary"],
    [(input.description?.trim().length ?? 0) >= 80, "detailed description"],
    [(input.facilities?.length ?? 0) > 0, "facilities"],
    [(input.experiences?.length ?? 0) > 0, "experiences"],
    [Boolean(input.bestSeason?.trim()), "best season"],
    [Boolean(input.accessNote?.trim()), "access note"],
    [Boolean(input.source?.trim()), "source"],
    [input.imageCount > 0, "gallery image"],
    [input.licensedImageCount > 0, "licensed image"],
    [input.verificationStatus === "VERIFIED", "verification"],
    [!isStale(input.updatedAt, now), "recent review (180 days)"],
  ]);
  return { name: input.name, kind: "destination", score, missing };
}

export function scoreBusiness(input: BusinessQualityInput, now = new Date()): RecordScore {
  const { score, missing } = scoreFromChecks([
    [(input.description?.trim().length ?? 0) >= 40, "detailed description"],
    [Boolean(input.phone?.trim() || input.email?.trim()), "contact method"],
    [(input.languages?.length ?? 0) > 0, "languages"],
    [(input.accessibility?.length ?? 0) > 0, "accessibility info"],
    [input.serviceCount > 0, "services"],
    [input.evidenceCount > 0, "verification evidence"],
    [input.hasCoordinates, "map coordinates"],
    [input.verificationStatus === "VERIFIED", "verification"],
    [!isStale(input.updatedAt, now), "recent review (180 days)"],
  ]);
  return { name: input.name, kind: "business", score, missing };
}

export function averageScore(scores: RecordScore[]): number {
  if (!scores.length) return 0;
  return Math.round(scores.reduce((sum, item) => sum + item.score, 0) / scores.length);
}

/** Possible duplicates: same normalised name, or same name+district. */
export function findPossibleDuplicates(
  records: Array<{ name: string; district?: string | null }>,
): Array<{ key: string; count: number }> {
  const counts = new Map<string, number>();
  for (const record of records) {
    const key = `${record.name.trim().toLowerCase()}|${(record.district ?? "").trim().toLowerCase()}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()]
    .filter(([, count]) => count > 1)
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count);
}

export function buildIssues(input: {
  destinationsWithoutLicensedImage: number;
  destinationsStale: number;
  destinationsUnverified: number;
  businessesWithoutServices: number;
  businessesWithoutEvidence: number;
  businessesWithoutCoordinates: number;
  businessesWithoutContact: number;
  possibleDuplicates: number;
  reportsNeedingEvidence: number;
}): QualityIssue[] {
  const issues: QualityIssue[] = [
    { code: "NO_LICENSED_IMAGE", label: "Destinations without a licensed image", count: input.destinationsWithoutLicensedImage, severity: "high", fix: "Add credited, licensed media in Admin > Destinations." },
    { code: "UNVERIFIED_DESTINATIONS", label: "Destinations not yet verified", count: input.destinationsUnverified, severity: "high", fix: "Review sources and approve in the verification queue." },
    { code: "BUSINESS_NO_EVIDENCE", label: "Businesses without onboarding evidence", count: input.businessesWithoutEvidence, severity: "high", fix: "Ask owners to upload registration/tax/ID documents." },
    { code: "BUSINESS_NO_SERVICES", label: "Businesses without services", count: input.businessesWithoutServices, severity: "medium", fix: "Owners add services with prices in their workspace." },
    { code: "BUSINESS_NO_COORDS", label: "Businesses without map coordinates", count: input.businessesWithoutCoordinates, severity: "medium", fix: "Collect verified coordinates so markers are precise." },
    { code: "BUSINESS_NO_CONTACT", label: "Businesses without phone or email", count: input.businessesWithoutContact, severity: "medium", fix: "Owners add a contact method to their listing." },
    { code: "STALE_DESTINATIONS", label: "Destinations not reviewed in 180+ days", count: input.destinationsStale, severity: "medium", fix: "Re-check season, access and facilities, then update." },
    { code: "POSSIBLE_DUPLICATES", label: "Possible duplicate records (same name + district)", count: input.possibleDuplicates, severity: "low", fix: "Merge or archive duplicates; never hard-delete verified history." },
    { code: "REPORTS_NEED_EVIDENCE", label: "Community reports needing evidence", count: input.reportsNeedingEvidence, severity: "low", fix: "Request evidence from reporters in the queue." },
  ];
  return issues.filter((issue) => issue.count > 0);
}
