"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Menu, X } from "lucide-react";
import { useState } from "react";
import { appConfig } from "@/config/app";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "./language-switcher";
import { useLocale } from "@/i18n/locale-provider";
import type { TranslationKey } from "@/i18n/dictionary";

const navKeys: Record<string, TranslationKey> = {
  "/": "nav.home", "/discover": "nav.discover", "/smart-map": "nav.smartMap",
  "/ai-trip-planner": "nav.planner", "/local-connect": "nav.localConnect", "/about": "nav.about",
};
export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { t } = useLocale();
  return (
    <header className="sticky top-0 z-50 border-b border-forest-900/10 bg-cream/92 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="TOURISM ONE home">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-forest-800 text-cream"><Compass className="h-5 w-5" /></span>
          <span className="leading-none"><span className="block text-[17px] font-black tracking-[0.14em] text-forest-900">TOURISM ONE</span><span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-clay">{t("brand.tagline")}</span></span>
        </Link>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {appConfig.navigation.map((item) => (
            <Link key={item.href} href={item.href} className={cn("rounded-full px-3.5 py-2 text-sm font-semibold text-ink/72 transition hover:bg-forest-50 hover:text-forest-900", pathname === item.href && "bg-forest-50 text-forest-900")}>{navKeys[item.href] ? t(navKeys[item.href]) : item.label}</Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <LanguageSwitcher />
          <Button asChild variant="ghost"><Link href="/sign-in">{t("nav.signIn")}</Link></Button>
          <Button asChild><Link href="/get-started">{t("nav.getStarted")}</Link></Button>
        </div>
        <button className="grid h-11 w-11 place-items-center rounded-full border border-forest-900/15 lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle navigation">{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <nav className="border-t border-forest-900/10 bg-cream px-4 py-4 lg:hidden" aria-label="Mobile">
          <div className="grid gap-1">
            {appConfig.navigation.map((item) => <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className="rounded-xl px-4 py-3 font-semibold hover:bg-forest-50">{navKeys[item.href] ? t(navKeys[item.href]) : item.label}</Link>)}
            <div className="mt-3"><LanguageSwitcher /></div>
            <div className="mt-3 grid grid-cols-2 gap-3"><Button asChild variant="outline"><Link href="/sign-in">{t("nav.signIn")}</Link></Button><Button asChild><Link href="/get-started">{t("nav.getStarted")}</Link></Button></div>
          </div>
        </nav>
      )}
    </header>
  );
}
