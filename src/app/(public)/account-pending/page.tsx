import type { Metadata } from "next";
import { Suspense } from "react";
import { StatusCard } from "@/components/forms/auth-screens";
import { PageHero } from "@/components/layout/page-hero";
export const metadata: Metadata = { title: "Pending Verification" };
export default function Page() {
  return <><PageHero eyebrow="Pending Verification" title="Almost there." text="Some accounts need review before full access." /><section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8"><Suspense><StatusCard kind="pending" /></Suspense></section></>;
}
