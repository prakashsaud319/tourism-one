import { describe, expect, it } from "vitest";
import { dictionary, translate } from "@/i18n/dictionary";

describe("nepali language support", () => {
  it("has every english key translated in nepali", () => {
    const enKeys = Object.keys(dictionary.en).sort();
    const neKeys = Object.keys(dictionary.ne).sort();
    expect(neKeys).toEqual(enKeys);
  });
  it("translates navigation and hero", () => {
    expect(translate("ne", "nav.discover")).toBe("गन्तव्यहरू");
    expect(translate("ne", "hero.title")).toContain("स्मार्ट यात्रा");
    expect(translate("en", "nav.home")).toBe("Home");
  });
});

import { dashboardNe, sectionText } from "@/i18n/dashboard";
import { roleConfigs } from "@/modules/authentication/roles";
describe("dashboard nepali", () => {
  it("covers every section of every role", () => {
    for (const config of Object.values(roleConfigs)) {
      for (const section of config.sections) {
        const text = sectionText(config.role, section.slug, "ne");
        expect(text, `${config.role}/${section.slug}`).not.toBeNull();
        expect(text!.label.length).toBeGreaterThan(0);
        expect(text!.description.length).toBeGreaterThan(0);
      }
      expect(dashboardNe[config.role].title.length).toBeGreaterThan(0);
    }
  });
  it("falls back to english config text", () => {
    expect(sectionText("TOURIST", "saved", "en")).toBeNull();
  });
});
