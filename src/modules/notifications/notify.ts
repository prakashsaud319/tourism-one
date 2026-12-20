type Db = Record<string, any>;

export interface NotificationInput {
  userId: string;
  type: string;
  title: string;
  body: string;
  href?: string;
}

/** Create one in-app notification. Works with a Prisma client or transaction. */
export async function notify(db: Db, input: NotificationInput) {
  await db.notification.create({
    data: { userId: input.userId, type: input.type, title: input.title, body: input.body, href: input.href ?? null },
  });
}

/** Notify every active Tourism Authority account (new submissions to review). */
export async function notifyAuthorities(db: Db, input: Omit<NotificationInput, "userId">) {
  const authorities = await db.user.findMany({
    where: { role: "TOURISM_AUTHORITY", isActive: true },
    select: { id: true },
  });
  for (const authority of authorities) {
    await notify(db, { ...input, userId: authority.id });
  }
  return authorities.length;
}

export function decisionNotification(decision: string, subject: string) {
  if (decision === "APPROVE") {
    return { title: `${subject} approved`, body: "Your submission was reviewed and approved. Thank you for contributing verified information." };
  }
  if (decision === "REJECT") {
    return { title: `${subject} not approved`, body: "Your submission was reviewed and not approved. Check the reviewer notes and resubmit with stronger evidence if needed." };
  }
  return { title: `More evidence requested for ${subject}`, body: "A reviewer needs more evidence before deciding. Please add dated photos, documents or an official source." };
}
