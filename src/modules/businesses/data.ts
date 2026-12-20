import type { VerificationStatus } from "@/types/domain";

export interface DirectoryBusiness {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  district: string;
  province: string;
  destinationSlug: string | null;
  phone: string | null;
  email: string | null;
  accessibility: string[];
  languages: string[];
  verificationStatus: VerificationStatus;
}

/** Demonstration listings. Clearly SAMPLE until a real business is verified. */
export const sampleBusinesses: DirectoryBusiness[] = [
  { id: "biz-sample-khaptad-homestay", name: "Sample Khaptad Trail Homestay", slug: "sample-khaptad-trail-homestay", category: "Homestay", description: "Demonstration homestay profile showing how a family-run stay near the Khaptad trailhead will appear after verification.", district: "Bajhang", province: "Sudurpashchim", destinationSlug: "khaptad-national-park", phone: null, email: null, accessibility: ["Ground-floor rooms"], languages: ["Nepali", "Doteli"], verificationStatus: "SAMPLE" },
  { id: "biz-sample-shuklaphanta-guides", name: "Sample Shuklaphanta Nature Guides", slug: "sample-shuklaphanta-nature-guides", category: "Guide Service", description: "Demonstration guide collective profile for grassland and birdwatching walks from the Mahendranagar side of the park.", district: "Kanchanpur", province: "Sudurpashchim", destinationSlug: "shuklaphanta-national-park", phone: null, email: null, accessibility: ["Vehicle-based viewing"], languages: ["Nepali", "Tharu", "English"], verificationStatus: "SAMPLE" },
  { id: "biz-sample-rara-lodge", name: "Sample Rara Lakeside Lodge", slug: "sample-rara-lakeside-lodge", category: "Lodge", description: "Demonstration lodge profile showing capacity, languages and accessibility fields for a small lakeside property.", district: "Mugu", province: "Karnali", destinationSlug: "rara-lake", phone: null, email: null, accessibility: [], languages: ["Nepali"], verificationStatus: "SAMPLE" },
  { id: "biz-sample-pokhara-heritage-walks", name: "Sample Pokhara Heritage Walks", slug: "sample-pokhara-heritage-walks", category: "Cultural Experience", description: "Demonstration cultural-host profile for old-town walks, food stories and community-run experiences in Pokhara.", district: "Kaski", province: "Gandaki", destinationSlug: "pokhara", phone: null, email: null, accessibility: ["Step-free route option", "Wheelchair accessible"], languages: ["Nepali", "English"], verificationStatus: "SAMPLE" },
  { id: "biz-sample-lumbini-guides", name: "Sample Lumbini Pilgrim Guides", slug: "sample-lumbini-pilgrim-guides", category: "Guide Service", description: "Demonstration guide profile for sacred-garden and monastery visits with accessibility-aware pacing.", district: "Rupandehi", province: "Lumbini", destinationSlug: "lumbini", phone: null, email: null, accessibility: ["Wheelchair accessible", "Step-free route option"], languages: ["Nepali", "Hindi", "English"], verificationStatus: "SAMPLE" },
  { id: "biz-sample-api-nampa-porters", name: "Sample Api Nampa Community Treks", slug: "sample-api-nampa-community-treks", category: "Community Trek", description: "Demonstration community-trek profile showing how village groups in Darchula will list routes and local crew.", district: "Darchula", province: "Sudurpashchim", destinationSlug: "api-nampa-conservation-area", phone: null, email: null, accessibility: [], languages: ["Nepali", "Doteli"], verificationStatus: "SAMPLE" },
];
