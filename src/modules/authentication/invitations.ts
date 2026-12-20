import { createHash, randomBytes } from "node:crypto";

/**
 * Authority invitations: the raw token is shown once in the accept link;
 * only its SHA-256 hash is stored, so a database leak cannot mint admins.
 */
export function createInvitationToken(): { token: string; tokenHash: string } {
  const token = randomBytes(32).toString("base64url");
  return { token, tokenHash: hashInvitationToken(token) };
}

export function hashInvitationToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function invitationExpiry(days = 7): Date {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

export function isInvitationUsable(
  invitation: { status: string; expiresAt: Date | string },
  now = new Date(),
): boolean {
  return invitation.status === "PENDING" && new Date(invitation.expiresAt).getTime() > now.getTime();
}
