import type { Metadata } from "next";
import { Suspense } from "react";
import { StatusCard } from "@/components/forms/auth-screens";
import { PageHero } from "@/components/layout/page-hero";
export const metadata: Metadata = { title: "Account Suspended" };
export default function Page() {
  return <><PageHero eyebrow="Account Suspended" title="Access paused." text="Suspended accounts cannot use protected features." /><section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8"><Suspense><StatusCard kind="suspended" /></Suspense></section></>;
}
