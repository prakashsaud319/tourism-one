import type { Metadata } from "next";
import { VerifyEmailCard } from "@/components/forms/auth-screens";
import { PageHero } from "@/components/layout/page-hero";
export const metadata: Metadata = { title: "Email Verification" };
export default function Page() {
  return <><PageHero eyebrow="Email Verification" title="Check your inbox." text="Email verification protects your account and confirms we can reach you." /><section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8"><VerifyEmailCard /></section></>;
}
