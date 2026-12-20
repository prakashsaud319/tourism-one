import { NextResponse } from "next/server";
import { findDestination } from "@/modules/destinations/repository";
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const result = await findDestination((await params).slug);
  if (!result.data) return NextResponse.json({ error: "Destination not found." }, { status: 404 });
  return NextResponse.json({ data: result.data, meta: { source: result.source, verified: result.data.verificationStatus === "VERIFIED" } });
}
