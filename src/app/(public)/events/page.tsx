import type { Metadata } from "next";
import { EventsPanel } from "@/components/community/events-panel";
import { PageHero } from "@/components/layout/page-hero";
export const metadata: Metadata = { title: "Community Events" };
export default function Page() {
  return <><PageHero eyebrow="Community" title="Local events, verified before promoted." text="Festivals and community programmes submitted by local members and reviewed by tourism authorities. Past events are never shown as upcoming." /><section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"><EventsPanel /></section></>;
}
