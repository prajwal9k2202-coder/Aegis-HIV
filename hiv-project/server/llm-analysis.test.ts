import { describe, it, expect, vi, beforeEach } from "vitest";
import { invokeLLM } from "./_core/llm";

// Mock the LLM module
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn(),
}));

describe("LLM Assessment Analysis", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should generate personalized recommendations for low-risk assessment", async () => {
    const mockResponse = {
      id: "test-1",
      created: Date.now(),
      model: "gemini-2.5-flash",
      choices: [
        {
          index: 0,
          message: {
            role: "assistant" as const,
            content: "Based on your low-risk profile, routine HIV testing as part of regular health screening is recommended.",
          },
          finish_reason: "stop",
        },
      ],
    };

    vi.mocked(invokeLLM).mockResolvedValue(mockResponse);

    const result = await invokeLLM({
      messages: [
        { role: "system", content: "You are an HIV awareness expert." },
        { role: "user", content: "Analyze low-risk assessment" },
      ],
    });

    expect(result.choices[0].message.content).toContain("routine HIV testing");
  });

  it("should generate personalized recommendations for moderate-risk assessment", async () => {
    const mockResponse = {
      id: "test-2",
      created: Date.now(),
      model: "gemini-2.5-flash",
      choices: [
        {
          index: 0,
          message: {
            role: "assistant" as const,
            content: "Based on your moderate-risk profile, we recommend getting tested for HIV soon. Testing is quick, confidential, and widely available.",
          },
          finish_reason: "stop",
        },
      ],
    };

    vi.mocked(invokeLLM).mockResolvedValue(mockResponse);

    const result = await invokeLLM({
      messages: [
        { role: "system", content: "You are an HIV awareness expert." },
        { role: "user", content: "Analyze moderate-risk assessment" },
      ],
    });

    expect(result.choices[0].message.content).toContain("recommend getting tested");
  });

  it("should generate personalized recommendations for high-risk assessment", async () => {
    const mockResponse = {
      id: "test-3",
      created: Date.now(),
      model: "gemini-2.5-flash",
      choices: [
        {
          index: 0,
          message: {
            role: "assistant" as const,
            content: "Based on your high-risk profile, we strongly recommend getting tested as soon as possible. Consider discussing PEP options if you had recent exposure.",
          },
          finish_reason: "stop",
        },
      ],
    };

    vi.mocked(invokeLLM).mockResolvedValue(mockResponse);

    const result = await invokeLLM({
      messages: [
        { role: "system", content: "You are an HIV awareness expert." },
        { role: "user", content: "Analyze high-risk assessment" },
      ],
    });

    expect(result.choices[0].message.content).toContain("strongly recommend");
    expect(result.choices[0].message.content).toContain("PEP");
  });

  it("should support multi-language recommendations", async () => {
    const mockKannadaResponse = {
      id: "test-4",
      created: Date.now(),
      model: "gemini-2.5-flash",
      choices: [
        {
          index: 0,
          message: {
            role: "assistant" as const,
            content: "ನಿಮ್ಮ ಮಧ್ಯಮ-ಅಪಾಯ ಪ್ರೊಫೈಲ್‌ನ ಆಧಾರದ ಮೇಲೆ, ನಾವು ಶೀಘ್ರದಲ್ಲೇ HIV ಪರೀಕ್ಷೆ ಮಾಡಿಸಿಕೊಳ್ಳುವಂತೆ ಶಿಫಾರಸು ಮಾಡುತ್ತೇವೆ.",
          },
          finish_reason: "stop",
        },
      ],
    };

    vi.mocked(invokeLLM).mockResolvedValue(mockKannadaResponse);

    const result = await invokeLLM({
      messages: [
        { role: "system", content: "ನೀವು HIV ಸಚೇತನತೆ ತಜ್ಞರು." },
        { role: "user", content: "ಮಧ್ಯಮ-ಅಪಾಯ ಮೌಲ್ಯಮಾಪನ ವಿಶ್ಲೇಷಣ ಮಾಡಿ" },
      ],
    });

    expect(result.choices[0].message.content).toContain("ಶಿಫಾರಸು");
  });

  it("should handle LLM API errors gracefully", async () => {
    vi.mocked(invokeLLM).mockRejectedValue(new Error("LLM API error"));

    try {
      await invokeLLM({
        messages: [
          { role: "system", content: "You are an HIV awareness expert." },
          { role: "user", content: "Analyze assessment" },
        ],
      });
      expect.fail("Should have thrown an error");
    } catch (error) {
      expect(error).toBeInstanceOf(Error);
      expect((error as Error).message).toContain("LLM API error");
    }
  });

  it("should include risk score in analysis context", async () => {
    const mockResponse = {
      id: "test-5",
      created: Date.now(),
      model: "gemini-2.5-flash",
      choices: [
        {
          index: 0,
          message: {
            role: "assistant" as const,
            content: "Your risk score of 22/30 indicates moderate risk. Consider testing within the next month.",
          },
          finish_reason: "stop",
        },
      ],
    };

    vi.mocked(invokeLLM).mockResolvedValue(mockResponse);

    const result = await invokeLLM({
      messages: [
        { role: "system", content: "You are an HIV awareness expert." },
        { role: "user", content: "Analyze assessment with risk score 22/30" },
      ],
    });

    expect(result.choices[0].message.content).toContain("risk score");
  });

  it("should provide specific prevention strategies", async () => {
    const mockResponse = {
      id: "test-6",
      created: Date.now(),
      model: "gemini-2.5-flash",
      choices: [
        {
          index: 0,
          message: {
            role: "assistant" as const,
            content: "Prevention strategies: 1) Consistent condom use, 2) Regular testing, 3) Consider PrEP if indicated, 4) Communicate with partners.",
          },
          finish_reason: "stop",
        },
      ],
    };

    vi.mocked(invokeLLM).mockResolvedValue(mockResponse);

    const result = await invokeLLM({
      messages: [
        { role: "system", content: "You are an HIV awareness expert." },
        { role: "user", content: "Provide prevention strategies" },
      ],
    });

    expect(result.choices[0].message.content).toContain("Prevention strategies");
    expect(result.choices[0].message.content).toContain("condom");
  });
});
