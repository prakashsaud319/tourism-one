"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Search, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/i18n/locale-provider";

export function HomeHero() {
  const { t, locale } = useLocale();
  return (
    <section className="relative isolate overflow-hidden bg-forest-900 text-cream">
        <Image src="https://www.traveltalk.dk/wp-content/uploads/2024/09/Himalaya-village-Nepal.jpg" alt="Himalayan village beneath snow-covered mountains in Nepal" fill priority sizes="100vw" className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-forest-900/92 via-forest-900/72 to-forest-900/20" />
        <div className="mx-auto flex min-h-[720px] max-w-7xl flex-col justify-center px-4 py-20 sm:px-6 lg:px-8">
          <Badge tone="sand" className="w-fit">{t("hero.eyebrow")}</Badge>
          <h1 className="mt-6 max-w-3xl font-display text-6xl leading-[0.95] sm:text-7xl lg:text-8xl">{t("hero.title")}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-cream/82">Explore destinations, connect with local communities and plan meaningful journeys through one intelligent tourism platform.</p>
          <form action="/discover" className="mt-9 flex max-w-2xl flex-col gap-3 rounded-[1.4rem] bg-cream p-3 shadow-soft sm:flex-row">
            <label className="relative flex-1"><span className="sr-only">Search destinations</span><Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink/40" /><input name="q" placeholder={locale === "ne" ? "खप्तड, रारा, पोखरा खोज्नुहोस्..." : "Search Khaptad, Rara, Pokhara..."} className="h-12 w-full rounded-full bg-white pl-12 pr-4 text-sm text-ink outline-none ring-clay focus:ring-2" /></label>
            <Button type="submit" variant="accent" size="lg">Search</Button>
          </form>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="/discover">{t("hero.explore")} <ArrowRight className="h-4 w-4" /></Link></Button>
            <Button asChild variant="light" size="lg"><Link href="/ai-trip-planner">{t("hero.plan")}</Link></Button>
          </div>
          <p className="mt-8 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.13em] text-cream/65"><ShieldCheck className="h-4 w-4 text-gold" /> Sample records are labelled until verified</p>
        </div>
      </section>
  );
}
