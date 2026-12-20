"use client";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import type { RoleConfig } from "@/modules/authentication/roles";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { NotificationBell } from "./notifications-panel";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { LocaleProvider, useLocale } from "@/i18n/locale-provider";
import { roleText, sectionText } from "@/i18n/dashboard";
export function DashboardShell(props: { config: RoleConfig; activeSlug: string; children: React.ReactNode }) {
  return <LocaleProvider><DashboardShellInner {...props} /></LocaleProvider>;
}

function DashboardShellInner({ config, activeSlug, children }: { config: RoleConfig; activeSlug: string; children: React.ReactNode }) {
  const { locale } = useLocale();
  const role = roleText(config.role, locale);
  return (
    <div className="min-h-screen bg-[#f3efe5]">
      <div className="border-b border-forest-900/10 bg-forest-900 text-cream">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-cream/80 hover:text-white"><ArrowLeft className="h-4 w-4" /> TOURISM ONE</Link>
          <span className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-gold"><ShieldCheck className="h-4 w-4" /> Development preview</span>
            <LanguageSwitcher /><NotificationBell href={`${config.path}/notifications`} />
          </span>
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[280px_1fr] lg:px-8 lg:py-10">
        <aside className="h-fit rounded-xl2 border border-forest-900/10 bg-white p-4 shadow-card lg:sticky lg:top-6">
          <Badge tone="sand">{role?.audience ?? config.audience}</Badge>
          <h1 className="mt-4 font-display text-3xl leading-tight text-forest-900">{role?.title ?? config.title}</h1>
          <p className="mt-3 text-sm leading-6 text-ink/65">{role?.summary ?? config.summary}</p>
          <nav className="mt-6 grid gap-1" aria-label={`${role?.title ?? config.title} navigation`}>
            {config.sections.map((section) => {
              const href = section.slug === "overview" ? config.path : `${config.path}/${section.slug}`;
              return <Link key={section.slug} href={href} className={cn("rounded-xl px-4 py-3 text-sm font-semibold transition hover:bg-forest-50", activeSlug === section.slug ? "bg-forest-800 text-white hover:bg-forest-800" : "text-ink/72")}>{sectionText(config.role, section.slug, locale)?.label ?? section.label}</Link>;
            })}
          </nav>
        </aside>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
