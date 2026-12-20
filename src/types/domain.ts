export type UserRole = "TOURIST" | "LOCAL_BUSINESS" | "COMMUNITY_MEMBER" | "TOURISM_AUTHORITY";
export type VerificationStatus = "SAMPLE" | "PENDING" | "VERIFIED" | "NEEDS_REVIEW";
export interface Destination {
  id: string; slug: string; name: string; district: string; province: string;
  category: string; summary: string; description: string; imageUrl: string; imageSource: string;
  latitude: number; longitude: number; facilities: string[]; experiences: string[];
  bestSeason: string; accessNote: string; source: string; verificationStatus: VerificationStatus;
  lastUpdated: string; featured: boolean;
  municipality?: string; alternativeNames?: string[]; tourismTypes?: string[];
  sourceType?: string; sourceUrl?: string; elevationM?: number | null;
  significance?: string; recommendedDuration?: string; transportInfo?: string;
  accommodationInfo?: string; foodInfo?: string; emergencyInfo?: string;
  accessibilityInfo?: string; confidenceLevel?: string; workflowStatus?: string;
}
export interface LocalExperience {
  id: string; title: string; type: string; place: string; description: string;
  hostType: string; verificationStatus: VerificationStatus;
}
