import type { Metadata } from "next";
import { Suspense } from "react";
import { StatusCard } from "@/components/forms/auth-screens";
import { PageHero } from "@/components/layout/page-hero";
export const metadata: Metadata = { title: "Unauthorized" };
export default function Page() {
  return <><PageHero eyebrow="Unauthorized" title="That workspace is not for your role." text="Permissions are enforced on the server for every role." /><section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8"><Suspense><StatusCard kind="unauthorized" /></Suspense></section></>;
}
