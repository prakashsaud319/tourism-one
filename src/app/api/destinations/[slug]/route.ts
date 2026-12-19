import { NextResponse } from "next/server";
import { getDestination } from "@/modules/destinations/data";
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const destination = getDestination((await params).slug);
  if (!destination) return NextResponse.json({ error: "Destination not found." }, { status: 404 });
  return NextResponse.json({ data: destination, meta: { source: "phase-1-sample", verified: false } });
}
