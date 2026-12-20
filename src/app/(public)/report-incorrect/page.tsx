import type { Metadata } from "next";
import { CorrectionForm } from "@/components/community/correction-form";
import { PageHero } from "@/components/layout/page-hero";
export const metadata: Metadata = { title: "Report Incorrect Information" };
export default async function Page({ searchParams }: { searchParams: Promise<{ slug?: string }> }) {
  const { slug = "" } = await searchParams;
  return <><PageHero eyebrow="Reliability" title="Report incorrect information." text="Help keep destination and business records accurate. Authorized reviewers check every correction before anything changes." /><section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8"><CorrectionForm initialSlug={slug} /></section></>;
}
