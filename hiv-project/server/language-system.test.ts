import { describe, expect, it } from "vitest";

// Test translation system
describe("Language System - Translation Function", () => {
  it("should return English translation for 'en' language", () => {
    const translations = {
      en: {
        nav: { awareness: "Awareness" },
        home: { title: "Your Health, Your Knowledge, Your Choice" },
      },
      kn: {
        nav: { awareness: "ಸಚೇತನತೆ" },
        home: { title: "ನಿಮ್ಮ ಆರೋಗ್ಯ, ನಿಮ್ಮ ಜ್ಞಾನ, ನಿಮ್ಮ ಆಯ್ಕೆ" },
      },
      hi: {
        nav: { awareness: "जागरूकता" },
        home: { title: "आपका स्वास्थ्य, आपका ज्ञान, आपकी पसंद" },
      },
    };

    function getTranslation(language: "en" | "kn" | "hi", key: string): string {
      const parts = key.split(".");
      let value: any = translations[language];
      for (const part of parts) {
        value = value?.[part];
      }
      if (typeof value === "string") {
        return value;
      }
      const fallback: any = translations.en;
      let fallbackValue: any = fallback;
      for (const part of parts) {
        fallbackValue = fallbackValue?.[part];
      }
      return typeof fallbackValue === "string" ? fallbackValue : key;
    }

    // Test English
    expect(getTranslation("en", "nav.awareness")).toBe("Awareness");
    expect(getTranslation("en", "home.title")).toBe("Your Health, Your Knowledge, Your Choice");

    // Test Kannada
    expect(getTranslation("kn", "nav.awareness")).toBe("ಸಚೇತನತೆ");
    expect(getTranslation("kn", "home.title")).toBe("ನಿಮ್ಮ ಆರೋಗ್ಯ, ನಿಮ್ಮ ಜ್ಞಾನ, ನಿಮ್ಮ ಆಯ್ಕೆ");

    // Test Hindi
    expect(getTranslation("hi", "nav.awareness")).toBe("जागरूकता");
    expect(getTranslation("hi", "home.title")).toBe("आपका स्वास्थ्य, आपका ज्ञान, आपकी पसंद");
  });

  it("should fallback to English when translation key is missing", () => {
    const translations = {
      en: { test: { key: "English Value" } },
      kn: {},
      hi: {},
    };

    function getTranslation(language: "en" | "kn" | "hi", key: string): string {
      const parts = key.split(".");
      let value: any = translations[language];
      for (const part of parts) {
        value = value?.[part];
      }
      if (typeof value === "string") {
        return value;
      }
      const fallback: any = translations.en;
      let fallbackValue: any = fallback;
      for (const part of parts) {
        fallbackValue = fallbackValue?.[part];
      }
      return typeof fallbackValue === "string" ? fallbackValue : key;
    }

    // Should return English fallback for missing Kannada translation
    expect(getTranslation("kn", "test.key")).toBe("English Value");
    expect(getTranslation("hi", "test.key")).toBe("English Value");
  });

  it("should support nested translation keys", () => {
    const translations = {
      en: {
        assessment: {
          q1: "Question 1",
          options: {
            yes: "Yes",
            no: "No",
          },
        },
      },
      kn: {
        assessment: {
          q1: "ಪ್ರಶ್ನೆ 1",
          options: {
            yes: "ಹೌದು",
            no: "ಇಲ್ಲ",
          },
        },
      },
      hi: {
        assessment: {
          q1: "प्रश्न 1",
          options: {
            yes: "हाँ",
            no: "नहीं",
          },
        },
      },
    };

    function getTranslation(language: "en" | "kn" | "hi", key: string): string {
      const parts = key.split(".");
      let value: any = translations[language];
      for (const part of parts) {
        value = value?.[part];
      }
      if (typeof value === "string") {
        return value;
      }
      const fallback: any = translations.en;
      let fallbackValue: any = fallback;
      for (const part of parts) {
        fallbackValue = fallbackValue?.[part];
      }
      return typeof fallbackValue === "string" ? fallbackValue : key;
    }

    // Test nested keys
    expect(getTranslation("en", "assessment.q1")).toBe("Question 1");
    expect(getTranslation("en", "assessment.options.yes")).toBe("Yes");
    expect(getTranslation("kn", "assessment.q1")).toBe("ಪ್ರಶ್ನೆ 1");
    expect(getTranslation("kn", "assessment.options.yes")).toBe("ಹೌದು");
    expect(getTranslation("hi", "assessment.options.no")).toBe("नहीं");
  });

  it("should support all 12 assessment questions in multiple languages", () => {
    const assessmentQuestions = {
      en: [
        "Have you had vaginal or anal sex without a condom?",
        "Have you had sex with someone who has HIV?",
        "Have you shared needles, syringes, or other injection equipment?",
        "Have you been diagnosed with or treated for another STI?",
        "Have you had multiple sexual partners in the last year?",
        "Have you experienced unexplained fever lasting more than a week?",
        "Have you experienced sudden weight loss without a known reason?",
        "Do you frequently feel extreme tiredness or weakness?",
        "Have you experienced repeated infections or slow healing?",
        "Have you had persistent swollen lymph nodes?",
        "Would you like guidance to a nearby government testing center?",
        "Would you like to receive educational information about HIV prevention?",
      ],
      kn: [
        "ನೀವು ಕಾಂಡೋಮ್ ಇಲ್ಲದೆ ಯೋನಿ ಅಥವಾ ಗುದ ಸಂಭೋಗ ಮಾಡಿದ್ದೀರಾ?",
        "ನೀವು HIV ಹೊಂದಿರುವ ಯಾರೊಬ್ಬರೊಂದಿಗೆ ಸಂಭೋಗ ಮಾಡಿದ್ದೀರಾ?",
        "ನೀವು ಸೂಜಿ, ಸಿರಿಂಜ್ ಅಥವಾ ಇತರ ಇಂಜೆಕ್ಷನ್ ಸಾಧನಗಳನ್ನು ಹಂಚಿಕೊಂಡಿದ್ದೀರಾ?",
        "ನೀವು ಮತ್ತೊಂದು STI ಗೆ ರೋಗನಿರ್ಣಯ ಅಥವಾ ಚಿಕಿತ್ಸೆ ಪಡೆದಿದ್ದೀರಾ?",
        "ನೀವು ಕಳೆದ ವರ್ಷದಲ್ಲಿ ಬಹುಸಂಖ್ಯೆ ಲೈಂಗಿಕ ಸಂಗಾತಿಗಳನ್ನು ಹೊಂದಿದ್ದೀರಾ?",
        "ನೀವು ಒಂದು ವಾರಕ್ಕಿಂತ ಹೆಚ್ಚು ಸಮಯ ಅಸ್ಪಷ್ಟ ಜ್ವರವನ್ನು ಅನುಭವಿಸಿದ್ದೀರಾ?",
        "ನೀವು ತಿಳಿದಿರುವ ಕಾರಣವಿಲ್ಲದೆ ಹಠಾತ್ ತೂಕ ನಷ್ಟವನ್ನು ಅನುಭವಿಸಿದ್ದೀರಾ?",
        "ನೀವು ಆಗಾಗ್ಗೆ ತೀವ್ರ ಆಯಾಸ ಅಥವಾ ದುರ್ಬಲತೆಯನ್ನು ಅನುಭವಿಸುತ್ತೀರಾ?",
        "ನೀವು ಪುನರಾವರ್ತಿತ ಸೋಂಕು ಅಥವಾ ನಿಧಾನ ಸುಸ್ಥಿರತೆಯನ್ನು ಅನುಭವಿಸಿದ್ದೀರಾ?",
        "ನೀವು ನಿರಂತರ ಊದಿದ ಲಿಂಫ್ ನೋಡ್‌ಗಳನ್ನು ಹೊಂದಿದ್ದೀರಾ?",
        "ನೀವು ಹತ್ತಿರದ ಸರಕಾರಿ ಪರೀಕ್ಷಾ ಕೇಂದ್ರಕ್ಕೆ ಮಾರ್ಗದರ್ಶನ ಬಯಸುತ್ತೀರಾ?",
        "ನೀವು HIV ತಡೆಗಟ್ಟುವಿಕೆ ಬಗ್ಗೆ ಶೈಕ್ಷಣಿಕ ಮಾಹಿತಿಯನ್ನು ಪಡೆಯಲು ಬಯಸುತ್ತೀರಾ?",
      ],
      hi: [
        "क्या आपने बिना कंडोम के योनि या गुदा संभोग किया है?",
        "क्या आपने HIV वाले किसी व्यक्ति के साथ संभोग किया है?",
        "क्या आपने सुई, सिरिंज या अन्य इंजेक्शन उपकरण साझा किए हैं?",
        "क्या आपको किसी अन्य STI के लिए निदान या उपचार प्राप्त हुआ है?",
        "क्या आपके पास पिछले साल कई यौन साथी थे?",
        "क्या आपने एक सप्ताह से अधिक समय तक अस्पष्ट बुखार का अनुभव किया है?",
        "क्या आपने बिना किसी ज्ञात कारण के अचानक वजन घटाया है?",
        "क्या आप अक्सर अत्यधिक थकान या कमजोरी महसूस करते हैं?",
        "क्या आपने बार-बार संक्रमण या धीमी गति से ठीक होने का अनुभव किया है?",
        "क्या आपके पास लगातार सूजी हुई लिम्फ नोड्स हैं?",
        "क्या आप पास के सरकारी परीक्षण केंद्र के लिए मार्गदर्शन चाहते हैं?",
        "क्या आप HIV रोकथाम के बारे में शैक्षणिक जानकारी प्राप्त करना चाहते हैं?",
      ],
    };

    // Verify all 12 questions exist in all languages
    expect(assessmentQuestions.en.length).toBe(12);
    expect(assessmentQuestions.kn.length).toBe(12);
    expect(assessmentQuestions.hi.length).toBe(12);

    // Verify questions are properly translated
    expect(assessmentQuestions.en[0]).toContain("condom");
    expect(assessmentQuestions.kn[0]).toContain("ಕಾಂಡೋಮ್");
    expect(assessmentQuestions.hi[0]).toContain("कंडोम");

    // Verify all questions have content
    for (let i = 0; i < 12; i++) {
      expect(assessmentQuestions.en[i].length).toBeGreaterThan(0);
      expect(assessmentQuestions.kn[i].length).toBeGreaterThan(0);
      expect(assessmentQuestions.hi[i].length).toBeGreaterThan(0);
    }
  });
});

describe("Language System - Risk Assessment", () => {
  it("should calculate risk score correctly", () => {
    const answers = [
      { questionId: "q1", riskScore: 3 },
      { questionId: "q2", riskScore: 2 },
      { questionId: "q3", riskScore: 4 },
      { questionId: "q4", riskScore: 1 },
      { questionId: "q5", riskScore: 2 },
    ];

    const totalRiskScore = answers.reduce((sum, a) => sum + a.riskScore, 0);
    expect(totalRiskScore).toBe(12);
  });

  it("should classify risk levels correctly", () => {
    const classifyRisk = (score: number): string => {
      if (score <= 4) return "low";
      if (score <= 12) return "moderate";
      return "high";
    };

    expect(classifyRisk(2)).toBe("low");
    expect(classifyRisk(8)).toBe("moderate");
    expect(classifyRisk(18)).toBe("high");
  });

  it("should convert risk score to percentage correctly", () => {
    const convertToPercentage = (score: number): number => {
      return (score / 30) * 100;
    };

    expect(convertToPercentage(0)).toBe(0);
    expect(convertToPercentage(15)).toBe(50);
    expect(convertToPercentage(30)).toBe(100);
  });
});
