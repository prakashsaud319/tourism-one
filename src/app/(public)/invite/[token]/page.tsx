import type { Metadata } from "next";
import { InviteAcceptForm } from "@/components/forms/auth-screens";
import { PageHero } from "@/components/layout/page-hero";
export const metadata: Metadata = { title: "Authority Invitation" };
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <><PageHero eyebrow="Authority Invitation" title="Accept your invitation." text="Tourism Authority access is granted only by invitation from an administrator." /><section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8"><InviteAcceptForm token={token} /></section></>;
}
