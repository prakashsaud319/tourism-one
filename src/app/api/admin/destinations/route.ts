import { NextResponse } from "next/server";
import { destinationAdminSchema } from "@/schemas/forms";
import { requireAuthorityDb } from "@/modules/authentication/authority";

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}

function splitCsv(value: string) {
  return value ? value.split(",").map((v) => v.trim()).filter(Boolean) : [];
}

export async function GET(request: Request) {
  const auth = await requireAuthorityDb();
  if ("error" in auth) return auth.error;
  const url = new URL(request.url);
  const status = url.searchParams.get("status");
  const rows = await auth.db.destination.findMany({
    where: status ? { verificationStatus: status } : {},
    orderBy: { name: "asc" },
    include: { category: { select: { name: true, slug: true } } },
  });
  return NextResponse.json({
    data: rows.map((r: any) => ({
      id: r.id, name: r.name, slug: r.slug, summary: r.summary, description: r.description,
      district: r.district, province: r.province, municipality: r.municipality,
      latitude: Number(r.latitude), longitude: Number(r.longitude),
      facilities: r.facilities, experiences: r.experiences,
      bestSeason: r.bestSeason, accessNote: r.accessNote, source: r.source,
      verificationStatus: r.verificationStatus, lastVerifiedAt: r.lastVerifiedAt,
      category: r.category, updatedAt: r.updatedAt,
    })),
  });
}

export async function POST(request: Request) {
  const auth = await requireAuthorityDb();
  if ("error" in auth) return auth.error;
  const parsed = destinationAdminSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed.", issues: parsed.error.issues }, { status: 400 });
  const d = parsed.data;
  const category = await auth.db.destinationCategory.upsert({
    where: { slug: d.categorySlug },
    update: {},
    create: { slug: d.categorySlug, name: d.categorySlug.replace(/-/g, " ") },
  });
  const created = await auth.db.$transaction(async (tx: Record<string, any>) => {
    const row = await tx.destination.create({
      data: {
        categoryId: category.id,
        name: d.name,
        slug: `${slugify(d.name)}-${Date.now().toString(36)}`,
        summary: d.summary,
        description: d.description,
        district: d.district,
        province: d.province,
        municipality: d.municipality || null,
        latitude: d.latitude,
        longitude: d.longitude,
        facilities: splitCsv(d.facilities),
        experiences: splitCsv(d.experiences),
        bestSeason: d.bestSeason || null,
        accessNote: d.accessNote || null,
        source: d.source,
        verificationStatus: "PENDING",
      },
      select: { id: true, slug: true, verificationStatus: true },
    });
    await tx.$executeRawUnsafe(
      `UPDATE "Destination" SET "location" = ST_SetSRID(ST_MakePoint($2, $1), 4326)::geography WHERE "id" = $3`,
      d.latitude, d.longitude, row.id,
    );
    await tx.auditLog.create({
      data: {
        actorId: auth.actorId,
        action: "destination.created",
        entityType: "destination",
        entityId: row.id,
        metadata: { name: d.name, source: d.source },
      },
    });
    return row;
  });
  return NextResponse.json({
    data: created,
    message: "Destination created as PENDING. Approve it in the verification queue to publish as verified.",
  }, { status: 201 });
}
