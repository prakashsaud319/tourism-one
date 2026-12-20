export type Locale = "en" | "ne";

export const locales: Array<{ code: Locale; label: string }> = [
  { code: "en", label: "EN" },
  { code: "ne", label: "नेपाली" },
];

/**
 * UI dictionary. Destination and business records stay in their source
 * language until verified translations exist; interface text translates now.
 */
export const dictionary = {
  en: {
    "nav.home": "Home",
    "nav.discover": "Discover",
    "nav.smartMap": "Smart Map",
    "nav.planner": "AI Trip Planner",
    "nav.localConnect": "Local Connect",
    "nav.about": "About",
    "nav.signIn": "Sign In",
    "nav.getStarted": "Get Started",
    "brand.tagline": "Smarter journeys",
    "hero.eyebrow": "One Platform. Every Destination. Smarter Journeys.",
    "hero.title": "Discover More. Travel Smarter.",
    "hero.explore": "Explore destinations",
    "hero.plan": "Plan a trip",
    "home.featured": "Featured destinations",
    "home.featuredNote": "Sample records with visible source and verification status.",
    "home.viewAll": "View all destinations",
    "footer.tagline": "An intelligent tourism coordination platform for Nepal.",
    "footer.explore": "Explore",
    "footer.platform": "Platform",
    "footer.support": "Support",
    "language.label": "Language",
  },
  ne: {
    "nav.home": "गृहपृष्ठ",
    "nav.discover": "गन्तव्यहरू",
    "nav.smartMap": "स्मार्ट नक्सा",
    "nav.planner": "AI यात्रा योजना",
    "nav.localConnect": "स्थानीय सम्पर्क",
    "nav.about": "हाम्रो बारेमा",
    "nav.signIn": "साइन इन",
    "nav.getStarted": "सुरु गर्नुहोस्",
    "brand.tagline": "स्मार्ट यात्रा",
    "hero.eyebrow": "एउटै प्लेटफर्म। हरेक गन्तव्य। स्मार्ट यात्रा।",
    "hero.title": "धेरै खोज्नुहोस्। स्मार्ट यात्रा गर्नुहोस्।",
    "hero.explore": "गन्तव्यहरू हेर्नुहोस्",
    "hero.plan": "यात्रा योजना बनाउनुहोस्",
    "home.featured": "विशेष गन्तव्यहरू",
    "home.featuredNote": "स्रोत र प्रमाणीकरण अवस्था देखिने नमुना अभिलेखहरू।",
    "home.viewAll": "सबै गन्तव्यहरू हेर्नुहोस्",
    "footer.tagline": "नेपालका लागि बुद्धिमान पर्यटन समन्वय प्लेटफर्म।",
    "footer.explore": "अन्वेषण",
    "footer.platform": "प्लेटफर्म",
    "footer.support": "सहायता",
    "language.label": "भाषा",
  },
} as const;

export type TranslationKey = keyof (typeof dictionary)["en"];

export function translate(locale: Locale, key: TranslationKey): string {
  return dictionary[locale][key] ?? dictionary.en[key] ?? key;
}
