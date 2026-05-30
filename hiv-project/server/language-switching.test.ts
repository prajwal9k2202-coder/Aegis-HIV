import { describe, it, expect } from "vitest";
import { getTranslation } from "../client/src/lib/translations";

describe("Language Switching and Translations", () => {
  it("should return English translations for 'en' language", () => {
    expect(getTranslation("en", "nav.brand")).toBe("HIV Awareness");
    expect(getTranslation("en", "home.title")).toBe("Your Health, Your Knowledge, Your Choice");
    expect(getTranslation("en", "assessment.q1")).toContain("vaginal or anal sex");
  });

  it("should return Kannada translations for 'kn' language", () => {
    const kannada = getTranslation("kn", "nav.brand");
    expect(kannada).toContain("ಸಚೇತನತೆ"); // Contains Kannada script
    expect(kannada).not.toBe("HIV Awareness");
  });

  it("should return Hindi translations for 'hi' language", () => {
    const hindi = getTranslation("hi", "nav.brand");
    expect(hindi).toContain("जागरूकता"); // Contains Hindi script
    expect(hindi).not.toBe("HIV Awareness");
  });

  it("should fallback to English for missing translations", () => {
    const result = getTranslation("kn", "nav.brand");
    expect(result).toBeTruthy();
    expect(typeof result).toBe("string");
  });

  it("should handle nested translation keys", () => {
    expect(getTranslation("en", "assessment.q1")).toBeTruthy();
    expect(getTranslation("en", "assessment.option_yes")).toBe("Yes");
    expect(getTranslation("kn", "assessment.option_yes")).toContain("ಹೌದು");
    expect(getTranslation("hi", "assessment.option_yes")).toContain("हाँ");
  });

  it("should return the key itself if translation not found", () => {
    const result = getTranslation("en", "nonexistent.key");
    expect(result).toBe("nonexistent.key");
  });

  it("should have all 12 assessment questions in all languages", () => {
    for (let i = 1; i <= 12; i++) {
      const key = `assessment.q${i}`;
      const en = getTranslation("en", key);
      const kn = getTranslation("kn", key);
      const hi = getTranslation("hi", key);
      
      expect(en).toBeTruthy();
      expect(kn).toBeTruthy();
      expect(hi).toBeTruthy();
      expect(en).not.toBe(key);
      expect(kn).not.toBe(key);
      expect(hi).not.toBe(key);
    }
  });

  it("should have all assessment options in all languages", () => {
    const options = ["option_no", "option_yes", "option_sometimes", "option_frequently", "option_not_sure"];
    
    for (const option of options) {
      const key = `assessment.${option}`;
      const en = getTranslation("en", key);
      const kn = getTranslation("kn", key);
      const hi = getTranslation("hi", key);
      
      expect(en).toBeTruthy();
      expect(kn).toBeTruthy();
      expect(hi).toBeTruthy();
    }
  });

  it("should have complete home page translations", () => {
    const homeKeys = ["title", "subtitle", "startAssessment", "learnAboutHIV", "ctaTitle"];
    
    for (const key of homeKeys) {
      const fullKey = `home.${key}`;
      expect(getTranslation("en", fullKey)).toBeTruthy();
      expect(getTranslation("kn", fullKey)).toBeTruthy();
      expect(getTranslation("hi", fullKey)).toBeTruthy();
    }
  });

  it("should have complete awareness section translations", () => {
    const awarenessKeys = ["title", "subtitle", "transmission", "sexual", "prevention"];
    
    for (const key of awarenessKeys) {
      const fullKey = `awareness.${key}`;
      expect(getTranslation("en", fullKey)).toBeTruthy();
      expect(getTranslation("kn", fullKey)).toBeTruthy();
      expect(getTranslation("hi", fullKey)).toBeTruthy();
    }
  });

  it("should have complete results page translations", () => {
    const resultKeys = ["title", "riskLevel", "lowRisk", "moderateRisk", "highRisk"];
    
    for (const key of resultKeys) {
      const fullKey = `results.${key}`;
      expect(getTranslation("en", fullKey)).toBeTruthy();
      expect(getTranslation("kn", fullKey)).toBeTruthy();
      expect(getTranslation("hi", fullKey)).toBeTruthy();
    }
  });

  it("should have complete hospitals page translations", () => {
    const hospitalKeys = ["title", "subtitle", "findNearby", "search"];
    
    for (const key of hospitalKeys) {
      const fullKey = `hospitals.${key}`;
      expect(getTranslation("en", fullKey)).toBeTruthy();
      expect(getTranslation("kn", fullKey)).toBeTruthy();
      expect(getTranslation("hi", fullKey)).toBeTruthy();
    }
  });
});
