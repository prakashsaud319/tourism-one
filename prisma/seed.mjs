// TOURISM ONE database seed.
// Inserts destination categories and the Phase 1 sample destinations, clearly
// marked SAMPLE. Replace with official/field-verified records before launch.
// Run after migrations:  npm run db:seed
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const source = "Phase 1 sample record seeded for development. Replace with an official or field-verified source before public launch.";
const destinations = [
  {
    "slug": "khaptad-national-park",
    "name": "Khaptad National Park",
    "district": "Bajhang / Bajura / Achham / Doti",
    "province": "Sudurpashchim",
    "category": "National Park",
    "summary": "High grasslands, forests and sacred sites in Nepal's far west.",
    "description": "Khaptad is known for rolling high-altitude meadows, mixed forest, wetlands and religious sites associated with Khaptad Baba. It is a strong anchor destination for responsible nature and pilgrimage tourism in Sudurpashchim.",
    "bestSeason": "Spring and autumn; confirm current weather and trail conditions before travel.",
    "accessNote": "Road and trail access can change seasonally. Verify the latest route locally.",
    "latitude": 29.3833,
    "longitude": 81.1667,
    "facilities": [
      "Trail information",
      "Park entry point",
      "Local guides",
      "Basic lodging nearby"
    ],
    "experiences": [
      "Grassland walks",
      "Birdwatching",
      "Pilgrimage visits",
      "Village stays"
    ]
  },
  {
    "slug": "rara-lake",
    "name": "Rara Lake",
    "district": "Mugu",
    "province": "Karnali",
    "category": "Lake",
    "summary": "Nepal's largest lake, framed by pine forest and Himalayan ridges.",
    "description": "Rara Lake sits inside Rara National Park and is valued for its clear water, forest shoreline and mountain setting. Tourism planning here needs careful attention to waste, water and community benefit.",
    "bestSeason": "Spring and autumn are commonly preferred; verify weather and transport before travel.",
    "accessNote": "Access usually combines flights or long road travel with walking. Confirm current schedules.",
    "latitude": 29.5167,
    "longitude": 82.0833,
    "facilities": [
      "Park information",
      "Walking trails",
      "Local lodging",
      "Guide services"
    ],
    "experiences": [
      "Lakeshore walks",
      "Nature photography",
      "Village culture",
      "Forest trails"
    ]
  },
  {
    "slug": "badimalika",
    "name": "Badimalika",
    "district": "Bajura",
    "province": "Sudurpashchim",
    "category": "Sacred Landscape",
    "summary": "A revered highland temple landscape reached through remote mountain trails.",
    "description": "Badimalika is an important pilgrimage destination in Bajura, set in open highland terrain. A digital platform can help visitors prepare for altitude, weather, trail conditions and respectful conduct.",
    "bestSeason": "Seasonal pilgrimage periods and fair-weather months; confirm locally before travel.",
    "accessNote": "Remote trail conditions and weather require current local confirmation.",
    "latitude": 29.35,
    "longitude": 81.43,
    "facilities": [
      "Pilgrimage trail",
      "Seasonal shelters",
      "Local guides",
      "Village services"
    ],
    "experiences": [
      "Pilgrimage",
      "Highland trekking",
      "Cultural learning",
      "Sunrise viewpoints"
    ]
  },
  {
    "slug": "api-nampa-conservation-area",
    "name": "Api Nampa Conservation Area",
    "district": "Darchula",
    "province": "Sudurpashchim",
    "category": "Conservation Area",
    "summary": "Remote Himalayan valleys, villages and biodiversity near Nepal's western frontier.",
    "description": "Api Nampa protects a remote mountain landscape in Darchula, including settlements whose livelihoods and culture are closely tied to the terrain. It is well suited to community-led, low-impact tourism development.",
    "bestSeason": "Fair-weather trekking seasons; verify permits, weather and trail status.",
    "accessNote": "Remote access requires careful route, permit and safety verification.",
    "latitude": 29.9,
    "longitude": 80.9,
    "facilities": [
      "Community trails",
      "Village stays",
      "Local guides",
      "Conservation information"
    ],
    "experiences": [
      "Village trekking",
      "Mountain landscapes",
      "Cultural exchange",
      "Nature observation"
    ]
  },
  {
    "slug": "shuklaphanta-national-park",
    "name": "Shuklaphanta National Park",
    "district": "Kanchanpur",
    "province": "Sudurpashchim",
    "category": "National Park",
    "summary": "Terai grasslands and wetlands near Mahendranagar, rich in wildlife habitat.",
    "description": "Shuklaphanta protects lowland grassland, forest and wetland habitats in Kanchanpur. Its proximity to Mahendranagar makes it important for linking conservation, local guides and nearby communities.",
    "bestSeason": "Dry-season visits are commonly preferred; confirm park rules and conditions.",
    "accessNote": "Use authorised entry points and follow current park guidance.",
    "latitude": 28.8333,
    "longitude": 80.2333,
    "facilities": [
      "Park entry",
      "Guide services",
      "Nature trails",
      "Nearby town services"
    ],
    "experiences": [
      "Wildlife observation",
      "Grassland visits",
      "Birdwatching",
      "Community tours"
    ]
  },
  {
    "slug": "pokhara",
    "name": "Pokhara",
    "district": "Kaski",
    "province": "Gandaki",
    "category": "City & Lake",
    "summary": "Lakeside city life beneath the Annapurna range and Machhapuchhre.",
    "description": "Pokhara combines Phewa Lake, mountain views, adventure activities and a large local tourism economy. It can demonstrate how TOURISM ONE connects visitors with verified services at city scale.",
    "bestSeason": "Year-round destination; mountain visibility varies with weather.",
    "accessNote": "Connected by road and domestic flights; verify current schedules.",
    "latitude": 28.2096,
    "longitude": 83.9856,
    "facilities": [
      "Hotels",
      "Restaurants",
      "Transport",
      "Guides",
      "Adventure operators"
    ],
    "experiences": [
      "Boating",
      "Viewpoints",
      "Cycling",
      "Food and culture",
      "Adventure sports"
    ]
  },
  {
    "slug": "lumbini",
    "name": "Lumbini",
    "district": "Rupandehi",
    "province": "Lumbini",
    "category": "Heritage",
    "summary": "The birthplace of Siddhartha Gautama, the Buddha, and a major pilgrimage landscape.",
    "description": "Lumbini's sacred garden, monasteries and archaeological remains make it one of Nepal's most significant heritage destinations. Visitor information should prioritise accuracy, accessibility and respectful behaviour.",
    "bestSeason": "Cooler months are often more comfortable; verify opening arrangements.",
    "accessNote": "Road and air connections serve the region; confirm current transport.",
    "latitude": 27.4844,
    "longitude": 83.2756,
    "facilities": [
      "Visitor information",
      "Monasteries",
      "Guides",
      "Accessible paths in parts of the site"
    ],
    "experiences": [
      "Sacred garden visit",
      "Monastery visits",
      "Heritage learning",
      "Meditation"
    ]
  }
];

async function main() {
  const categoryNames = [...new Set(destinations.map((d) => d.category))];
  const categories = {};
  for (const name of categoryNames) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    categories[name] = await prisma.destinationCategory.upsert({
      where: { slug },
      update: { name },
      create: { name, slug },
    });
  }
  for (const d of destinations) {
    await prisma.destination.upsert({
      where: { slug: d.slug },
      update: {},
      create: {
        categoryId: categories[d.category].id,
        name: d.name,
        slug: d.slug,
        summary: d.summary,
        description: d.description,
        district: d.district,
        province: d.province,
        latitude: d.latitude,
        longitude: d.longitude,
        facilities: d.facilities,
        experiences: d.experiences,
        bestSeason: d.bestSeason,
        accessNote: d.accessNote,
        source,
        verificationStatus: "SAMPLE",
      },
    });
    // PostGIS point kept in sync with the decimal coordinates.
    await prisma.$executeRaw`UPDATE "Destination" SET "location" = ST_SetSRID(ST_MakePoint(${d.longitude}, ${d.latitude}), 4326)::geography WHERE "slug" = ${d.slug}`;
  }
  console.log(`Seeded ${categoryNames.length} categories and ${destinations.length} SAMPLE destinations.`);
}

main()
  .catch((error) => { console.error(error); process.exit(1); })
  .finally(() => prisma.$disconnect());
