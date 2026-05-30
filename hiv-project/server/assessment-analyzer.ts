import { invokeLLM } from "./_core/llm";

export interface AssessmentInput {
  q1_exposure: string;
  q2_partners: string;
  q3_sti: string;
  q4_prep: string;
  q5_condom: string;
  q6_needle: string;
  q7_symptoms: string;
  q8_testing: string;
}

export interface AnalysisResult {
  riskLevel: "low" | "moderate" | "high";
  recommendation: string;
  shouldTest: boolean;
  reasoning: string;
}

const ASSESSMENT_SYSTEM_PROMPT = `You are an HIV risk assessment analyzer. Based on user responses, analyze risk level and provide recommendations. Risk levels: LOW (no recent unprotected sex, consistent condom use), MODERATE (some risk factors), HIGH (multiple significant risk factors). Always recommend testing for moderate/high risk.`;

export async function analyzeAssessment(
  responses: AssessmentInput
): Promise<AnalysisResult> {
  try {
    const assessmentText = `Assessment: Recent unprotected sex: ${responses.q1_exposure}, Partners: ${responses.q2_partners}, STI history: ${responses.q3_sti}, PrEP: ${responses.q4_prep}, Condom use: ${responses.q5_condom}, Needle sharing: ${responses.q6_needle}, Symptoms: ${responses.q7_symptoms}, Previous testing: ${responses.q8_testing}. Provide JSON with riskLevel (low/moderate/high), recommendation, shouldTest (boolean), reasoning.`;

    const response = await invokeLLM({
      messages: [
        { role: "system", content: ASSESSMENT_SYSTEM_PROMPT },
        { role: "user", content: assessmentText },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (!content || typeof content !== "string") {
      throw new Error("Invalid response from LLM");
    }

    const result = JSON.parse(content) as AnalysisResult;
    return result;
  } catch (error) {
    console.error("[Assessment Analyzer] Error:", error);
    throw new Error("Failed to analyze assessment");
  }
}
