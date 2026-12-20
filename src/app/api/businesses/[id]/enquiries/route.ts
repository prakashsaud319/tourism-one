import { NextResponse } from "next/server";
import { enquirySchema } from "@/schemas/forms";
import { requireAccount } from "@/modules/authentication/account";
import { notify } from "@/modules/notifications/notify";

/** Tourists enquire only to VERIFIED businesses, so messages never go to sample or unreviewed listings. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const account = await requireAccount();
  if ("error" in account) return NextResponse.json(account.error!.body, { status: account.error!.status });
  const { id } = await params;
  const business = await account.db!.business.findUnique({
    where: { id },
    select: { id: true, name: true, ownerId: true, verificationStatus: true },
  });
  if (!business) return NextResponse.json({ error: "Business not found." }, { status: 404 });
  if (business.verificationStatus !== "VERIFIED") {
    return NextResponse.json({ error: "Enquiries open once this business is verified." }, { status: 409 });
  }
  if (business.ownerId === account.accountId) {
    return NextResponse.json({ error: "You cannot enquire to your own listing." }, { status: 400 });
  }
  const parsed = enquirySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed.", issues: parsed.error.issues }, { status: 400 });
  const enquiry = await account.db!.enquiry.create({
    data: {
      businessId: business.id,
      senderId: account.accountId,
      message: parsed.data.message,
      contactEmail: parsed.data.contactEmail || null,
      preferredDate: parsed.data.preferredDate ? new Date(parsed.data.preferredDate) : null,
      partySize: parsed.data.partySize ?? null,
    },
    select: { id: true, status: true, createdAt: true },
  });
  await notify(account.db!, {
    userId: business.ownerId,
    type: "enquiry.new",
    title: `New enquiry for ${business.name}`,
    body: parsed.data.message.slice(0, 180),
    href: "/business/enquiries",
  }).catch(() => undefined);
  return NextResponse.json({ data: enquiry, message: "Enquiry sent. The business can reply from its portal." }, { status: 201 });
}
