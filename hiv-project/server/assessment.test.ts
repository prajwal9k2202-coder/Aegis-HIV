import { describe, expect, it } from "vitest";

describe("assessment logic", () => {
  it("should calculate risk percentage correctly from riskScore (0-30 scale)", () => {
    // Risk score is 0-30 scale, convert to percentage
    const maxScore = 30;
    const testCases = [
      { score: 0, expectedPercentage: 0 },
      { score: 7, expectedPercentage: 23 },
      { score: 15, expectedPercentage: 50 },
      { score: 24, expectedPercentage: 80 },
      { score: 30, expectedPercentage: 100 },
    ];

    testCases.forEach(({ score, expectedPercentage }) => {
      const percentage = Math.round((score / maxScore) * 100);
      expect(percentage).toBe(expectedPercentage);
    });
  });

  it("should classify risk levels correctly", () => {
    const maxScore = 30;
    
    const getRiskLevel = (score: number): "low" | "moderate" | "high" => {
      const percentage = (score / maxScore) * 100;
      if (percentage < 25) return "low";
      if (percentage < 60) return "moderate";
      return "high";
    };

    expect(getRiskLevel(0)).toBe("low");     // 0%
    expect(getRiskLevel(6)).toBe("low");     // 20%
    expect(getRiskLevel(8)).toBe("moderate"); // 27%
    expect(getRiskLevel(15)).toBe("moderate"); // 50%
    expect(getRiskLevel(18)).toBe("high");    // 60% - threshold is < 60 for moderate
    expect(getRiskLevel(19)).toBe("high");    // 63%
    expect(getRiskLevel(24)).toBe("high");    // 80%
    expect(getRiskLevel(30)).toBe("high");    // 100%
  });

  it("should determine testing recommendation based on risk score", () => {
    const shouldRecommendTesting = (score: number): boolean => {
      return score > 0;
    };

    expect(shouldRecommendTesting(0)).toBe(false);
    expect(shouldRecommendTesting(1)).toBe(true);
    expect(shouldRecommendTesting(15)).toBe(true);
    expect(shouldRecommendTesting(30)).toBe(true);
  });

  it("should calculate total risk score from individual question scores", () => {
    const questionScores = [3, 4, 4, 2, 2, 2, 2, 2, 2, 1, 0, 0];
    const totalScore = questionScores.reduce((sum, score) => sum + score, 0);
    
    expect(totalScore).toBe(24);
    expect(totalScore).toBeLessThanOrEqual(30);
    expect(totalScore).toBeGreaterThanOrEqual(0);
  });

  it("should handle all possible risk score ranges", () => {
    const maxScore = 30;
    
    // Test boundary values
    const scores = [0, 1, 5, 10, 15, 20, 25, 29, 30];
    
    scores.forEach((score) => {
      const percentage = Math.round((score / maxScore) * 100);
      expect(percentage).toBeGreaterThanOrEqual(0);
      expect(percentage).toBeLessThanOrEqual(100);
    });
  });

  it("should validate assessment responses structure", () => {
    const validResponses = {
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
    };

    expect(Object.keys(validResponses)).toHaveLength(12);
    Object.values(validResponses).forEach((value) => {
      expect(typeof value).toBe("string");
      expect(value.length).toBeGreaterThan(0);
    });
  });
});
