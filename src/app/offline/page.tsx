import type { Metadata } from "next";
import Link from "next/link";
import { WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "Offline" };

export default function OfflinePage() {
  return (
    <main className="grid min-h-screen place-items-center bg-cream px-4">
      <Card className="max-w-lg p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-sand text-clay">
          <WifiOff className="h-7 w-7" />
        </span>
        <h1 className="mt-5 font-display text-4xl text-forest-900">You are offline</h1>
        <p className="mt-3 text-sm leading-6 text-ink/65">
          This page was not saved for offline use yet. Destination pages you opened or saved
          for offline remain available without a connection.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild><Link href="/discover">Saved destinations</Link></Button>
          <Button asChild variant="outline"><Link href="/">Home</Link></Button>
        </div>
      </Card>
    </main>
  );
}
