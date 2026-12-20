import { NextResponse } from "next/server";
import { destinationAdminSchema } from "@/schemas/forms";
import { requireAuthorityDb } from "@/modules/authentication/authority";

function splitCsv(value: string) {
  return value ? value.split(",").map((v) => v.trim()).filter(Boolean) : [];
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuthorityDb();
  if ("error" in auth) return auth.error;
  const { id } = await params;
  const existing = await auth.db.destination.findUnique({ where: { id }, select: { id: true, verificationStatus: true } });
  if (!existing) return NextResponse.json({ error: "Destination not found." }, { status: 404 });
  const parsed = destinationAdminSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed.", issues: parsed.error.issues }, { status: 400 });
  const d = parsed.data;
  const category = await auth.db.destinationCategory.upsert({
    where: { slug: d.categorySlug },
    update: {},
    create: { slug: d.categorySlug, name: d.categorySlug.replace(/-/g, " ") },
  });
  const updated = await auth.db.$transaction(async (tx: Record<string, any>) => {
    const row = await tx.destination.update({
      where: { id },
      data: {
        categoryId: category.id,
        name: d.name,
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
      },
      select: { id: true, name: true, verificationStatus: true },
    });
    await tx.$executeRawUnsafe(
      `UPDATE "Destination" SET "location" = ST_SetSRID(ST_MakePoint($2, $1), 4326)::geography WHERE "id" = $3`,
      d.latitude, d.longitude, id,
    );
    await tx.auditLog.create({
      data: {
        actorId: auth.actorId,
        action: "destination.updated",
        entityType: "destination",
        entityId: id,
        metadata: { name: d.name, source: d.source, statusKept: existing.verificationStatus },
      },
    });
    return row;
  });
  return NextResponse.json({ data: updated, message: "Destination updated and audit-logged." });
}

/** Archive = status REJECTED with audit entry. Records are never hard-deleted. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuthorityDb();
  if ("error" in auth) return auth.error;
  const { id } = await params;
  const existing = await auth.db.destination.findUnique({ where: { id }, select: { id: true, name: true, verificationStatus: true } });
  if (!existing) return NextResponse.json({ error: "Destination not found." }, { status: 404 });
  await auth.db.$transaction(async (tx: Record<string, any>) => {
    await tx.destination.update({ where: { id }, data: { verificationStatus: "REJECTED" } });
    await tx.auditLog.create({
      data: {
        actorId: auth.actorId,
        action: "destination.archived",
        entityType: "destination",
        entityId: id,
        metadata: { name: existing.name, previousStatus: existing.verificationStatus },
      },
    });
  });
  return NextResponse.json({ message: "Destination archived (status REJECTED). The record and its history are kept." });
}
