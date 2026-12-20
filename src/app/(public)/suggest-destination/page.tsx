import type { Metadata } from "next";
import { SubmissionForm } from "@/components/destinations/submission-form";
import { PageHero } from "@/components/layout/page-hero";
export const metadata: Metadata = { title: "Suggest a Destination" };
export default function Page() {
  return <><PageHero eyebrow="Contribute" title="Suggest a destination." text="Community members and local businesses can propose places with coordinates and sources. Authorities review every suggestion before it becomes a verified record." /><section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8"><SubmissionForm /></section></>;
}
