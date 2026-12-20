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
