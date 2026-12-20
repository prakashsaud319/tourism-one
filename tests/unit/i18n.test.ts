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
