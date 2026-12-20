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
