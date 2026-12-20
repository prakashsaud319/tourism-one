"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";

interface AdminUser {
  id: string; email: string; role: string; accountStatus: string; authorityLevel: string;
  profile: { displayName?: string; province?: string; homeDistrict?: string } | null;
}
interface Invitation {
  id: string; email: string; status: string; expiresAt: string; createdAt: string;
}

const STATUSES = ["ACTIVE", "PENDING_VERIFICATION", "PENDING_APPROVAL", "SUSPENDED", "REJECTED"];
const selectClass = "h-10 rounded-xl border border-forest-900/15 bg-white px-3 text-sm font-semibold";

export function AdminUsers() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [acceptUrl, setAcceptUrl] = useState("");

  async function load() {
    const [usersRes, invRes] = await Promise.all([
      fetch("/api/admin/users").catch(() => null),
      fetch("/api/admin/invitations").catch(() => null),
    ]);
    if (usersRes?.ok) setUsers((await usersRes.json()).data ?? []);
    else if (usersRes) {
      const payload = await usersRes.json().catch(() => ({}));
      setError(payload.message ?? payload.error ?? "User management needs an authority account and a connected database.");
    }
    if (invRes?.ok) setInvitations((await invRes.json()).data ?? []);
  }
  useEffect(() => { void load(); }, []);

  async function updateStatus(userId: string, accountStatus: string) {
    setError(""); setMessage("");
    const response = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, accountStatus }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) setError(payload.error ?? "Status could not be updated.");
    else { setMessage("Account status updated and audit-logged."); void load(); }
  }

  async function invite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("inviteEmail") ?? "");
    setError(""); setMessage(""); setAcceptUrl("");
    const response = await fetch("/api/admin/invitations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) setError(payload.error ?? "Invitation could not be created.");
    else {
      setAcceptUrl(payload.acceptUrl ?? "");
      setMessage(payload.message ?? "Invitation created.");
      void load();
    }
  }

  return (
    <div className="grid gap-6">
      <Card className="p-6">
        <h2 className="font-display text-2xl text-forest-900">Invite a Tourism Authority member</h2>
        <p className="mt-1 text-sm text-ink/60">
          Super administrators only. The accept link is shown once and expires in 7 days; share it through your own channel.
        </p>
        <form onSubmit={invite} className="mt-4 flex flex-wrap items-end gap-3">
          <div className="grid gap-2">
            <Label htmlFor="inviteEmail">Invitee email</Label>
            <Input id="inviteEmail" name="inviteEmail" type="email" placeholder="officer@example.gov.np" required className="w-72" />
          </div>
          <Button type="submit">Create invitation</Button>
        </form>
        {acceptUrl && (
          <p className="mt-4 break-all rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">
            Accept link (shown once): {acceptUrl}
          </p>
        )}
        {invitations.length > 0 && (
          <ul className="mt-4 space-y-2 text-sm text-ink/70">
            {invitations.map((inv) => (
              <li key={inv.id} className="flex flex-wrap justify-between gap-2 rounded-xl border border-forest-900/10 px-4 py-2">
                <span>{inv.email}</span>
                <span className="font-bold">{inv.status} · expires {new Date(inv.expiresAt).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="p-6">
        <h2 className="font-display text-2xl text-forest-900">Users and account status</h2>
        {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</p>}
        {message && <p role="status" className="mt-3 rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>}
        {users.length === 0 && !error && <p className="mt-3 text-sm text-ink/60">No user records yet, or the database is not connected.</p>}
        <ul className="mt-4 space-y-3">
          {users.map((user) => (
            <li key={user.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-forest-900/10 px-4 py-3">
              <span>
                <strong className="text-forest-900">{user.profile?.displayName ?? user.email}</strong>
                <span className="block text-sm text-ink/60">
                  {user.email} · {user.role}{user.role === "TOURISM_AUTHORITY" ? ` (${user.authorityLevel})` : ""}
                  {user.profile?.homeDistrict ? ` · ${user.profile.homeDistrict}` : ""}
                </span>
              </span>
              <label className="flex items-center gap-2 text-sm font-semibold text-ink/70">
                Status
                <select
                  value={user.accountStatus}
                  onChange={(e) => updateStatus(user.id, e.target.value)}
                  className={selectClass}
                  aria-label={`Account status for ${user.email}`}
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
