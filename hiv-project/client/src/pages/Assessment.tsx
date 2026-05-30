import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ChevronRight, ChevronLeft, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { nanoid } from "nanoid";
import { trpc } from "@/lib/trpc";
import { useLanguage } from "@/contexts/LanguageContext";
import { getTranslation } from "@/lib/translations";

interface QuestionResponse {
  questionId: string;
  answer: string;
  riskScore: number;
}

const ASSESSMENT_QUESTIONS = [
  { id: "q1", options: [{ label: "option_no", riskScore: 0 }, { label: "option_yes_recent", riskScore: 3 }, { label: "option_yes_old", riskScore: 1 }, { label: "option_prefer_not", riskScore: 0 }] },
  { id: "q2", options: [{ label: "option_no", riskScore: 0 }, { label: "option_yes_with_condoms", riskScore: 1 }, { label: "option_yes_without_condoms", riskScore: 4 }, { label: "option_prefer_not", riskScore: 0 }] },
  { id: "q3", options: [{ label: "option_no", riskScore: 0 }, { label: "option_yes_year", riskScore: 4 }, { label: "option_yes_year_ago", riskScore: 2 }, { label: "option_prefer_not", riskScore: 0 }] },
  { id: "q4", options: [{ label: "option_no", riskScore: 0 }, { label: "option_yes_year", riskScore: 2 }, { label: "option_yes_year_ago", riskScore: 1 }, { label: "option_prefer_not", riskScore: 0 }] },
  { id: "q5", options: [{ label: "option_no", riskScore: 0 }, { label: "option_2_5_partners", riskScore: 1 }, { label: "option_more_5_partners", riskScore: 2 }, { label: "option_prefer_not", riskScore: 0 }] },
  { id: "q6", options: [{ label: "option_no", riskScore: 0 }, { label: "option_yes", riskScore: 2 }, { label: "option_prefer_not", riskScore: 0 }] },
  { id: "q7", options: [{ label: "option_no", riskScore: 0 }, { label: "option_yes", riskScore: 2 }, { label: "option_prefer_not", riskScore: 0 }] },
  { id: "q8", options: [{ label: "option_no", riskScore: 0 }, { label: "option_sometimes", riskScore: 1 }, { label: "option_frequently", riskScore: 2 }, { label: "option_prefer_not", riskScore: 0 }] },
  { id: "q9", options: [{ label: "option_no", riskScore: 0 }, { label: "option_yes", riskScore: 2 }, { label: "option_prefer_not", riskScore: 0 }] },
  { id: "q10", options: [{ label: "option_no", riskScore: 0 }, { label: "option_yes", riskScore: 1 }, { label: "option_not_sure", riskScore: 1 }, { label: "option_prefer_not", riskScore: 0 }] },
  { id: "q11", options: [{ label: "option_yes", riskScore: 0 }, { label: "option_no", riskScore: 0 }] },
  { id: "q12", options: [{ label: "option_yes", riskScore: 0 }, { label: "option_no", riskScore: 0 }] },
];

export default function Assessment() {
  const [, setLocation] = useLocation();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState<QuestionResponse[]>([]);
  const [sessionId] = useState(() => nanoid());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { language } = useLanguage();
  const lang = language as "en" | "kn" | "hi";

  const submitAssessment = trpc.assessment.submit.useMutation();
  const analyzeLLM = trpc.assessment.analyzeWithLLM.useMutation();

  const handleAnswer = (answer: string, riskScore: number) => {
    const newResponses = responses.filter((r) => r.questionId !== ASSESSMENT_QUESTIONS[currentQuestion].id);
    newResponses.push({
      questionId: ASSESSMENT_QUESTIONS[currentQuestion].id,
      answer,
      riskScore,
    });
    setResponses(newResponses);
  };

  const handleNext = () => {
    if (currentQuestion < ASSESSMENT_QUESTIONS.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async () => {
    if (responses.length !== ASSESSMENT_QUESTIONS.length) {
      alert("Please answer all questions before submitting.");
      return;
    }

    setIsSubmitting(true);

    try {
      const totalRiskScore = responses.reduce((sum, r) => sum + r.riskScore, 0);
      
      let riskLevel: "low" | "moderate" | "high";
      if (totalRiskScore <= 4) {
        riskLevel = "low";
      } else if (totalRiskScore <= 12) {
        riskLevel = "moderate";
      } else {
        riskLevel = "high";
      }

      const shouldTest = totalRiskScore > 0;

      // Get AI-powered recommendation from LLM backend
      let recommendation = generateRecommendation(riskLevel, totalRiskScore, responses);
      try {
        const llmResult = await analyzeLLM.mutateAsync({
          riskLevel,
          riskScore: totalRiskScore,
          responses: Object.fromEntries(
            responses.map((r) => [r.questionId, r.answer])
          ),
          language: lang,
        });
        if (llmResult.success) {
          recommendation = llmResult.recommendation;
        }
      } catch (llmError) {
        console.warn("LLM analysis failed, using fallback recommendation:", llmError);
        // Continue with fallback recommendation
      }

      await submitAssessment.mutateAsync({
        sessionId,
        responses: Object.fromEntries(
          responses.map((r) => [r.questionId, r.answer])
        ),
        riskLevel,
        riskScore: totalRiskScore,
        recommendation,
        shouldTest,
      });

      // Navigate to results page
      setLocation(`/results?sessionId=${sessionId}`);
    } catch (error) {
      console.error("Failed to submit assessment:", error);
      alert("Failed to submit assessment. Please try again.");
      setIsSubmitting(false);
    }
  };

  const currentResponse = responses.find(
    (r) => r.questionId === ASSESSMENT_QUESTIONS[currentQuestion].id
  );
  const progress = ((currentQuestion + 1) / ASSESSMENT_QUESTIONS.length) * 100;
  const isLoadingAnalysis = analyzeLLM.isPending || submitAssessment.isPending;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-foreground">{getTranslation(lang, "assessment.title")}</h1>
          <p className="text-muted-foreground mt-2">
            {getTranslation(lang, "assessment.subtitle")}
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-foreground">
                {getTranslation(lang, "assessment.progress").replace("{current}", String(currentQuestion + 1)).replace("{total}", String(ASSESSMENT_QUESTIONS.length))}
              </span>
              <span className="text-sm text-muted-foreground">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Question Card */}
          <Card className="p-8 mb-8">
            <h2 className="text-xl font-semibold text-foreground mb-6">
              {getTranslation(lang, `assessment.${ASSESSMENT_QUESTIONS[currentQuestion].id}`)}
            </h2>

            <RadioGroup
              value={currentResponse?.answer || ""}
              onValueChange={(value) => {
                const option = ASSESSMENT_QUESTIONS[currentQuestion].options.find(
                  (o) => getTranslation(lang, `assessment.${o.label}`) === value
                );
                if (option) {
                  handleAnswer(value, option.riskScore);
                }
              }}
            >
              <div className="space-y-4">
                {ASSESSMENT_QUESTIONS[currentQuestion].options.map((option, index) => {
                  const optionLabel = getTranslation(lang, `assessment.${option.label}`);
                  return (
                    <div key={index} className="flex items-center space-x-3">
                      <RadioGroupItem value={optionLabel} id={`option-${index}`} />
                      <Label
                        htmlFor={`option-${index}`}
                        className="flex-1 cursor-pointer text-base font-normal"
                      >
                        {optionLabel}
                      </Label>
                    </div>
                  );
                })}
              </div>
            </RadioGroup>
          </Card>

          {/* Navigation Buttons */}
          <div className="flex justify-between gap-4">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
              className="gap-2"
            >
              <ChevronLeft className="h-4 w-4" />
              {getTranslation(lang, "assessment.previous")}
            </Button>

            {currentQuestion === ASSESSMENT_QUESTIONS.length - 1 ? (
              <Button
                onClick={handleSubmit}
                disabled={isLoadingAnalysis || responses.length !== ASSESSMENT_QUESTIONS.length}
                className="gap-2"
              >
                {isLoadingAnalysis && <Loader2 className="h-4 w-4 animate-spin" />}
                {isLoadingAnalysis ? getTranslation(lang, "assessment.submitting") : getTranslation(lang, "assessment.submit")}
              </Button>
            ) : (
              <Button
                onClick={handleNext}
                disabled={!currentResponse}
                className="gap-2"
              >
                {getTranslation(lang, "assessment.next")}
                <ChevronRight className="h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Info Box */}
          <div className="mt-8 p-6 bg-accent/5 border border-accent/20 rounded-lg">
            <p className="text-sm text-muted-foreground">
              <strong>Privacy Notice:</strong> This assessment is completely anonymous. We do not collect any personally identifiable information. Your responses are analyzed to provide personalized guidance about HIV testing recommendations.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

function generateRecommendation(
  riskLevel: "low" | "moderate" | "high",
  totalRiskScore: number,
  responses: QuestionResponse[]
): string {
  if (riskLevel === "low") {
    return `Based on your responses, your risk level appears to be low. However, the CDC recommends that everyone between ages 13-64 get tested for HIV at least once as part of routine healthcare. Consider getting tested as part of your regular health screening, especially if you have any concerns or if you engage in any new risk behaviors in the future.`;
  } else if (riskLevel === "moderate") {
    return `Based on your responses, your risk level appears to be moderate. We recommend that you get tested for HIV. Testing is quick, confidential, and widely available. Many testing centers offer free or low-cost services. If you have had potential exposure within the last 72 hours, consider asking about PEP (Post-Exposure Prophylaxis), an emergency medication that can prevent HIV infection if taken quickly.`;
  } else {
    return `Based on your responses, your risk level appears to be high. We strongly recommend that you get tested for HIV as soon as possible. If you have had potential exposure within the last 72 hours, seek immediate medical attention to discuss PEP (Post-Exposure Prophylaxis), an emergency medication that can prevent HIV infection if started within 72 hours. Testing is confidential, free or low-cost, and available at many locations. Early detection enables early treatment, which leads to better health outcomes.`;
  }
}
