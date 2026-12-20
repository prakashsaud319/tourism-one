import { NextResponse } from "next/server";
import { requireAccount } from "@/modules/authentication/account";
import { destinations } from "@/modules/destinations/data";
import { findPossibleDuplicates } from "@/modules/destinations/intelligence";
import { destinationSubmissionSchema } from "@/schemas/forms";

/** Community/business destination suggestions. Never auto-verified:
 *  every submission enters PENDING_REVIEW for authority decision. */
export async function POST(request: Request) {
  const account = await requireAccount();
  if (account.error) return NextResponse.json(account.error.body, { status: account.error.status });
  if (account.user!.role === "TOURIST") {
    return NextResponse.json(
      { error: "Destination suggestions come from community members and local businesses. Register with one of those roles to contribute." },
      { status: 403 },
    );
  }
  const parsed = destinationSubmissionSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid submission." }, { status: 400 });
  }
  const duplicates = findPossibleDuplicates(destinations, parsed.data)
    .map((d) => ({ name: d.name, slug: d.slug }));
  const submission = await account.db!.destinationSubmission.create({
    data: {
      submitterId: account.accountId,
      name: parsed.data.name,
      summary: parsed.data.summary,
      description: parsed.data.description,
      district: parsed.data.district,
      province: parsed.data.province,
      municipality: parsed.data.municipality || null,
      category: parsed.data.category,
      tourismTypes: parsed.data.tourismTypes,
      latitude: parsed.data.latitude,
      longitude: parsed.data.longitude,
      sourceNote: parsed.data.sourceNote,
      imageUrl: parsed.data.imageUrl || null,
    },
  });
  return NextResponse.json({
    data: { id: submission.id, status: submission.status },
    possibleDuplicates: duplicates,
    message: duplicates.length
      ? "Submitted for review. Possible duplicates were flagged for the reviewer."
      : "Submitted for review. It will not appear as verified until an authority approves it.",
  }, { status: 201 });
}
