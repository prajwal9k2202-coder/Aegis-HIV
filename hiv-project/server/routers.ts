import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { createAssessment, getAssessmentBySessionId } from "./db";
import { invokeLLM } from "./_core/llm";
import { notifyOwner } from "./_core/notification";

// Helper function to generate system prompt based on language
function getSystemPromptForLanguage(language: string): string {
  const prompts: Record<string, string> = {
    en: `You are an HIV awareness and health guidance expert. Provide personalized, compassionate, and evidence-based recommendations for HIV testing and prevention. Your responses should be:
- Medically accurate and based on CDC/WHO guidelines
- Empathetic and non-judgmental
- Focused on harm reduction and health promotion
- Clear about the importance of professional medical consultation
- Respectful of privacy and confidentiality concerns

Provide specific, actionable guidance based on the user's risk assessment results.`,
    kn: `ನೀವು HIV ಸಚೇತನತೆ ಮತ್ತು ಆರೋಗ್ಯ ಮಾರ್ಗದರ್ಶನ ತಜ್ಞರು. HIV ಪರೀಕ್ಷೆ ಮತ್ತು ತಡೆಗಟ್ಟುವಿಕೆಗೆ ವ್ಯಕ್ತಿಗತಗೊಳಿಸಿದ, ಸಹಾನುಭೂತಿಶೀಲ ಮತ್ತು ಸಾಕ್ಷ್ಯ-ಆಧಾರಿತ ಶಿಫಾರಸುಗಳನ್ನು ಒದಗಿಸಿ. ನಿಮ್ಮ ಪ್ರತಿಕ್ರಿಯೆಗಳು ಹೀಗಿರಬೇಕು:
- ವೈದ್ಯಕೀಯವಾಗಿ ನಿಖರ ಮತ್ತು CDC/WHO ಮಾರ್ಗಸೂಚಿಗಳನ್ನು ಆಧರಿಸಿ
- ಸಹಾನುಭೂತಿಶೀಲ ಮತ್ತು ತೀರ್ಪುಮುಕ್ತ
- ಹಾನಿ ಕಡಿತ ಮತ್ತು ಆರೋಗ್ಯ ಪ್ರಚಾರದ ಮೇಲೆ ಕೇಂದ್ರೀಕೃತ
- ವೃತ್ತಿಪರ ವೈದ್ಯಕೀಯ ಸಲಹೆಯ ಪ್ರಾಮುಖ್ಯತೆ ಬಗ್ಗೆ ಸ್ಪಷ್ಟ
- ಗೌಪ್ಯತೆ ಮತ್ತು ಗೋಪನೀಯತೆ ಕಾಳಜಿಗಳನ್ನು ಗೌರವಿಸುವುದು

ಬಳಕೆದಾರರ ಅಪಾಯ ಮೌಲ್ಯಮಾಪನ ಫಲಿತಾಂಶಗಳ ಆಧಾರದ ಮೇಲೆ ನಿರ್ದಿಷ್ಟ, ಕ್ರಿಯಾಯೋಗ್ಯ ಮಾರ್ಗದರ್ಶನ ಒದಗಿಸಿ.`,
    hi: `आप HIV जागरूकता और स्वास्थ्य मार्गदर्शन विशेषज्ञ हैं। HIV परीक्षण और रोकथाम के लिए व्यक्तिगतकृत, सहानुभूतिपूर्ण और साक्ष्य-आधारित सिफारिशें प्रदान करें। आपकी प्रतिक्रियाएं होनी चाहिए:
- चिकित्सकीय रूप से सटीक और CDC/WHO दिशानिर्देशों पर आधारित
- सहानुभूतिपूर्ण और निर्णय रहित
- नुकसान में कमी और स्वास्थ्य प्रचार पर केंद्रित
- व्यावसायिक चिकित्सा परामर्श के महत्व के बारे में स्पष्ट
- गोपनीयता और गोपनीयता संबंधी चिंताओं का सम्मान करना

उपयोगकर्ता के जोखिम मूल्यांकन परिणामों के आधार पर विशिष्ट, कार्यकारी मार्गदर्शन प्रदान करें।`,
  };
  return prompts[language] || prompts.en;
}

// Helper function to generate analysis prompt
function generateAnalysisPrompt(
  riskLevel: string,
  riskScore: number,
  responses: Record<string, any>
): string {
  return `Based on the following HIV risk assessment results, provide personalized guidance:

Risk Level: ${riskLevel}
Risk Score: ${riskScore}/30
Assessment Responses: ${JSON.stringify(responses, null, 2)}

Please provide:
1. A brief assessment of the risk level
2. Specific recommendations for HIV testing (timing, frequency, type)
3. Prevention strategies tailored to their risk factors
4. Information about PEP/PrEP if applicable
5. Guidance on next steps and where to seek help
6. Encouragement and supportive messaging

Keep the response concise, practical, and compassionate.`;
}

// Helper function for basic recommendation fallback
function generateBasicRecommendation(riskLevel: string, language: string): string {
  const recommendations: Record<string, Record<string, string>> = {
    en: {
      low: "Based on your responses, your risk level appears to be low. However, the CDC recommends that everyone between ages 13-64 get tested for HIV at least once as part of routine healthcare. Consider getting tested as part of your regular health screening.",
      moderate: "Based on your responses, your risk level appears to be moderate. We recommend that you get tested for HIV. Testing is quick, confidential, and widely available. Many testing centers offer free or low-cost services.",
      high: "Based on your responses, your risk level appears to be high. We strongly recommend that you get tested for HIV as soon as possible. Testing is confidential, free or low-cost, and available at many locations. Early detection enables early treatment.",
    },
    kn: {
      low: "ನಿಮ್ಮ ಪ್ರತಿಕ್ರಿಯೆಗಳ ಆಧಾರದ ಮೇಲೆ, ನಿಮ್ಮ ಅಪಾಯ ಮಟ್ಟ ಕಡಿಮೆ ತೋರುತ್ತದೆ. ಆದಾಗ್ಯೂ, CDC ನಿಯಮಿತ ಆರೋಗ್ಯಸೇವೆಯ ಭಾಗವಾಗಿ 13-64 ವರ್ಷ ವಯಸ್ಸಿನ ಎಲ್ಲರು ಕನಿಷ್ಠ ಒಮ್ಮೆ HIV ಪರೀಕ್ಷೆ ಮಾಡಿಸಿಕೊಳ್ಳುವಂತೆ ಶಿಫಾರಸು ಮಾಡುತ್ತದೆ.",
      moderate: "ನಿಮ್ಮ ಪ್ರತಿಕ್ರಿಯೆಗಳ ಆಧಾರದ ಮೇಲೆ, ನಿಮ್ಮ ಅಪಾಯ ಮಟ್ಟ ಮಧ್ಯಮ ತೋರುತ್ತದೆ. ನೀವು HIV ಪರೀಕ್ಷೆ ಮಾಡಿಸಿಕೊಳ್ಳುವಂತೆ ನಾವು ಶಿಫಾರಸು ಮಾಡುತ್ತೇವೆ. ಪರೀಕ್ಷೆ ತ್ವರಿತ, ಗೋಪನೀಯ ಮತ್ತು ವ್ಯಾಪಕವಾಗಿ ಲಭ್ಯವಿದೆ.",
      high: "ನಿಮ್ಮ ಪ್ರತಿಕ್ರಿಯೆಗಳ ಆಧಾರದ ಮೇಲೆ, ನಿಮ್ಮ ಅಪಾಯ ಮಟ್ಟ ಹೆಚ್ಚು ತೋರುತ್ತದೆ. ನೀವು ಆಸನ್ನ HIV ಪರೀಕ್ಷೆ ಮಾಡಿಸಿಕೊಳ್ಳುವಂತೆ ನಾವು ಬಲವಾಗಿ ಶಿಫಾರಸು ಮಾಡುತ್ತೇವೆ.",
    },
    hi: {
      low: "आपकी प्रतिक्रियाओं के आधार पर, आपका जोखिम स्तर कम प्रतीत होता है। हालांकि, CDC सिफारिश करता है कि 13-64 वर्ष के बीच सभी को नियमित स्वास्थ्यसेवा के हिस्से के रूप में कम से कम एक बार HIV परीक्षण करवाना चाहिए।",
      moderate: "आपकी प्रतिक्रियाओं के आधार पर, आपका जोखिम स्तर मध्यम प्रतीत होता है। हम अनुशंसा करते हैं कि आप HIV परीक्षण करवाएं। परीक्षण तेज़, गोपनीय और व्यापक रूप से उपलब्ध है।",
      high: "आपकी प्रतिक्रियाओं के आधार पर, आपका जोखिम स्तर अधिक प्रतीत होता है। हम दृढ़ता से अनुशंसा करते हैं कि आप जल्द से जल्द HIV परीक्षण करवाएं।",
    },
  };

  const langRecommendations = recommendations[language] || recommendations.en;
  return langRecommendations[riskLevel as keyof typeof langRecommendations] || langRecommendations.moderate;
}

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  assessment: router({
    /**
     * Submit anonymous HIV risk assessment
     * No authentication required - completely anonymous
     */
    submit: publicProcedure
      .input(
        z.object({
          sessionId: z.string().min(1),
          responses: z.record(z.string(), z.any()), // Assessment answers
          riskLevel: z.enum(["low", "moderate", "high"]),
          riskScore: z.number().min(0).max(30),
          recommendation: z.string(),
          shouldTest: z.boolean(),
        })
      )
      .mutation(async ({ input }) => {
        try {
          await createAssessment({
            sessionId: input.sessionId,
            riskLevel: input.riskLevel,
            riskScore: input.riskScore,
            recommendation: input.recommendation,
            shouldTest: input.shouldTest ? 1 : 0,
            responses: JSON.stringify(input.responses),
          });

          // Notify owner for high-risk assessments (anonymously)
          if (input.riskLevel === "high") {
            try {
              const shortRec = input.recommendation.substring(0, 200);
              await notifyOwner({
                title: "High-Risk HIV Assessment Submitted",
                content: `A user has completed the HIV risk assessment with a HIGH risk level (Score: ${input.riskScore}/30).\n\nThis is an automated notification for awareness purposes. No personal data is collected or stored.\n\nRecommendation provided: ${shortRec}...`,
              });
            } catch (notificationError) {
              console.warn(
                "Failed to send owner notification for high-risk assessment:",
                notificationError
              );
              // Don't fail the assessment submission if notification fails
            }
          }

          return { success: true, sessionId: input.sessionId };
        } catch (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to submit assessment",
          });
        }
      }),

    /**
     * Get assessment results by session ID
     * No authentication required - anonymous access
     */
    getResults: publicProcedure
      .input(z.object({ sessionId: z.string().min(1) }))
      .query(async ({ input }) => {
        const assessment = await getAssessmentBySessionId(input.sessionId);
        if (!assessment) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Assessment not found",
          });
        }
        return {
          riskLevel: assessment.riskLevel,
          riskScore: assessment.riskScore,
          recommendation: assessment.recommendation,
          shouldTest: assessment.shouldTest === 1,
          createdAt: assessment.createdAt,
        };
      }),

    /**
     * Analyze assessment responses using LLM for AI-powered recommendations
     * No authentication required - completely anonymous
     */
    analyzeWithLLM: publicProcedure
      .input(
        z.object({
          riskLevel: z.enum(["low", "moderate", "high"]),
          riskScore: z.number().min(0).max(30),
          responses: z.record(z.string(), z.any()),
          language: z.enum(["en", "kn", "hi"]).default("en"),
        })
      )
      .mutation(async ({ input }) => {
        try {
          const systemPrompt = getSystemPromptForLanguage(input.language);
          const userPrompt = generateAnalysisPrompt(input.riskLevel, input.riskScore, input.responses);

          const result = await invokeLLM({
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt },
            ],
          });

          const recommendation = result.choices[0].message.content as string;
          return {
            success: true,
            recommendation,
            riskLevel: input.riskLevel,
            riskScore: input.riskScore,
          };
        } catch (error) {
          console.error("LLM analysis failed:", error);
          // Fallback to basic recommendation if LLM fails
          return {
            success: false,
            recommendation: generateBasicRecommendation(input.riskLevel, input.language),
            riskLevel: input.riskLevel,
            riskScore: input.riskScore,
          };
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
