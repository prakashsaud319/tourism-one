import type { Metadata } from "next";
import { InclusivePanel } from "@/components/accessibility/inclusive-panel";
import { PageHero } from "@/components/layout/page-hero";
export const metadata: Metadata = { title: "Accessibility & Responsible Travel" };
export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="Inclusive tourism"
        title="Know before you go — honestly."
        text="Attribute-level accessibility information with evidenced, not-available and unknown states, plus responsible-travel guidance. No unsupported accessible or sustainable labels."
      />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <InclusivePanel />
      </section>
    </>
  );
}
