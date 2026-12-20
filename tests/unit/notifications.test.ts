import { describe, expect, it, vi } from "vitest";
import { decisionNotification, notifyAuthorities } from "@/modules/notifications/notify";

describe("notifications", () => {
  it("writes decision copy for each outcome", () => {
    expect(decisionNotification("APPROVE", 'Report "Road"').title).toContain("approved");
    expect(decisionNotification("REJECT", 'Listing "Stay"').title).toContain("not approved");
    expect(decisionNotification("NEEDS_EVIDENCE", 'Report "Road"').title).toContain("evidence");
  });
  it("notifies every active authority account", async () => {
    const create = vi.fn(async () => ({}));
    const db = {
      user: { findMany: async () => [{ id: "a1" }, { id: "a2" }] },
      notification: { create },
    };
    const count = await notifyAuthorities(db as never, { type: "report.submitted", title: "New", body: "Body", href: "/admin/verification" });
    expect(count).toBe(2);
    expect(create).toHaveBeenCalledTimes(2);
  });
});

import { businessServiceSchema, businessSubmissionSchema } from "@/schemas/forms";
describe("business profile and services", () => {
  it("validates a listing submission", () => {
    expect(businessSubmissionSchema.safeParse({
      name: "Mahakali Homestay", categorySlug: "homestay",
      description: "Family-run homestay near the river with local food.",
      district: "Kanchanpur", province: "Sudurpashchim",
    }).success).toBe(true);
    expect(businessSubmissionSchema.safeParse({
      name: "X", categorySlug: "homestay", description: "short",
      district: "Kanchanpur", province: "Sudurpashchim",
    }).success).toBe(false);
  });
  it("validates services with optional NPR price and capacity", () => {
    expect(businessServiceSchema.safeParse({ name: "Double room", priceAmount: 2500, capacity: 2 }).success).toBe(true);
    expect(businessServiceSchema.safeParse({ name: "Guide day" }).success).toBe(true);
    expect(businessServiceSchema.safeParse({ name: "Guide day", priceAmount: -5 }).success).toBe(false);
  });
});

import { enquiryReplySchema, enquirySchema } from "@/schemas/forms";
describe("enquiries", () => {
  it("validates enquiry and reply payloads", () => {
    expect(enquirySchema.safeParse({ message: "We are 4 people visiting in October, is breakfast included?", partySize: 4 }).success).toBe(true);
    expect(enquirySchema.safeParse({ message: "hi" }).success).toBe(false);
    expect(enquiryReplySchema.safeParse({ reply: "Yes, breakfast is included." }).success).toBe(true);
    expect(enquiryReplySchema.safeParse({ reply: "" }).success).toBe(false);
  });
});

import { destinationAdminSchema } from "@/schemas/forms";
describe("admin destination management", () => {
  const valid = {
    name: "Ghodaghodi Lake", categorySlug: "lake",
    summary: "A Ramsar-listed wetland lake in Kailali district.",
    description: "Ghodaghodi Lake is a shallow oxbow lake system known for wetlands, birds and community forests.",
    district: "Kailali", province: "Sudurpashchim",
    latitude: 28.68, longitude: 80.94,
    source: "Ramsar Sites Information Service, checked 2026-12-20",
  };
  it("requires a source and valid coordinates", () => {
    expect(destinationAdminSchema.safeParse(valid).success).toBe(true);
    expect(destinationAdminSchema.safeParse({ ...valid, source: "" }).success).toBe(false);
    expect(destinationAdminSchema.safeParse({ ...valid, latitude: 128 }).success).toBe(false);
  });
});
