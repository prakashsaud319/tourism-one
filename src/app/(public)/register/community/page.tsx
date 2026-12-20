import type { Metadata } from "next";
import { RegistrationForm } from "@/components/forms/registration-form";
import { PageHero } from "@/components/layout/page-hero";
export const metadata: Metadata = { title: "Community Registration" };
export default function Page() {
  return <><PageHero eyebrow="Community Registration" title="Join as a community member." text="Share destination information and local reports from your municipality." /><section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8"><RegistrationForm role="community" /></section></>;
}
