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
