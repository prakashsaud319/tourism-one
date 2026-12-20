import { NextResponse } from "next/server";
import { listDestinations } from "@/modules/destinations/repository";
import { destinationSearchSchema } from "@/schemas/forms";
export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = destinationSearchSchema.safeParse({ q: url.searchParams.get("q") ?? "", category: url.searchParams.get("category") ?? "All" });
  if (!parsed.success) return NextResponse.json({ error: "Invalid search parameters." }, { status: 400 });
  const result = await listDestinations(parsed.data.q, parsed.data.category);
  return NextResponse.json({ data: result.data, meta: { count: result.data.length, source: result.source, verified: result.verified } });
}
