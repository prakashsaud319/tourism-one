"use client";
import { Globe } from "lucide-react";
import { locales } from "@/i18n/dictionary";
import { useLocale } from "@/i18n/locale-provider";
import { cn } from "@/lib/utils";

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useLocale();
  return (
    <div className="flex items-center gap-1 rounded-full border border-forest-900/15 bg-white p-1" role="group" aria-label={t("language.label")}>
      <Globe className="ml-1.5 h-4 w-4 text-ink/50" aria-hidden />
      {locales.map((item) => (
        <button
          key={item.code}
          onClick={() => setLocale(item.code)}
          aria-pressed={locale === item.code}
          className={cn(
            "rounded-full px-2.5 py-1 text-xs font-black transition",
            locale === item.code ? "bg-forest-800 text-white" : "text-ink/60 hover:text-forest-900",
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
