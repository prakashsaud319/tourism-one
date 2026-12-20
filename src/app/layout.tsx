import type { Metadata, Viewport } from "next";
import "./globals.css";
import { RegisterServiceWorker } from "@/components/pwa/register-service-worker";
export const metadata: Metadata = {
  title: { default: "TOURISM ONE — Discover More. Travel Smarter.", template: "%s | TOURISM ONE" },
  description: "Explore destinations, connect with local communities and plan meaningful journeys through one intelligent tourism platform.",
  manifest: "/manifest.webmanifest",
};
export const viewport: Viewport = { themeColor: "#123524" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><RegisterServiceWorker />{children}</body></html>;
}
