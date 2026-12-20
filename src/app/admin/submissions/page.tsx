import type { Metadata } from "next";
import { AdminSubmissions } from "@/components/dashboard/admin-submissions";
export const metadata: Metadata = { title: "Destination Submissions" };
export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl text-forest-900">Destination submissions</h1>
      <p className="mt-2 text-ink/65">Community and business suggestions. Approval creates a pending record; verification is a separate decision.</p>
      <div className="mt-8"><AdminSubmissions /></div>
    </main>
  );
}
