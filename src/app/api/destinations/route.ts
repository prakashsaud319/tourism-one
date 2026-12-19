import { NextResponse } from "next/server";
import { searchDestinations } from "@/modules/destinations/data";
import { destinationSearchSchema } from "@/schemas/forms";
export function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = destinationSearchSchema.safeParse({ q: url.searchParams.get("q") ?? "", category: url.searchParams.get("category") ?? "All" });
  if (!parsed.success) return NextResponse.json({ error: "Invalid search parameters." }, { status: 400 });
  const data = searchDestinations(parsed.data.q, parsed.data.category);
  return NextResponse.json({ data, meta: { count: data.length, source: "phase-1-sample", verified: false } });
}
