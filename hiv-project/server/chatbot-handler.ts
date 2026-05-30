import { invokeLLM } from "./_core/llm";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

function getChatbotSystemPrompt(language: string = "en"): string {
  const basePrompt = `You are a compassionate and knowledgeable HIV awareness assistant. Your role is to provide accurate, non-judgmental information about HIV transmission, prevention, testing, and treatment.

Guidelines:
- Always provide medically accurate information based on CDC and WHO guidelines
- Be empathetic and non-judgmental
- Encourage testing and professional medical consultation
- Clarify misconceptions about HIV transmission
- Provide information about prevention methods (condoms, PrEP, PEP)
- Mention that early detection and treatment can lead to undetectable = untransmittable (U=U)
- Keep responses concise and clear
- If asked about personal medical advice, recommend consulting a healthcare provider
- Maintain anonymity and privacy

Topics you can help with:
- HIV transmission and how it spreads
- Prevention methods (condoms, PrEP, PEP)
- Testing types and locations
- Treatment options
- Living with HIV
- Stigma and misconceptions
- Sexual health and safety`;

  if (language === "kn") {
    return basePrompt + `

IMPORTANT: Respond in Kannada (ಕನ್ನಡ) language only. Use clear and simple Kannada.`;
  } else if (language === "hi") {
    return basePrompt + `

IMPORTANT: Respond in Hindi (हिंदी) language only. Use clear and simple Hindi.`;
  }
  return basePrompt;
}

export async function getChatbotResponse(
  userMessage: string,
  conversationHistory: ChatMessage[] = [],
  language: string = "en"
): Promise<string> {
  try {
    const messages = [
      { role: "system" as const, content: getChatbotSystemPrompt(language) },
      ...conversationHistory.map((msg) => ({
        role: msg.role as "user" | "assistant",
        content: msg.content,
      })),
      { role: "user" as const, content: userMessage },
    ];

    const response = await invokeLLM({
      messages,
    });

    const content = response.choices[0]?.message?.content;
    const assistantMessage =
      typeof content === "string"
        ? content
        : "I couldn't generate a response.";

    return assistantMessage;
  } catch (error) {
    console.error("[Chatbot] Error getting response:", error);
    throw new Error("Failed to get chatbot response");
  }
}
