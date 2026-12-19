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
