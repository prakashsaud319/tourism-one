export const appConfig = {
  name: "TOURISM ONE",
  tagline: "One Platform. Every Destination. Smarter Journeys.",
  countryFocus: "Nepal",
  demoMode: process.env.NEXT_PUBLIC_DEMO_MODE !== "false",
  navigation: [
    { label: "Home", href: "/" },
    { label: "Discover", href: "/discover" },
    { label: "Smart Map", href: "/smart-map" },
    { label: "AI Trip Planner", href: "/ai-trip-planner" },
    { label: "Local Connect", href: "/local-connect" },
    { label: "About", href: "/about" },
  ],
} as const;
