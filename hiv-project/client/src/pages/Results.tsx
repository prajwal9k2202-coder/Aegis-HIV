import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { AlertCircle, MapPin, Home, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLanguage } from "@/contexts/LanguageContext";
import { getTranslation } from "@/lib/translations";

// ── helpers ──────────────────────────────────────────────────────────────────
const MAX_SCORE = 30;

function getRisk(score: number) {
  const pct = Math.min(Math.round((score / MAX_SCORE) * 100), 100);
  if (pct < 25) return { pct, color: "#22c55e", bg: "#f0fdf4", border: "#bbf7d0", level: "low" };
  if (pct < 60) return { pct, color: "#f59e0b", bg: "#fffbeb", border: "#fde68a", level: "moderate" };
  return { pct, color: "#ef4444", bg: "#fef2f2", border: "#fecaca", level: "high" };
}

function CircleGauge({ pct, color }: { pct: number; color: string }) {
  const r = 68, cx = 80, cy = 80;
  const circ = 2 * Math.PI * r;
  const [animated, setAnimated] = useState(0);
  useEffect(() => { const t = setTimeout(() => setAnimated(pct), 200); return () => clearTimeout(t); }, [pct]);
  return (
    <svg width="160" height="160" viewBox="0 0 160 160">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#e5e7eb" strokeWidth="10" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
        strokeDasharray={`${(animated / 100) * circ} ${circ}`}
        transform={`rotate(-90 ${cx} ${cy})`}
        style={{ transition: "stroke-dasharray 1.2s cubic-bezier(.4,0,.2,1)" }} />
      <text x={cx} y={cy - 8} textAnchor="middle" fontSize="28" fontWeight="700" fill="#1f2937" fontFamily="Georgia, serif">{pct}%</text>
      <text x={cx} y={cy + 14} textAnchor="middle" fontSize="11" fill="#6b7280" fontFamily="Georgia, serif">Risk Level</text>
    </svg>
  );
}

function getTips(riskLevel: string, lang: string) {
  const tips: Record<string, { icon: string; en: string; kn: string; hi: string }[]> = {
    low: [
      { icon: "✅", en: "Your responses suggest a low current risk level. Keep maintaining safe practices.", kn: "ನಿಮ್ಮ ಉತ್ತರಗಳು ಕಡಿಮೆ ಅಪಾಯದ ಮಟ್ಟವನ್ನು ಸೂಚಿಸುತ್ತವೆ. ಸುರಕ್ಷಿತ ಅಭ್ಯಾಸಗಳನ್ನು ಮುಂದುವರಿಸಿ.", hi: "आपके उत्तर कम जोखिम स्तर का संकेत देते हैं। सुरक्षित प्रथाओं को जारी रखें।" },
      { icon: "🩺", en: "The CDC recommends everyone aged 13–64 get tested at least once as part of routine healthcare.", kn: "CDC 13-64 ವಯಸ್ಸಿನ ಎಲ್ಲರೂ ನಿಯಮಿತ ಆರೋಗ್ಯ ಸೇವೆಯ ಭಾಗವಾಗಿ ಕನಿಷ್ಠ ಒಮ್ಮೆ ಪರೀಕ್ಷೆ ಮಾಡಿಸಿಕೊಳ್ಳಬೇಕು.", hi: "CDC सभी 13-64 आयु वर्ग के लोगों को नियमित स्वास्थ्य देखभाल के हिस्से के रूप में कम से कम एक बार परीक्षण कराने की सलाह देता है।" },
      { icon: "🔒", en: "Continue using protection and re-assess if your situation changes in the future.", kn: "ರಕ್ಷಣೆ ಬಳಸುವುದನ್ನು ಮುಂದುವರಿಸಿ ಮತ್ತು ಭವಿಷ್ಯದಲ್ಲಿ ಪರಿಸ್ಥಿತಿ ಬದಲಾದರೆ ಮರು-ಮೌಲ್ಯಮಾಪನ ಮಾಡಿ.", hi: "सुरक्षा का उपयोग जारी रखें और भविष्य में स्थिति बदलने पर पुनः मूल्यांकन करें।" },
    ],
    moderate: [
      { icon: "⚠️", en: "Your responses suggest a moderate risk. Getting tested is the right next step — it's quick, free, and confidential.", kn: "ನಿಮ್ಮ ಉತ್ತರಗಳು ಮಧ್ಯಮ ಅಪಾಯವನ್ನು ಸೂಚಿಸುತ್ತವೆ. ಪರೀಕ್ಷೆ ಮಾಡಿಸಿಕೊಳ್ಳುವುದು ಸರಿಯಾದ ಮುಂದಿನ ಹಂತ.", hi: "आपके उत्तर मध्यम जोखिम का संकेत देते हैं। परीक्षण करवाना सही अगला कदम है — यह त्वरित, मुफ्त और गोपनीय है।" },
      { icon: "💊", en: "If potential exposure happened within the last 72 hours, ask a doctor about PEP (Post-Exposure Prophylaxis) immediately.", kn: "ಕಳೆದ 72 ಗಂಟೆಗಳಲ್ಲಿ ಒಡ್ಡುವಿಕೆ ಸಂಭವಿಸಿದ್ದರೆ, ತಕ್ಷಣ ವೈದ್ಯರಲ್ಲಿ PEP ಬಗ್ಗೆ ಕೇಳಿ.", hi: "यदि पिछले 72 घंटों में संभावित संपर्क हुआ है, तो तुरंत डॉक्टर से PEP के बारे में पूछें।" },
      { icon: "📍", en: "Many clinics offer free or low-cost HIV testing. Use the 'Find Testing Centres' button below.", kn: "ಅನೇಕ ಚಿಕಿತ್ಸಾಲಯಗಳು ಉಚಿತ ಅಥವಾ ಕಡಿಮೆ ವೆಚ್ಚದ HIV ಪರೀಕ್ಷೆ ನೀಡುತ್ತವೆ.", hi: "कई क्लीनिक मुफ्त या कम लागत वाली HIV जांच प्रदान करते हैं।" },
    ],
    high: [
      { icon: "🚨", en: "Your responses suggest a higher risk level. Please visit a testing centre or clinic urgently — early detection means better outcomes.", kn: "ನಿಮ್ಮ ಉತ್ತರಗಳು ಹೆಚ್ಚಿನ ಅಪಾಯವನ್ನು ಸೂಚಿಸುತ್ತವೆ. ದಯವಿಟ್ಟು ತ್ವರಿತವಾಗಿ ಪರೀಕ್ಷಾ ಕೇಂದ್ರಕ್ಕೆ ಭೇಟಿ ನೀಡಿ.", hi: "आपके उत्तर उच्च जोखिम स्तर का संकेत देते हैं। कृपया तुरंत किसी परीक्षण केंद्र पर जाएं।" },
      { icon: "💊", en: "If exposure occurred within the last 72 hours, seek medical attention NOW for PEP. Time is critical.", kn: "ಕಳೆದ 72 ಗಂಟೆಗಳಲ್ಲಿ ಒಡ್ಡುವಿಕೆ ಸಂಭವಿಸಿದ್ದರೆ, ಈಗಲೇ PEP ಗಾಗಿ ವೈದ್ಯಕೀಯ ಸಹಾಯ ಪಡೆಯಿರಿ.", hi: "यदि पिछले 72 घंटों में संपर्क हुआ है, तो अभी PEP के लिए चिकित्सा सहायता लें।" },
      { icon: "🤝", en: "HIV is manageable with modern treatment. Counsellors at testing centres are trained to support you confidentially.", kn: "HIV ಅನ್ನು ಆಧುನಿಕ ಚಿಕಿತ್ಸೆಯಿಂದ ನಿರ್ವಹಿಸಬಹುದು. ಪರೀಕ್ಷಾ ಕೇಂದ್ರಗಳಲ್ಲಿ ಸಮಾಲೋಚಕರು ನಿಮಗೆ ಸಹಾಯ ಮಾಡಲು ತರಬೇತಿ ಹೊಂದಿದ್ದಾರೆ.", hi: "आधुनिक उपचार से HIV को प्रबंधित किया जा सकता है। परीक्षण केंद्रों के परामर्शदाता आपकी गोपनीय रूप से सहायता करने के लिए प्रशिक्षित हैं।" },
    ],
  };
  const set = tips[riskLevel] || tips.low;
  return set.map(t => ({ icon: t.icon, body: lang === "kn" ? t.kn : lang === "hi" ? t.hi : t.en }));
}

const INFO_CARDS = [
  { icon: "⏳", titleKey: "results.windowPeriod", bodyKey: "results.windowPeriodDesc" },
  { icon: "🔐", titleKey: "results.confidentiality", bodyKey: "results.confidentialityDesc" },
  { icon: "💉", titleKey: "results.treatment", bodyKey: "results.treatmentDesc" },
  { icon: "🛡️", titleKey: "results.prevention", bodyKey: "results.preventionDesc" },
];

// ── main component ────────────────────────────────────────────────────────────
export default function Results() {
  const [location] = useLocation();
  const [sessionId, setSessionId] = useState<string>("");
  const [, setNavLocation] = useLocation();
  const { language } = useLanguage();
  const lang = language as "en" | "kn" | "hi";
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("sessionId");
    if (id) setSessionId(id);
    setTimeout(() => setVisible(true), 100);
  }, []);

  const { data: results, isLoading, error } = trpc.assessment.getResults.useQuery(
    { sessionId },
    { enabled: !!sessionId }
  );

  const fadeIn = (delay = 0) => ({
    opacity: visible ? 1 : 0,
    transform: visible ? "translateY(0)" : "translateY(20px)",
    transition: `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms`,
  });

  if (!sessionId) return (
    <div style={centerStyle}>
      <AlertCircle style={{ width: 48, height: 48, color: "#ef4444", marginBottom: 16 }} />
      <h2 style={headingStyle}>{getTranslation(lang, "results.invalidSession")}</h2>
      <p style={subStyle}>{getTranslation(lang, "results.invalidSessionDesc")}</p>
      <button onClick={() => setNavLocation("/")} style={btnPrimary("#6b7280")}>
        🏠 {getTranslation(lang, "results.returnHome")}
      </button>
    </div>
  );

  if (isLoading) return (
    <div style={centerStyle}>
      <Loader2 style={{ width: 48, height: 48, color: "#3b82f6", marginBottom: 16, animation: "spin 1s linear infinite" }} />
      <h2 style={headingStyle}>{getTranslation(lang, "results.loading")}</h2>
      <p style={subStyle}>{getTranslation(lang, "results.loadingDesc")}</p>
    </div>
  );

  if (error || !results) return (
    <div style={centerStyle}>
      <AlertCircle style={{ width: 48, height: 48, color: "#ef4444", marginBottom: 16 }} />
      <h2 style={headingStyle}>{getTranslation(lang, "results.error")}</h2>
      <p style={subStyle}>{getTranslation(lang, "results.errorDesc")}</p>
      <button onClick={() => setNavLocation("/")} style={btnPrimary("#6b7280")}>
        🏠 {getTranslation(lang, "results.returnHome")}
      </button>
    </div>
  );

  const risk = getRisk(results.riskScore);
  const tips = getTips(results.riskLevel, lang);

  return (
    <div style={{ minHeight: "100vh", background: "#f9fafb", fontFamily: "Georgia, serif" }}>
      {/* Header */}
      <header style={{ background: "#fff", borderBottom: "1px solid #e5e7eb", padding: "24px 0" }}>
        <div style={{ maxWidth: 720, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 26 }}>🏥</span>
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "#111827" }}>HIV Awareness Platform</h1>
            <p style={{ margin: 0, fontSize: 13, color: "#6b7280", marginTop: 2 }}>{getTranslation(lang, "results.title")}</p>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 720, margin: "0 auto", padding: "36px 24px 80px" }}>

        {/* ── Risk Card ── */}
        <div style={{ ...fadeIn(0), background: risk.bg, border: `2px solid ${risk.border}`, borderRadius: 20, padding: "36px 28px", textAlign: "center", marginBottom: 24 }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
            <CircleGauge pct={risk.pct} color={risk.color} />
          </div>
          <h2 style={{ margin: "0 0 8px", fontSize: 28, fontWeight: 700, color: "#111827" }}>
            {getTranslation(lang, `results.${risk.level}Risk`)}
          </h2>
          <span style={{ display: "inline-block", background: risk.color, color: "#fff", borderRadius: 20, padding: "4px 18px", fontSize: 12, fontWeight: 700, letterSpacing: 1, marginBottom: 16 }}>
            {results.riskLevel.toUpperCase()}
          </span>
          <p style={{ margin: "0 auto", maxWidth: 460, color: "#374151", fontSize: 15, lineHeight: 1.7 }}>
            {results.shouldTest
              ? getTranslation(lang, "results.testingRecommended")
              : getTranslation(lang, "results.regularTesting")}
          </p>
          {/* Score bar */}
          <div style={{ marginTop: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#6b7280", marginBottom: 6 }}>
              <span>{getTranslation(lang, "results.riskScore")}: {results.riskScore} / {MAX_SCORE}</span>
              <span>{risk.pct}%</span>
            </div>
            <div style={{ background: "#e5e7eb", borderRadius: 99, height: 8, overflow: "hidden" }}>
              <div style={{ width: `${risk.pct}%`, height: "100%", background: risk.color, borderRadius: 99, transition: "width 1.2s cubic-bezier(.4,0,.2,1)" }} />
            </div>
          </div>
        </div>

        {/* ── What this means ── */}
        <div style={{ ...fadeIn(150), marginBottom: 24 }}>
          <h3 style={sectionTitle}>{getTranslation(lang, "results.recommendation")}</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {tips.map((tip, i) => (
              <div key={i} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: "16px 20px", display: "flex", gap: 14, alignItems: "flex-start" }}>
                <span style={{ fontSize: 26, flexShrink: 0 }}>{tip.icon}</span>
                <p style={{ margin: 0, fontSize: 14, color: "#374151", lineHeight: 1.7 }}>{tip.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Next Steps ── */}
        <div style={{ ...fadeIn(250), background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: "24px 22px", marginBottom: 24 }}>
          <h3 style={sectionTitle}>{getTranslation(lang, "results.nextSteps")}</h3>
          {[
            { num: "1", icon: "📍", title: getTranslation(lang, "results.findTesting"), sub: getTranslation(lang, "results.findTestingDesc") },
            { num: "2", icon: "🧪", title: getTranslation(lang, "results.getTested"), sub: getTranslation(lang, "results.getTestedDesc") },
            { num: "3", icon: "📋", title: getTranslation(lang, "results.followUp"), sub: getTranslation(lang, "results.followUpDesc") },
          ].map((step, i) => (
            <div key={i} style={{ display: "flex", gap: 14, alignItems: "flex-start", paddingTop: i > 0 ? 16 : 0, marginTop: i > 0 ? 16 : 0, borderTop: i > 0 ? "1px solid #f3f4f6" : "none" }}>
              <div style={{ width: 34, height: 34, borderRadius: "50%", background: risk.color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14, flexShrink: 0 }}>{step.num}</div>
              <div>
                <h4 style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 700, color: "#111827" }}>{step.icon} {step.title}</h4>
                <p style={{ margin: 0, fontSize: 13, color: "#6b7280", lineHeight: 1.6 }}>{step.sub}</p>
              </div>
            </div>
          ))}
          {/* Buttons */}
          <div style={{ display: "flex", gap: 12, marginTop: 24, flexWrap: "wrap" as const }}>
            <button onClick={() => setNavLocation("/hospitals")} style={btnPrimary(risk.color)}>
              <MapPin style={{ width: 16, height: 16 }} /> {getTranslation(lang, "results.findCenters")}
            </button>
            <button onClick={() => setNavLocation("/")} style={btnOutline}>
              <Home style={{ width: 16, height: 16 }} /> {getTranslation(lang, "results.returnHome")}
            </button>
          </div>
        </div>

        {/* ── Important Info ── */}
        <div style={{ ...fadeIn(350), marginBottom: 24 }}>
          <h3 style={sectionTitle}>{getTranslation(lang, "results.importantInfo")}</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 12 }}>
            {INFO_CARDS.map((c, i) => (
              <div key={i} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: "18px 18px" }}>
                <div style={{ fontSize: 22, marginBottom: 8 }}>{c.icon}</div>
                <h4 style={{ margin: "0 0 6px", fontSize: 13, fontWeight: 700, color: "#111827" }}>{getTranslation(lang, c.titleKey)}</h4>
                <p style={{ margin: 0, fontSize: 12, color: "#6b7280", lineHeight: 1.6 }}>{getTranslation(lang, c.bodyKey)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Privacy ── */}
        <div style={{ ...fadeIn(450), background: "#f0f9ff", border: "1px solid #bae6fd", borderRadius: 14, padding: "16px 20px" }}>
          <p style={{ margin: 0, fontSize: 13, color: "#0369a1" }}>
            <strong>🔒 {getTranslation(lang, "results.privacyNotice")}:</strong> {getTranslation(lang, "results.privacyNoticeDesc")}
          </p>
        </div>

      </main>
    </div>
  );
}

// ── style helpers ─────────────────────────────────────────────────────────────
const centerStyle: React.CSSProperties = { minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, textAlign: "center" };
const headingStyle: React.CSSProperties = { margin: "0 0 8px", fontSize: 22, fontWeight: 700, color: "#111827" };
const subStyle: React.CSSProperties = { margin: "0 0 20px", fontSize: 14, color: "#6b7280" };
const sectionTitle: React.CSSProperties = { fontSize: 17, fontWeight: 700, color: "#111827", margin: "0 0 16px" };
const btnPrimary = (bg: string): React.CSSProperties => ({ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 150, padding: "11px 18px", background: bg, color: "#fff", border: "none", borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: "pointer", justifyContent: "center" });
const btnOutline: React.CSSProperties = { display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 150, padding: "11px 18px", background: "#fff", color: "#374151", border: "1.5px solid #e5e7eb", borderRadius: 10, fontWeight: 600, fontSize: 13, cursor: "pointer", justifyContent: "center" };
