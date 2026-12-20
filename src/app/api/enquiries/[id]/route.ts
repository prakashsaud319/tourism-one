import { NextResponse } from "next/server";
import { z } from "zod";
import { enquiryReplySchema } from "@/schemas/forms";
import { requireAccount } from "@/modules/authentication/account";
import { notify } from "@/modules/notifications/notify";

async function ownEnquiry(account: any, id: string) {
  return account.db.enquiry.findFirst({
    where: { id, business: { ownerId: account.accountId } },
    include: { business: { select: { name: true } } },
  });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const account = await requireAccount();
  if ("error" in account) return NextResponse.json(account.error!.body, { status: account.error!.status });
  const { id } = await params;
  const enquiry = await ownEnquiry(account, id);
  if (!enquiry) return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  const parsed = enquiryReplySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });
  const updated = await account.db!.enquiry.update({
    where: { id },
    data: { reply: parsed.data.reply, status: "REPLIED", repliedAt: new Date() },
    select: { id: true, status: true, repliedAt: true },
  });
  await notify(account.db!, {
    userId: enquiry.senderId,
    type: "enquiry.replied",
    title: `${enquiry.business.name} replied to your enquiry`,
    body: parsed.data.reply.slice(0, 180),
    href: "/tourist/enquiries",
  }).catch(() => undefined);
  return NextResponse.json({ data: updated, message: "Reply sent." });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const account = await requireAccount();
  if ("error" in account) return NextResponse.json(account.error!.body, { status: account.error!.status });
  const { id } = await params;
  const enquiry = await ownEnquiry(account, id);
  if (!enquiry) return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  const parsed = z.object({ status: z.literal("CLOSED") }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });
  await account.db!.enquiry.update({ where: { id }, data: { status: "CLOSED" } });
  return NextResponse.json({ message: "Enquiry closed." });
}
