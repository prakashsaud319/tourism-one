import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { SmartMap } from "@/components/map/smart-map";
export const metadata: Metadata = { title: "Smart Map" };
export default function SmartMapPage() {
  return <><PageHero eyebrow="Smart Map" title="See where the journey begins." text="An OpenStreetMap foundation for destination, business and community-report locations. Coordinates are sample records until field verification is complete." /><section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"><SmartMap /></section></>;
}
