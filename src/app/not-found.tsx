import Link from "next/link";
import { Button } from "@/components/ui/button";
export default function NotFound() {
  return <main className="grid min-h-[70vh] place-items-center bg-cream p-8 text-center"><div><p className="text-xs font-black uppercase tracking-[0.18em] text-clay">404 · Off the map</p><h1 className="mt-3 font-display text-5xl text-forest-900">This destination does not exist yet.</h1><p className="mt-4 text-sm text-ink/65">Return to discovery and choose a route that does.</p><Button asChild className="mt-7"><Link href="/discover">Explore destinations</Link></Button></div></main>;
}
