"use client";
import { Button } from "@/components/ui/button";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <main className="grid min-h-[60vh] place-items-center bg-cream p-8 text-center"><div><h1 className="font-display text-4xl text-forest-900">Something interrupted this journey.</h1><p className="mt-3 text-sm text-ink/65">The page could not be displayed. Try again, or return to the homepage.</p><Button className="mt-6" onClick={reset}>Try again</Button></div></main>;
}
