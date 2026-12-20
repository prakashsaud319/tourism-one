import { NextResponse } from "next/server";
import { destinationImageSchema } from "@/schemas/forms";
import { requireAuthorityDb } from "@/modules/authentication/authority";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuthorityDb();
  if ("error" in auth) return auth.error;
  const { id } = await params;
  const images = await auth.db.destinationImage.findMany({
    where: { destinationId: id },
    orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json({ data: images });
}

/** Credit and licence are required: no uncredited media enters the gallery. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuthorityDb();
  if ("error" in auth) return auth.error;
  const { id } = await params;
  const destination = await auth.db.destination.findUnique({ where: { id }, select: { id: true, name: true } });
  if (!destination) return NextResponse.json({ error: "Destination not found." }, { status: 404 });
  const parsed = destinationImageSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed. URL, alt text, credit and licence are required.", issues: parsed.error.issues }, { status: 400 });
  const image = await auth.db.$transaction(async (tx: Record<string, any>) => {
    if (parsed.data.isPrimary) {
      await tx.destinationImage.updateMany({ where: { destinationId: id }, data: { isPrimary: false } });
    }
    const count = await tx.destinationImage.count({ where: { destinationId: id } });
    const row = await tx.destinationImage.create({
      data: {
        destinationId: id,
        url: parsed.data.url,
        altText: parsed.data.altText,
        credit: parsed.data.credit,
        licence: parsed.data.licence,
        isPrimary: parsed.data.isPrimary || count === 0,
        sortOrder: count,
      },
    });
    await tx.auditLog.create({
      data: {
        actorId: auth.actorId,
        action: "destination.image_added",
        entityType: "destination",
        entityId: id,
        metadata: { name: destination.name, credit: parsed.data.credit, licence: parsed.data.licence },
      },
    });
    return row;
  });
  return NextResponse.json({ data: image, message: "Image added with credit and licence." }, { status: 201 });
}
