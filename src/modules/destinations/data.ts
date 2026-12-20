import type { Destination, LocalExperience } from "@/types/domain";
import { catalogueDestinations } from "./catalogue";
import { sudurpashchimDestinations } from "./sudurpashchim";

const sampleSource = "Phase 1 sample record for interface development. Replace with an official or field-verified source before public launch.";

export const destinations: Destination[] = [
  {
    id: "dest-khaptad", slug: "khaptad-national-park", name: "Khaptad National Park",
    district: "Bajhang / Bajura / Achham / Doti", province: "Sudurpashchim", category: "National Park",
    summary: "High grasslands, forests and sacred sites in Nepal's far west.",
    description: "Khaptad is known for rolling high-altitude meadows, mixed forest, wetlands and religious sites associated with Khaptad Baba. It is a strong anchor destination for responsible nature and pilgrimage tourism in Sudurpashchim.",
    imageUrl: "https://asianheritagetreks.com/wp-content/uploads/2023/02/Khaptad-national-park-1-1-1500x1000.jpg",
    imageSource: "Sample image via Asian Heritage Treks; replace with licensed media before launch.",
    latitude: 29.3833, longitude: 81.1667,
    facilities: ["Trail information", "Park entry point", "Local guides", "Basic lodging nearby"],
    experiences: ["Grassland walks", "Birdwatching", "Pilgrimage visits", "Village stays"],
    bestSeason: "Spring and autumn; confirm current weather and trail conditions before travel.",
    accessNote: "Road and trail access can change seasonally. Verify the latest route locally.",
    source: sampleSource, verificationStatus: "SAMPLE", lastUpdated: "2026-12-19", featured: true,
  },
  {
    id: "dest-rara", slug: "rara-lake", name: "Rara Lake",
    district: "Mugu", province: "Karnali", category: "Lake",
    summary: "Nepal's largest lake, framed by pine forest and Himalayan ridges.",
    description: "Rara Lake sits inside Rara National Park and is valued for its clear water, forest shoreline and mountain setting. Tourism planning here needs careful attention to waste, water and community benefit.",
    imageUrl: "https://peregrinetreks.com/wp-content/uploads/2022/03/Rara-Lake.jpg",
    imageSource: "Sample image via Peregrine Treks; replace with licensed media before launch.",
    latitude: 29.5167, longitude: 82.0833,
    facilities: ["Park information", "Walking trails", "Local lodging", "Guide services"],
    experiences: ["Lakeshore walks", "Nature photography", "Village culture", "Forest trails"],
    bestSeason: "Spring and autumn are commonly preferred; verify weather and transport before travel.",
    accessNote: "Access usually combines flights or long road travel with walking. Confirm current schedules.",
    source: sampleSource, verificationStatus: "SAMPLE", lastUpdated: "2026-12-19", featured: true,
  },
  {
    id: "dest-badimalika", slug: "badimalika", name: "Badimalika",
    district: "Bajura", province: "Sudurpashchim", category: "Sacred Landscape",
    summary: "A revered highland temple landscape reached through remote mountain trails.",
    description: "Badimalika is an important pilgrimage destination in Bajura, set in open highland terrain. A digital platform can help visitors prepare for altitude, weather, trail conditions and respectful conduct.",
    imageUrl: "https://english.makalukhabar.com/wp-content/uploads/2025/08/Badimalika-mk-1.jpg",
    imageSource: "Sample image via Makalu Khabar; replace with licensed media before launch.",
    latitude: 29.35, longitude: 81.43,
    facilities: ["Pilgrimage trail", "Seasonal shelters", "Local guides", "Village services"],
    experiences: ["Pilgrimage", "Highland trekking", "Cultural learning", "Sunrise viewpoints"],
    bestSeason: "Seasonal pilgrimage periods and fair-weather months; confirm locally before travel.",
    accessNote: "Remote trail conditions and weather require current local confirmation.",
    source: sampleSource, verificationStatus: "SAMPLE", lastUpdated: "2026-12-19", featured: true,
  },
  {
    id: "dest-api-nampa", slug: "api-nampa-conservation-area", name: "Api Nampa Conservation Area",
    district: "Darchula", province: "Sudurpashchim", category: "Conservation Area",
    summary: "Remote Himalayan valleys, villages and biodiversity near Nepal's western frontier.",
    description: "Api Nampa protects a remote mountain landscape in Darchula, including settlements whose livelihoods and culture are closely tied to the terrain. It is well suited to community-led, low-impact tourism development.",
    imageUrl: "https://www.vivaanadventure.com/wp-content/uploads/2019/04/Api-Nampa-Conservation-Area-1.jpg",
    imageSource: "Sample image via Vivaan Adventure; replace with licensed media before launch.",
    latitude: 29.9, longitude: 80.9,
    facilities: ["Community trails", "Village stays", "Local guides", "Conservation information"],
    experiences: ["Village trekking", "Mountain landscapes", "Cultural exchange", "Nature observation"],
    bestSeason: "Fair-weather trekking seasons; verify permits, weather and trail status.",
    accessNote: "Remote access requires careful route, permit and safety verification.",
    source: sampleSource, verificationStatus: "SAMPLE", lastUpdated: "2026-12-19", featured: true,
  },
  {
    id: "dest-shuklaphanta", slug: "shuklaphanta-national-park", name: "Shuklaphanta National Park",
    district: "Kanchanpur", province: "Sudurpashchim", category: "National Park",
    summary: "Terai grasslands and wetlands near Mahendranagar, rich in wildlife habitat.",
    description: "Shuklaphanta protects lowland grassland, forest and wetland habitats in Kanchanpur. Its proximity to Mahendranagar makes it important for linking conservation, local guides and nearby communities.",
    imageUrl: "https://www.wondersofnepal.com/wp-content/uploads/2020/09/Krishnasaar.jpg",
    imageSource: "Sample image via Wonders of Nepal; replace with licensed media before launch.",
    latitude: 28.8333, longitude: 80.2333,
    facilities: ["Park entry", "Guide services", "Nature trails", "Nearby town services"],
    experiences: ["Wildlife observation", "Grassland visits", "Birdwatching", "Community tours"],
    bestSeason: "Dry-season visits are commonly preferred; confirm park rules and conditions.",
    accessNote: "Use authorised entry points and follow current park guidance.",
    source: sampleSource, verificationStatus: "SAMPLE", lastUpdated: "2026-12-19", featured: true,
  },
  {
    id: "dest-pokhara", slug: "pokhara", name: "Pokhara",
    district: "Kaski", province: "Gandaki", category: "City & Lake",
    summary: "Lakeside city life beneath the Annapurna range and Machhapuchhre.",
    description: "Pokhara combines Phewa Lake, mountain views, adventure activities and a large local tourism economy. It can demonstrate how TOURISM ONE connects visitors with verified services at city scale.",
    imageUrl: "https://www.magicalnepal.com/wp-content/uploads/2025/06/Phewa-lake-Pokhara-1024x679.jpg",
    imageSource: "Sample image via Magical Nepal; replace with licensed media before launch.",
    latitude: 28.2096, longitude: 83.9856,
    facilities: ["Hotels", "Restaurants", "Transport", "Guides", "Adventure operators"],
    experiences: ["Boating", "Viewpoints", "Cycling", "Food and culture", "Adventure sports"],
    bestSeason: "Year-round destination; mountain visibility varies with weather.",
    accessNote: "Connected by road and domestic flights; verify current schedules.",
    source: sampleSource, verificationStatus: "SAMPLE", lastUpdated: "2026-12-19", featured: true,
  },
  {
    id: "dest-lumbini", slug: "lumbini", name: "Lumbini",
    district: "Rupandehi", province: "Lumbini", category: "Heritage",
    summary: "The birthplace of Siddhartha Gautama, the Buddha, and a major pilgrimage landscape.",
    description: "Lumbini's sacred garden, monasteries and archaeological remains make it one of Nepal's most significant heritage destinations. Visitor information should prioritise accuracy, accessibility and respectful behaviour.",
    imageUrl: "https://himalayandelighttrips.com//public/uploads/tour/Lumbini.jpg",
    imageSource: "Sample image via Himalayan Delight Trips; replace with licensed media before launch.",
    latitude: 27.4844, longitude: 83.2756,
    facilities: ["Visitor information", "Monasteries", "Guides", "Accessible paths in parts of the site"],
    experiences: ["Sacred garden visit", "Monastery visits", "Heritage learning", "Meditation"],
    bestSeason: "Cooler months are often more comfortable; verify opening arrangements.",
    accessNote: "Road and air connections serve the region; confirm current transport.",
    source: sampleSource, verificationStatus: "SAMPLE", lastUpdated: "2026-12-19", featured: true,
  },
  ...catalogueDestinations,
  ...sudurpashchimDestinations,
];

export const localExperiences: LocalExperience[] = [
  { id: "exp-1", title: "Community homestay profile", type: "Homestay", place: "Sudurpashchim sample listing", description: "A structured profile format for rooms, meals, accessibility, languages and host-verified contact details.", hostType: "Local family", verificationStatus: "SAMPLE" },
  { id: "exp-2", title: "Licensed local guide profile", type: "Guide", place: "Far-west sample listing", description: "Guide specialities, routes, languages, safety training and availability in one verifiable profile.", hostType: "Independent guide", verificationStatus: "SAMPLE" },
  { id: "exp-3", title: "Regional food experience", type: "Restaurant", place: "Mahendranagar sample listing", description: "Menus, dietary information, opening hours and location presented with a clear verification status.", hostType: "Local business", verificationStatus: "SAMPLE" },
  { id: "exp-4", title: "Cultural heritage walk", type: "Culture", place: "Community sample listing", description: "Community-approved stories, routes and event information without turning living culture into a generic product.", hostType: "Community group", verificationStatus: "SAMPLE" },
];

export function getDestination(slug: string) {
  return destinations.find((destination) => destination.slug === slug);
}
export function searchDestinations(query = "", category = "All") {
  const q = query.trim().toLowerCase();
  return destinations.filter((destination) => {
    const matchesCategory = category === "All" || destination.category === category;
    const haystack = [destination.name, destination.district, destination.province, destination.category, destination.summary, ...destination.experiences].join(" ").toLowerCase();
    return matchesCategory && (!q || haystack.includes(q));
  });
}
