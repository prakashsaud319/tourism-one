import type { Metadata } from "next";
import { TravelAssistant } from "@/components/ai/travel-assistant";
import { PageHero } from "@/components/layout/page-hero";
export const metadata: Metadata = { title: "AI Travel Assistant" };
export default function Page() {
  return <><PageHero eyebrow="AI Travel Assistant" title="Plan with real records, not invented facts." text="Tell the assistant your days, budget and interests. Recommendations come from the destination catalogue with verification status shown; prices and availability are never fabricated." /><section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"><TravelAssistant /></section></>;
}
