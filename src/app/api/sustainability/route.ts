import { NextResponse } from "next/server";
import { sustainabilityOverview } from "@/modules/accessibility/profile";

export async function GET() {
  return NextResponse.json({ data: sustainabilityOverview() });
}
