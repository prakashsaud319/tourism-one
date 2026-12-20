import { NextResponse } from "next/server";
import { intelligenceOverview, overviewToCsv } from "@/modules/analytics/intelligence";

/** CSV/JSON export with title, date, scope, source and limitations.
 *  No private contacts or reviewer notes. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const format = url.searchParams.get("format") ?? "csv";
  const province = url.searchParams.get("province") ?? undefined;
  const overview = intelligenceOverview(province);
  if (format === "json") {
    return NextResponse.json({
      title: "TOURISM ONE authority intelligence export",
      ...overview,
      limitations: "Held SAMPLE records only; not official tourism statistics. Coverage gaps are platform data gaps.",
    });
  }
  return new NextResponse(overviewToCsv(overview), {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": 'attachment; filename="tourism-one-intelligence.csv"',
    },
  });
}
