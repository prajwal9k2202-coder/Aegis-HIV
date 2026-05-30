import { describe, it, expect, beforeEach } from "vitest";
import { getTranslation } from "@/lib/translations";

describe("Language Context", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("getTranslation", () => {
    it("should return English translations", () => {
      expect(getTranslation("en", "home.title")).toBe(
        "Your Health, Your Knowledge, Your Choice"
      );
      expect(getTranslation("en", "nav.awareness")).toBe("Awareness");
    });

    it("should return Kannada translations", () => {
      const kannadaTitle = getTranslation("kn", "home.title");
      expect(kannadaTitle).toBe("ನಿಮ್ಮ ಆರೋಗ್ಯ, ನಿಮ್ಮ ಜ್ಞಾನ, ನಿಮ್ಮ ಆಯ್ಕೆ");
      expect(kannadaTitle).not.toBe("Your Health, Your Knowledge, Your Choice");
    });

    it("should return Hindi translations", () => {
      const hindiTitle = getTranslation("hi", "home.title");
      expect(hindiTitle).toBe("आपका स्वास्थ्य, आपका ज्ञान, आपकी पसंद");
      expect(hindiTitle).not.toBe("Your Health, Your Knowledge, Your Choice");
    });

    it("should fallback to English for missing translations", () => {
      const result = getTranslation("kn", "nonexistent.key");
      expect(result).toBe("nonexistent.key");
    });

    it("should handle nested translation keys", () => {
      expect(getTranslation("en", "home.subtitle")).toContain("HIV");
      expect(getTranslation("kn", "home.subtitle")).toContain("HIV");
      expect(getTranslation("hi", "home.subtitle")).toContain("HIV");
    });
  });
});
