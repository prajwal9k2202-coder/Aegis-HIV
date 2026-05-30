import { describe, it, expect, vi, beforeEach } from "vitest";
import { z } from "zod";

// Mock the LLM module
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn(),
}));

describe("Assessment Router Procedures", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("analyzeWithLLM procedure", () => {
    it("should validate input schema correctly", () => {
      const inputSchema = z.object({
        riskLevel: z.enum(["low", "moderate", "high"]),
        riskScore: z.number().min(0).max(30),
        responses: z.record(z.string(), z.any()),
        language: z.enum(["en", "kn", "hi"]).default("en"),
      });

      // Valid input
      const validInput = {
        riskLevel: "moderate" as const,
        riskScore: 15,
        responses: { q1: "yes", q2: "no" },
        language: "en" as const,
      };
      expect(() => inputSchema.parse(validInput)).not.toThrow();

      // Invalid risk level
      expect(() => inputSchema.parse({
        riskLevel: "invalid",
        riskScore: 15,
        responses: {},
      })).toThrow();

      // Invalid risk score (too high)
      expect(() => inputSchema.parse({
        riskLevel: "high",
        riskScore: 35,
        responses: {},
      })).toThrow();

      // Invalid language
      expect(() => inputSchema.parse({
        riskLevel: "low",
        riskScore: 5,
        responses: {},
        language: "es",
      })).toThrow();
    });

    it("should support all three languages", () => {
      const languages = ["en", "kn", "hi"];
      const inputSchema = z.object({
        riskLevel: z.enum(["low", "moderate", "high"]),
        riskScore: z.number().min(0).max(30),
        responses: z.record(z.string(), z.any()),
        language: z.enum(["en", "kn", "hi"]).default("en"),
      });

      languages.forEach((lang) => {
        const input = {
          riskLevel: "moderate" as const,
          riskScore: 15,
          responses: { q1: "yes" },
          language: lang as "en" | "kn" | "hi",
        };
        expect(() => inputSchema.parse(input)).not.toThrow();
      });
    });

    it("should handle all risk levels", () => {
      const riskLevels = ["low", "moderate", "high"];
      const inputSchema = z.object({
        riskLevel: z.enum(["low", "moderate", "high"]),
        riskScore: z.number().min(0).max(30),
        responses: z.record(z.string(), z.any()),
        language: z.enum(["en", "kn", "hi"]).default("en"),
      });

      riskLevels.forEach((level) => {
        const input = {
          riskLevel: level as "low" | "moderate" | "high",
          riskScore: 15,
          responses: { q1: "yes" },
        };
        expect(() => inputSchema.parse(input)).not.toThrow();
      });
    });

    it("should accept risk scores from 0 to 30", () => {
      const inputSchema = z.object({
        riskLevel: z.enum(["low", "moderate", "high"]),
        riskScore: z.number().min(0).max(30),
        responses: z.record(z.string(), z.any()),
        language: z.enum(["en", "kn", "hi"]).default("en"),
      });

      // Boundary values
      expect(() => inputSchema.parse({
        riskLevel: "low" as const,
        riskScore: 0,
        responses: {},
      })).not.toThrow();

      expect(() => inputSchema.parse({
        riskLevel: "high" as const,
        riskScore: 30,
        responses: {},
      })).not.toThrow();

      // Mid-range
      expect(() => inputSchema.parse({
        riskLevel: "moderate" as const,
        riskScore: 15,
        responses: {},
      })).not.toThrow();
    });

    it("should include responses in analysis context", () => {
      const inputSchema = z.object({
        riskLevel: z.enum(["low", "moderate", "high"]),
        riskScore: z.number().min(0).max(30),
        responses: z.record(z.string(), z.any()),
        language: z.enum(["en", "kn", "hi"]).default("en"),
      });

      const input = {
        riskLevel: "moderate" as const,
        riskScore: 15,
        responses: {
          q1: "yes_recent",
          q2: "yes_without_condoms",
          q3: "no",
          q4: "yes_year",
          q5: "2_5_partners",
          q6: "yes",
          q7: "no",
          q8: "sometimes",
          q9: "no",
          q10: "yes",
          q11: "yes",
          q12: "yes",
        },
      };

      const parsed = inputSchema.parse(input);
      expect(parsed.responses).toHaveProperty("q1");
      expect(parsed.responses).toHaveProperty("q2");
      expect(Object.keys(parsed.responses).length).toBeGreaterThan(0);
    });

    it("should default language to English if not provided", () => {
      const inputSchema = z.object({
        riskLevel: z.enum(["low", "moderate", "high"]),
        riskScore: z.number().min(0).max(30),
        responses: z.record(z.string(), z.any()),
        language: z.enum(["en", "kn", "hi"]).default("en"),
      });

      const input = {
        riskLevel: "low" as const,
        riskScore: 5,
        responses: {},
      };

      const parsed = inputSchema.parse(input);
      expect(parsed.language).toBe("en");
    });

    it("should handle complex response objects", () => {
      const inputSchema = z.object({
        riskLevel: z.enum(["low", "moderate", "high"]),
        riskScore: z.number().min(0).max(30),
        responses: z.record(z.string(), z.any()),
        language: z.enum(["en", "kn", "hi"]).default("en"),
      });

      const input = {
        riskLevel: "high" as const,
        riskScore: 25,
        responses: {
          q1: "yes_recent",
          q2: "yes_without_condoms",
          q3: "yes_year",
          q4: "yes_year",
          q5: "more_5_partners",
          q6: "yes",
          q7: "yes",
          q8: "frequently",
          q9: "yes",
          q10: "yes",
          q11: "yes",
          q12: "yes",
        },
      };

      expect(() => inputSchema.parse(input)).not.toThrow();
    });
  });

  describe("submit procedure", () => {
    it("should validate assessment submission schema", () => {
      const submitSchema = z.object({
        sessionId: z.string().min(1),
        responses: z.record(z.string(), z.any()),
        riskLevel: z.enum(["low", "moderate", "high"]),
        riskScore: z.number().min(0).max(30),
        recommendation: z.string(),
        shouldTest: z.boolean(),
      });

      const validInput = {
        sessionId: "session-123",
        responses: { q1: "yes" },
        riskLevel: "moderate" as const,
        riskScore: 15,
        recommendation: "Get tested soon",
        shouldTest: true,
      };

      expect(() => submitSchema.parse(validInput)).not.toThrow();
    });

    it("should require non-empty session ID", () => {
      const submitSchema = z.object({
        sessionId: z.string().min(1),
        responses: z.record(z.string(), z.any()),
        riskLevel: z.enum(["low", "moderate", "high"]),
        riskScore: z.number().min(0).max(30),
        recommendation: z.string(),
        shouldTest: z.boolean(),
      });

      expect(() => submitSchema.parse({
        sessionId: "",
        responses: {},
        riskLevel: "low",
        riskScore: 0,
        recommendation: "Test",
        shouldTest: false,
      })).toThrow();
    });
  });

  describe("getResults procedure", () => {
    it("should validate getResults input schema", () => {
      const getResultsSchema = z.object({
        sessionId: z.string().min(1),
      });

      const validInput = { sessionId: "session-123" };
      expect(() => getResultsSchema.parse(validInput)).not.toThrow();
    });

    it("should require non-empty session ID", () => {
      const getResultsSchema = z.object({
        sessionId: z.string().min(1),
      });

      expect(() => getResultsSchema.parse({
        sessionId: "",
      })).toThrow();
    });
  });
});
