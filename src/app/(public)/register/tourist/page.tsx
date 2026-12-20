import type { Metadata } from "next";
import { RegistrationForm } from "@/components/forms/registration-form";
import { PageHero } from "@/components/layout/page-hero";
export const metadata: Metadata = { title: "Tourist Registration" };
export default function Page() {
  return <><PageHero eyebrow="Tourist Registration" title="Create your tourist account." text="Save destinations, plan journeys and connect with verified local businesses across Nepal." /><section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8"><RegistrationForm role="tourist" /></section></>;
}
