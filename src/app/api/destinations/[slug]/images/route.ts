import { NextResponse } from "next/server";
import { getDestination } from "@/modules/destinations/data";
import { getDb } from "@/services/database/client";

/** Public gallery: database images with credit/licence, else the labelled sample hero. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = await getDb();
  if (db) {
    try {
      const destination = await db.destination.findUnique({ where: { slug }, select: { id: true } });
      if (destination) {
        const images = await db.destinationImage.findMany({
          where: { destinationId: destination.id },
          orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
          select: { id: true, url: true, altText: true, credit: true, licence: true, isPrimary: true },
        });
        if (images.length) return NextResponse.json({ data: images, source: "database" });
      }
    } catch {
      // fall through to labelled sample image
    }
  }
  const sample = getDestination(slug);
  if (!sample) return NextResponse.json({ error: "Destination not found." }, { status: 404 });
  return NextResponse.json({
    data: [{
      id: `sample-${sample.slug}`,
      url: sample.imageUrl,
      altText: sample.name,
      credit: sample.imageSource,
      licence: "Sample image - replace with licensed media before launch",
      isPrimary: true,
    }],
    source: "sample",
  });
}
