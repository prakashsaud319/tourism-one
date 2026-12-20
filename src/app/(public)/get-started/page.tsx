import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
export const metadata: Metadata = { title: "Get Started" };
const options = [
  { href: "/register/tourist", title: "Tourist", text: "Save destinations, plan journeys and connect with verified local businesses." },
  { href: "/register/business", title: "Local Business", text: "List your hotel, homestay, restaurant, guiding or transport service. Starts pending verification." },
  { href: "/register/community", title: "Community Member", text: "Share destination information and local reports from your municipality." },
];
export default function Page() {
  return (
    <>
      <PageHero eyebrow="Get Started" title="Choose how you will use TOURISM ONE." text="Register with the role that fits you. Tourism Authority accounts are invitation-only and never self-assigned." />
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          {options.map((option) => (
            <Link key={option.href} href={option.href} className="rounded-xl2 border border-forest-900/12 bg-white p-6 shadow-card transition hover:border-clay">
              <h2 className="font-display text-2xl text-forest-900">{option.title}</h2>
              <p className="mt-2 leading-6 text-ink/65">{option.text}</p>
              <span className="mt-4 inline-block font-black text-clay">Register →</span>
            </Link>
          ))}
        </div>
        <p className="mt-6 text-sm text-ink/60">
          Already registered? <Link href="/sign-in" className="font-bold text-forest-800 underline">Sign in</Link>
        </p>
      </section>
    </>
  );
}
