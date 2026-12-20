import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { LocaleProvider } from "@/i18n/locale-provider";
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <LocaleProvider><SiteHeader /><main>{children}</main><SiteFooter /></LocaleProvider>;
}
