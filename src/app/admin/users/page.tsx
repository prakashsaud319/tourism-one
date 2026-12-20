import type { Metadata } from "next";
import { AdminUsers } from "@/components/dashboard/admin-users";
export const metadata: Metadata = { title: "User Management" };
export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl text-forest-900">User management</h1>
      <p className="mt-2 text-ink/65">Authority invitations, account statuses and audit-logged changes.</p>
      <div className="mt-8"><AdminUsers /></div>
    </main>
  );
}
