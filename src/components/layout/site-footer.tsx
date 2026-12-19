import Link from "next/link";
import { Compass } from "lucide-react";
const columns = [
  { title: "Platform", links: [["Discover", "/discover"], ["Smart Map", "/smart-map"], ["AI Trip Planner", "/ai-trip-planner"], ["Local Connect", "/local-connect"]] },
  { title: "Workspaces", links: [["Tourist", "/tourist"], ["Local Business", "/business"], ["Community", "/community"], ["Authority", "/admin"]] },
  { title: "Company", links: [["About", "/about"], ["Contact", "/contact"], ["Support", "/support"], ["Privacy", "/privacy"], ["Terms", "/terms"]] },
] as const;
export function SiteFooter() {
  return (
    <footer className="bg-forest-900 text-cream">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.4fr_repeat(3,1fr)] lg:px-8">
        <div>
          <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-cream text-forest-900"><Compass className="h-5 w-5" /></span><strong className="tracking-[0.14em]">TOURISM ONE</strong></div>
          <p className="mt-5 max-w-sm text-sm leading-6 text-cream/72">One Platform. Every Destination. Smarter Journeys. Built first for Nepal, with source and verification status kept visible.</p>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-gold">Phase 1 foundation preview</p>
        </div>
        {columns.map((column) => (
          <div key={column.title}><h3 className="text-sm font-bold uppercase tracking-[0.14em] text-cream/60">{column.title}</h3><ul className="mt-4 space-y-3 text-sm">{column.links.map(([label, href]) => <li key={href}><Link className="text-cream/82 hover:text-white" href={href}>{label}</Link></li>)}</ul></div>
        ))}
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-cream/55">© {new Date().getFullYear()} TOURISM ONE. Sample records are labelled and must be verified before public launch.</div>
    </footer>
  );
}
