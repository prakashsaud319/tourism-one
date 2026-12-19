import type { Metadata } from "next";
import { AuthForm } from "@/components/forms/auth-form";
import { PageHero } from "@/components/layout/page-hero";
export const metadata: Metadata = { title: "Get Started" };
export default function Page() {
  return <><PageHero eyebrow="Get Started" title="Choose how you will use TOURISM ONE." text="Create one account, then work through the role that fits you: tourist, local business, community member or tourism authority." /><section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8"><AuthForm mode="get-started" /></section></>;
}
