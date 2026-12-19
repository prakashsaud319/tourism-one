import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { TripPlanner } from "@/components/forms/trip-planner";
export const metadata: Metadata = { title: "AI Trip Planner" };
export default function PlannerPage() {
  return <><PageHero eyebrow="AI Trip Planner" title="Plan the shape of the journey first." text="The Phase 1 planner creates a transparent rule-based outline. Gemini generation, live availability and verified local listings connect in Phase 2." /><section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"><TripPlanner /></section></>;
}
