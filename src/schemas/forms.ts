import { z } from "zod";
export const destinationSearchSchema = z.object({
  q: z.string().trim().max(120).optional().default(""),
  category: z.string().trim().max(60).optional().default("All"),
});
export const communityReportSchema = z.object({
  reportType: z.enum(["destination-info", "road-condition", "destination-change", "cultural-event"]),
  title: z.string().trim().min(5, "Use at least 5 characters.").max(140),
  location: z.string().trim().min(2, "Add a location.").max(140),
  details: z.string().trim().min(20, "Add at least 20 characters so reviewers can verify it.").max(3000),
  contactEmail: z.string().trim().email("Enter a valid email.").optional().or(z.literal("")),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  expiresInDays: z.number().int().min(1).max(90).optional(),
  category: z.string().trim().max(80).optional().default(""),
});
export const tripPlanSchema = z.object({
  destinationSlug: z.string().min(1),
  days: z.coerce.number().int().min(1).max(30),
  travellers: z.coerce.number().int().min(1).max(50),
  interests: z.string().trim().max(300).optional().default(""),
});
export const authSchema = z.object({
  email: z.string().trim().email("Enter a valid email."),
  password: z.string().min(8, "Use at least 8 characters."),
});

export const verificationDecisionSchema = z.object({
  targetType: z.enum(["report", "business", "destination"]),
  targetId: z.string().min(1),
  decision: z.enum(["APPROVE", "REJECT", "NEEDS_EVIDENCE"]),
  notes: z.string().trim().max(2000).optional().default(""),
});
export const businessSubmissionSchema = z.object({
  name: z.string().trim().min(2).max(160),
  categorySlug: z.string().trim().min(1).max(80),
  description: z.string().trim().min(20).max(3000),
  district: z.string().trim().min(2).max(120),
  province: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(40).optional().default(""),
  email: z.string().trim().email().optional().or(z.literal("")),
  accessibility: z.string().trim().max(500).optional().default(""),
  languages: z.string().trim().max(300).optional().default(""),
});

export const tripPlanSaveSchema = z.object({
  title: z.string().trim().min(2).max(160),
  destinationSlug: z.string().trim().max(120).optional().default(""),
  days: z.number().int().min(1).max(30),
  travellers: z.number().int().min(1).max(50),
  interests: z.array(z.string().trim().min(1).max(60)).max(12).default([]),
  outline: z.array(z.string().trim().min(1).max(2000)).min(1).max(40),
  source: z.enum(["gemini", "rule-based"]),
});

export const businessServiceSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).optional().default(""),
  priceAmount: z.number().min(0).max(10000000).optional(),
  capacity: z.number().int().min(1).max(10000).optional(),
  isActive: z.boolean().optional(),
});

export const enquirySchema = z.object({
  message: z.string().trim().min(10).max(2000),
  contactEmail: z.string().trim().email().optional().or(z.literal("")),
  preferredDate: z.string().trim().optional().default(""),
  partySize: z.number().int().min(1).max(500).optional(),
});
export const enquiryReplySchema = z.object({
  reply: z.string().trim().min(2).max(2000),
});

export const destinationAdminSchema = z.object({
  name: z.string().trim().min(2).max(160),
  categorySlug: z.string().trim().min(1).max(80),
  summary: z.string().trim().min(10).max(300),
  description: z.string().trim().min(30).max(5000),
  district: z.string().trim().min(2).max(120),
  province: z.string().trim().min(2).max(120),
  municipality: z.string().trim().max(120).optional().default(""),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  facilities: z.string().trim().max(1000).optional().default(""),
  experiences: z.string().trim().max(1000).optional().default(""),
  bestSeason: z.string().trim().max(300).optional().default(""),
  accessNote: z.string().trim().max(500).optional().default(""),
  source: z.string().trim().min(5).max(500),
});

export const destinationImageSchema = z.object({
  url: z.string().trim().url().max(2000),
  altText: z.string().trim().min(5).max(300),
  credit: z.string().trim().min(2).max(300),
  licence: z.string().trim().min(2).max(300),
  isPrimary: z.boolean().optional().default(false),
});

export const EVIDENCE_TYPES = [
  "BUSINESS_REGISTRATION", "TAX_DOCUMENT", "OWNER_ID", "PROPERTY_PHOTO", "LICENCE", "OTHER",
] as const;
export const EVIDENCE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"] as const;
export const EVIDENCE_MAX_BYTES = 10 * 1024 * 1024;
export const evidenceSchema = z.object({
  documentType: z.enum(EVIDENCE_TYPES),
  fileName: z.string().trim().min(1).max(255),
  storagePath: z.string().trim().min(3).max(500),
  mimeType: z.enum(EVIDENCE_MIME_TYPES),
  sizeBytes: z.number().int().positive().max(EVIDENCE_MAX_BYTES),
});

const strongPassword = z.string()
  .min(8, "Use at least 8 characters.")
  .regex(/[a-z]/, "Include a lowercase letter.")
  .regex(/[A-Z]/, "Include an uppercase letter.")
  .regex(/[0-9]/, "Include a number.");

const registrationBase = {
  fullName: z.string().trim().min(2, "Enter your full name.").max(120),
  email: z.string().trim().email("Enter a valid email."),
  password: strongPassword,
  confirmPassword: z.string(),
};
const passwordsMatch = (v: { password: string; confirmPassword: string }) => v.password === v.confirmPassword;
const passwordMismatch = { message: "Passwords do not match.", path: ["confirmPassword"] };

export const touristRegistrationSchema = z.object({
  ...registrationBase,
  country: z.string().trim().min(2, "Enter your country.").max(80),
  preferredLanguage: z.enum(["en", "ne"]).default("en"),
  travelInterests: z.string().trim().max(300).optional().default(""),
}).refine(passwordsMatch, passwordMismatch);

export const BUSINESS_CATEGORIES = [
  "Hotel", "Homestay", "Restaurant", "Tour operator",
  "Travel agency", "Local guide", "Transportation", "Other tourism services",
] as const;

export const businessRegistrationSchema = z.object({
  ...registrationBase,
  businessName: z.string().trim().min(2, "Enter the business name.").max(160),
  businessCategory: z.enum(BUSINESS_CATEGORIES),
  contactPhone: z.string().trim().min(7, "Enter a contact phone number.").max(40),
  district: z.string().trim().min(2, "Enter the district.").max(120),
  province: z.string().trim().min(2, "Enter the province.").max(120),
}).refine(passwordsMatch, passwordMismatch);

export const communityRegistrationSchema = z.object({
  ...registrationBase,
  municipality: z.string().trim().min(2, "Enter your municipality.").max(120),
  district: z.string().trim().min(2, "Enter your district.").max(120),
  province: z.string().trim().min(2, "Enter your province.").max(120),
  communityAffiliation: z.string().trim().max(160).optional().default(""),
}).refine(passwordsMatch, passwordMismatch);

export const profileUpdateSchema = z.object({
  displayName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(40).optional(),
  avatarUrl: z.string().trim().url().max(600).optional().or(z.literal("")),
  bio: z.string().trim().max(600).optional(),
  language: z.enum(["en", "ne"]).optional(),
  country: z.string().trim().max(80).optional(),
  municipality: z.string().trim().max(120).optional(),
  province: z.string().trim().max(120).optional(),
  homeDistrict: z.string().trim().max(120).optional(),
  communityAffiliation: z.string().trim().max(160).optional(),
  travelInterests: z.array(z.string().trim().min(1).max(60)).max(12).optional(),
  notifyEmail: z.boolean().optional(),
  notifyInApp: z.boolean().optional(),
}).strict();

export const invitationCreateSchema = z.object({
  email: z.string().trim().email("Enter a valid email."),
});

export const userStatusUpdateSchema = z.object({
  userId: z.string().min(1),
  accountStatus: z.enum(["ACTIVE", "PENDING_VERIFICATION", "PENDING_APPROVAL", "SUSPENDED", "REJECTED"]).optional(),
  authorityLevel: z.enum(["STANDARD", "SUPER_ADMIN"]).optional(),
});

export const destinationReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional().default(""),
  body: z.string().trim().min(10, "Write at least 10 characters.").max(2000),
});

export const destinationSubmissionSchema = z.object({
  name: z.string().trim().min(2).max(160),
  summary: z.string().trim().min(10).max(400),
  description: z.string().trim().min(30).max(4000),
  district: z.string().trim().min(2).max(120),
  province: z.string().trim().min(2).max(120),
  municipality: z.string().trim().max(120).optional().default(""),
  category: z.string().trim().min(2).max(80),
  tourismTypes: z.array(z.string().trim().min(2).max(60)).max(6).default([]),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  sourceNote: z.string().trim().min(10, "Cite your source so reviewers can verify.").max(1000),
  imageUrl: z.string().trim().url().max(600).optional().or(z.literal("")),
});

export const submissionDecisionSchema = z.object({
  submissionId: z.string().min(1),
  decision: z.enum(["APPROVE", "REJECT", "NEEDS_UPDATE", "UNDER_REVIEW"]),
  note: z.string().trim().max(2000).optional().default(""),
});

export const savedCollectionSchema = z.object({
  slug: z.string().min(1),
  collection: z.string().trim().min(1).max(60),
});

export const aiChatSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  preferences: z.object({
    startLocation: z.string().max(120).optional(),
    province: z.string().max(80).optional(),
    destinationSlug: z.string().max(120).optional(),
    days: z.number().int().min(1).max(30).optional(),
    travellers: z.number().int().min(1).max(50).optional(),
    budgetNpr: z.number().int().min(0).max(100_000_000).optional(),
    interests: z.array(z.string().max(40)).max(12).default([]),
    month: z.number().int().min(1).max(12).optional(),
    accessibility: z.boolean().default(false),
    family: z.boolean().default(false),
    cheaper: z.boolean().default(false),
  }).optional(),
  selectedSlugs: z.array(z.string().max(120)).max(10).default([]),
});

export const aiBudgetSchema = z.object({
  travellers: z.number().int().min(1).max(50).default(1),
  days: z.number().int().min(1).max(30).default(1),
  items: z.array(z.object({
    category: z.string().min(1).max(60),
    label: z.string().min(1).max(160),
    minNpr: z.number().min(0).max(100_000_000).optional(),
    maxNpr: z.number().min(0).max(100_000_000).optional(),
    source: z.enum(["user-estimate", "business-provided", "confirmed"]),
  })).max(50).default([]),
});

export const communityEventSchema = z.object({
  name: z.string().trim().min(3).max(160),
  description: z.string().trim().min(20).max(3000),
  locationLabel: z.string().trim().min(2).max(160),
  district: z.string().trim().min(2).max(120),
  province: z.string().trim().min(2).max(120),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  organizer: z.string().trim().max(160).optional().default(""),
  sourceNote: z.string().trim().min(10, "Cite your source.").max(1000),
}).refine((v) => new Date(v.endDate) >= new Date(v.startDate), {
  message: "End date must not be before start date.",
});

export const informationCorrectionSchema = z.object({
  targetType: z.enum(["destination", "business"]),
  targetSlug: z.string().trim().min(1).max(160),
  field: z.enum(["name", "location", "coordinates", "facilities", "accessibility", "contact", "opening-hours", "prices", "description", "other"]),
  currentValue: z.string().trim().max(1000).optional().default(""),
  correction: z.string().trim().min(10).max(3000),
  evidenceNote: z.string().trim().max(1000).optional().default(""),
});
