import type { Metadata } from "next";
import { IntelligencePanel } from "@/components/dashboards/intelligence-panel";
export const metadata: Metadata = { title: "Authority Intelligence" };
export default function Page() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl text-forest-900">Tourism authority intelligence</h1>
      <p className="mt-2 max-w-3xl text-ink/65">
        Evidence-based analytics from held platform records only. Every statistic names its
        scope and source; coverage gaps are platform data gaps, never confirmed shortages.
      </p>
      <div className="mt-8"><IntelligencePanel /></div>
    </main>
  );
}
