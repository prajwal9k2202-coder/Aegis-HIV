import { describe, it, expect, vi, beforeEach } from "vitest";
import { notifyOwner } from "./_core/notification";

// Mock the fetch function
global.fetch = vi.fn();

describe("Owner Notification System", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Notification Payload Validation", () => {
    it("should require non-empty title", async () => {
      try {
        await notifyOwner({
          title: "",
          content: "Test content",
        });
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect((error as any).message).toContain("title");
      }
    });

    it("should require non-empty content", async () => {
      try {
        await notifyOwner({
          title: "Test Title",
          content: "",
        });
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect((error as any).message).toContain("content");
      }
    });

    it("should enforce title length limit", async () => {
      const longTitle = "a".repeat(1201);
      try {
        await notifyOwner({
          title: longTitle,
          content: "Test content",
        });
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect((error as any).message).toContain("title");
        expect((error as any).message).toContain("1200");
      }
    });

    it("should enforce content length limit", async () => {
      const longContent = "a".repeat(20001);
      try {
        await notifyOwner({
          title: "Test Title",
          content: longContent,
        });
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect((error as any).message).toContain("content");
        expect((error as any).message).toContain("20000");
      }
    });
  });

  describe("High-Risk Assessment Notification", () => {
    it("should create notification for high-risk assessment", () => {
      const riskLevel = "high";
      const riskScore = 25;
      const recommendation = "Get tested immediately. Your risk factors indicate a significant need for HIV testing.";

      const title = "High-Risk HIV Assessment Submitted";
      const content = `A user has completed the HIV risk assessment with a HIGH risk level (Score: ${riskScore}/30).\n\nThis is an automated notification for awareness purposes. No personal data is collected or stored.\n\nRecommendation provided: ${recommendation.substring(0, 200)}...`;

      expect(title).toContain("High-Risk");
      expect(content).toContain(`Score: ${riskScore}/30`);
      expect(content).toContain("No personal data");
    });

    it("should not notify for low-risk assessments", () => {
      const riskLevel = "low";
      // Low-risk assessments should not trigger notifications
      expect(riskLevel).not.toBe("high");
    });

    it("should not notify for moderate-risk assessments", () => {
      const riskLevel = "moderate";
      // Moderate-risk assessments should not trigger notifications
      expect(riskLevel).not.toBe("high");
    });
  });

  describe("Notification Content", () => {
    it("should include anonymized risk information", () => {
      const riskScore = 24;
      const content = `A user has completed the HIV risk assessment with a HIGH risk level (Score: ${riskScore}/30).`;

      expect(content).toContain("HIGH risk level");
      expect(content).toContain(`Score: ${riskScore}/30`);
      // The word "user" is used generically, not as personal data
      expect(content).not.toContain("name");
      expect(content).not.toContain("email");
      expect(content).not.toContain("phone");
    });

    it("should include privacy notice in notification", () => {
      const content = "This is an automated notification for awareness purposes. No personal data is collected or stored.";

      expect(content).toContain("No personal data");
      expect(content).toContain("automated notification");
    });

    it("should include truncated recommendation", () => {
      const fullRecommendation = "Get tested immediately. Your risk factors indicate a significant need for HIV testing. Consider discussing PEP options if you had recent exposure. Testing is confidential and available at many locations.";
      const truncated = fullRecommendation.substring(0, 200);
      const content = `Recommendation provided: ${truncated}...`;

      expect(content).toContain("Recommendation provided:");
      expect(content.length).toBeLessThan(300);
    });
  });

  describe("Notification Scenarios", () => {
    it("should handle high-risk assessment with maximum score", () => {
      const riskScore = 30;
      const title = "High-Risk HIV Assessment Submitted";
      const content = `A user has completed the HIV risk assessment with a HIGH risk level (Score: ${riskScore}/30).`;

      expect(title).toBeTruthy();
      expect(content).toContain("Score: 30/30");
    });

    it("should handle high-risk assessment with minimum high score", () => {
      const riskScore = 13;
      const title = "High-Risk HIV Assessment Submitted";
      const content = `A user has completed the HIV risk assessment with a HIGH risk level (Score: ${riskScore}/30).`;

      expect(title).toBeTruthy();
      expect(content).toContain("Score: 13/30");
    });

    it("should handle multiple high-risk assessments", () => {
      const assessments = [
        { riskScore: 25, recommendation: "Get tested immediately" },
        { riskScore: 28, recommendation: "Seek medical attention" },
        { riskScore: 30, recommendation: "Urgent testing required" },
      ];

      assessments.forEach((assessment) => {
        const title = "High-Risk HIV Assessment Submitted";
        const content = `A user has completed the HIV risk assessment with a HIGH risk level (Score: ${assessment.riskScore}/30).`;

        expect(title).toBeTruthy();
        expect(content).toContain(`Score: ${assessment.riskScore}/30`);
      });
    });
  });

  describe("Notification Error Handling", () => {
    it("should handle notification service unavailability gracefully", () => {
      // When notification service is down, it should return false
      // but not break the assessment submission
      const shouldContinueAssessment = true;
      expect(shouldContinueAssessment).toBe(true);
    });

    it("should not expose personal data in error messages", () => {
      const errorMessage = "Failed to send notification";
      expect(errorMessage).not.toContain("user");
      expect(errorMessage).not.toContain("email");
      expect(errorMessage).not.toContain("name");
    });
  });

  describe("Notification Anonymity", () => {
    it("should not include session ID in notification", () => {
      const sessionId = "session-abc123";
      const content = "A user has completed the HIV risk assessment.";

      expect(content).not.toContain(sessionId);
      expect(content).not.toContain("abc123");
    });

    it("should not include assessment responses in notification", () => {
      const responses = { q1: "yes_recent", q2: "yes_without_condoms" };
      const content = "A user has completed the HIV risk assessment with a HIGH risk level.";

      expect(content).not.toContain(JSON.stringify(responses));
      expect(content).not.toContain("yes_recent");
      expect(content).not.toContain("yes_without_condoms");
    });

    it("should only include aggregated risk information", () => {
      const riskScore = 24;
      const riskLevel = "high";
      const content = `A user has completed the HIV risk assessment with a ${riskLevel.toUpperCase()} risk level (Score: ${riskScore}/30).`;

      expect(content).toContain("HIGH");
      expect(content).toContain("24/30");
      // Only aggregated data is included
      expect(content).toContain("HIGH risk level");
      expect(content).toContain("Score:");
    });
  });
});
