import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "TOURISM ONE — Discover More. Travel Smarter.", template: "%s | TOURISM ONE" },
  description: "Explore destinations, connect with local communities and plan meaningful journeys through one intelligent tourism platform.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
