import { Badge } from "@/components/ui/badge";
export function PageHero({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return <section className="border-b border-forest-900/10 bg-[#f3efe5]"><div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"><Badge tone="sand">{eyebrow}</Badge><h1 className="mt-5 max-w-4xl font-display text-5xl leading-tight text-forest-900 sm:text-6xl">{title}</h1><p className="mt-5 max-w-3xl text-base leading-7 text-ink/68">{text}</p></div></section>;
}
