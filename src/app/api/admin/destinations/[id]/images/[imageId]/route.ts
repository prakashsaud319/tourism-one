import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthorityDb } from "@/modules/authentication/authority";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string; imageId: string }> }) {
  const auth = await requireAuthorityDb();
  if ("error" in auth) return auth.error;
  const { id, imageId } = await params;
  const parsed = z.object({ isPrimary: z.literal(true) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });
  const image = await auth.db.destinationImage.findFirst({ where: { id: imageId, destinationId: id }, select: { id: true } });
  if (!image) return NextResponse.json({ error: "Image not found." }, { status: 404 });
  await auth.db.$transaction(async (tx: Record<string, any>) => {
    await tx.destinationImage.updateMany({ where: { destinationId: id }, data: { isPrimary: false } });
    await tx.destinationImage.update({ where: { id: imageId }, data: { isPrimary: true } });
    await tx.auditLog.create({
      data: { actorId: auth.actorId, action: "destination.image_primary", entityType: "destination", entityId: id, metadata: { imageId } },
    });
  });
  return NextResponse.json({ message: "Primary image updated." });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string; imageId: string }> }) {
  const auth = await requireAuthorityDb();
  if ("error" in auth) return auth.error;
  const { id, imageId } = await params;
  const image = await auth.db.destinationImage.findFirst({ where: { id: imageId, destinationId: id }, select: { id: true, credit: true } });
  if (!image) return NextResponse.json({ error: "Image not found." }, { status: 404 });
  await auth.db.$transaction(async (tx: Record<string, any>) => {
    await tx.destinationImage.delete({ where: { id: imageId } });
    await tx.auditLog.create({
      data: { actorId: auth.actorId, action: "destination.image_removed", entityType: "destination", entityId: id, metadata: { imageId, credit: image.credit } },
    });
  });
  return NextResponse.json({ message: "Image removed and audit-logged." });
}
