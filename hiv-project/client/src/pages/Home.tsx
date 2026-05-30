import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Heart, Shield, AlertCircle, MapPin, ChevronRight } from "lucide-react";
import { useLocation } from "wouter";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Home() {
  const [, setLocation] = useLocation();
  const { t } = useLanguage();
  const [activeSection, setActiveSection] = useState<"home" | "awareness" | "assessment" | "hospitals">("home");

  const handleNavigation = (section: "awareness" | "assessment" | "hospitals") => {
    setActiveSection(section);
    window.scrollTo(0, 0);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent">
                <Heart className="h-6 w-6 text-accent-foreground" />
              </div>
              <h1 className="text-xl font-bold text-foreground">{t("nav.brand")}</h1>
            </div>
            
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
            </div>
            
            <nav className="hidden gap-8 md:flex">
              <button
                onClick={() => handleNavigation("awareness")}
                className={`text-sm font-medium transition-colors ${
                  activeSection === "awareness"
                    ? "text-accent"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t("nav.awareness")}
              </button>
              <button
                onClick={() => handleNavigation("assessment")}
                className={`text-sm font-medium transition-colors ${
                  activeSection === "assessment"
                    ? "text-accent"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t("nav.assessment")}
              </button>
              <button
                onClick={() => handleNavigation("hospitals")}
                className={`text-sm font-medium transition-colors ${
                  activeSection === "hospitals"
                    ? "text-accent"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t("nav.hospitals")}
              </button>
            </nav>

            <div className="md:hidden">
              <Button variant="ghost" size="sm" onClick={() => setActiveSection("home")}>
                {t("nav.menu")}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4">
        {/* Home Section */}
        {activeSection === "home" && (
          <div className="space-y-16 py-16">
            {/* Hero Section */}
            <section className="space-y-8">
              <div className="space-y-4">
                <h2 className="text-5xl font-bold text-foreground md:text-6xl">
                  {t("home.title")}
                </h2>
                <p className="text-xl text-muted-foreground max-w-2xl">
                  {t("home.subtitle")}
                </p>
              </div>

              <div className="flex flex-col gap-4 sm:flex-row">
                <Button
                  size="lg"
                  onClick={() => handleNavigation("assessment")}
                  className="gap-2"
                >
                  {t("home.startAssessment")} <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => handleNavigation("awareness")}
                >
                  {t("home.learnAboutHIV")}
                </Button>
              </div>
            </section>

            {/* Features Grid */}
            <section className="grid gap-8 md:grid-cols-3">
              <div className="space-y-4 rounded-lg border border-border bg-card p-8">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
                  <Shield className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-xl font-semibold text-foreground">{t("home.completelyAnonymous")}</h3>
                <p className="text-muted-foreground">
                  {t("home.anonymousDesc")}
                </p>
              </div>

              <div className="space-y-4 rounded-lg border border-border bg-card p-8">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
                  <AlertCircle className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-xl font-semibold text-foreground">{t("home.personalizedAssessment")}</h3>
                <p className="text-muted-foreground">
                  {t("home.assessmentDesc")}
                </p>
              </div>

              <div className="space-y-4 rounded-lg border border-border bg-card p-8">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
                  <MapPin className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-xl font-semibold text-foreground">{t("home.findTesting")}</h3>
                <p className="text-muted-foreground">
                  {t("home.testingDesc")}
                </p>
              </div>
            </section>

            {/* CTA Section */}
            <section className="rounded-lg bg-accent/5 border border-accent/20 p-12 text-center space-y-4">
              <h3 className="text-2xl font-bold text-foreground">{t("home.ctaTitle")}</h3>
              <p className="text-muted-foreground max-w-xl mx-auto">
                {t("home.ctaDescription")}
              </p>
              <Button
                size="lg"
                onClick={() => handleNavigation("assessment")}
                className="gap-2"
              >
                {t("home.beginAssessment")} <ChevronRight className="h-4 w-4" />
              </Button>
            </section>
          </div>
        )}

        {/* Awareness Section */}
        {activeSection === "awareness" && (
          <div className="space-y-12 py-16">
            <div>
              <h2 className="text-4xl font-bold text-foreground mb-4">{t("awareness.title")}</h2>
              <p className="text-lg text-muted-foreground">
                {t("awareness.subtitle")}
              </p>
            </div>

            {/* Transmission */}
            <section className="space-y-6">
              <h3 className="text-2xl font-semibold text-foreground">{t("awareness.transmission")}</h3>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-3 rounded-lg border border-border bg-card p-6">
                  <h4 className="font-semibold text-foreground">{t("awareness.sexual")}</h4>
                  <p className="text-muted-foreground text-sm">
                    {t("awareness.sexualDesc")}
                  </p>
                </div>
                <div className="space-y-3 rounded-lg border border-border bg-card p-6">
                  <h4 className="font-semibold text-foreground">{t("awareness.needles")}</h4>
                  <p className="text-muted-foreground text-sm">
                    {t("awareness.needlesDesc")}
                  </p>
                </div>
                <div className="space-y-3 rounded-lg border border-border bg-card p-6">
                  <h4 className="font-semibold text-foreground">{t("awareness.motherChild")}</h4>
                  <p className="text-muted-foreground text-sm">
                    {t("awareness.motherChildDesc")}
                  </p>
                </div>
                <div className="space-y-3 rounded-lg border border-border bg-card p-6">
                  <h4 className="font-semibold text-foreground">{t("awareness.bloodTransfusion")}</h4>
                  <p className="text-muted-foreground text-sm">
                    {t("awareness.bloodTransfusionDesc")}
                  </p>
                </div>
              </div>
            </section>

            {/* Prevention */}
            <section className="space-y-6">
              <h3 className="text-2xl font-semibold text-foreground">{t("awareness.prevention")}</h3>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-3 rounded-lg border border-border bg-card p-6">
                  <h4 className="font-semibold text-foreground">{t("awareness.condoms")}</h4>
                  <p className="text-muted-foreground text-sm">
                    {t("awareness.condomsDesc")}
                  </p>
                </div>
                <div className="space-y-3 rounded-lg border border-border bg-card p-6">
                  <h4 className="font-semibold text-foreground">{t("awareness.prep")}</h4>
                  <p className="text-muted-foreground text-sm">
                    {t("awareness.prepDesc")}
                  </p>
                </div>
                <div className="space-y-3 rounded-lg border border-border bg-card p-6">
                  <h4 className="font-semibold text-foreground">{t("awareness.pep")}</h4>
                  <p className="text-muted-foreground text-sm">
                    {t("awareness.pepDesc")}
                  </p>
                </div>
                <div className="space-y-3 rounded-lg border border-border bg-card p-6">
                  <h4 className="font-semibold text-foreground">{t("awareness.testing")}</h4>
                  <p className="text-muted-foreground text-sm">
                    {t("awareness.testingDesc")}
                  </p>
                </div>
              </div>
            </section>

            {/* What Does NOT Transmit HIV */}
            <section className="space-y-6">
              <h3 className="text-2xl font-semibold text-foreground">{t("awareness.notTransmitted")}</h3>
              <div className="rounded-lg border border-border bg-card p-6">
                <p className="text-muted-foreground mb-4">
                  {t("awareness.notTransmittedDesc")}
                </p>
                <ul className="space-y-2 text-muted-foreground text-sm">
                  <li>• {t("awareness.notSaliva")}</li>
                  <li>• {t("awareness.notTouching")}</li>
                  <li>• {t("awareness.notSharing")}</li>
                  <li>• {t("awareness.notMosquito")}</li>
                  <li>• {t("awareness.notAirborne")}</li>
                </ul>
              </div>
            </section>

            <Button
              size="lg"
              onClick={() => handleNavigation("assessment")}
              className="gap-2"
            >
              {t("home.startAssessment")} <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Assessment Section */}
        {activeSection === "assessment" && (
          <div className="py-16">
            <div className="max-w-2xl mx-auto">
              <div className="text-center mb-8">
                <h2 className="text-4xl font-bold text-foreground mb-4">{t("assessment.title")}</h2>
                <p className="text-lg text-muted-foreground">
                  {t("assessment.subtitle")}
                </p>
              </div>
              <Button
                size="lg"
                onClick={() => setLocation("/assessment")}
                className="w-full gap-2"
              >
                {t("home.startAssessment")} <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Hospitals Section */}
        {activeSection === "hospitals" && (
          <div className="py-16">
            <div className="max-w-2xl mx-auto">
              <div className="text-center mb-8">
                <h2 className="text-4xl font-bold text-foreground mb-4">{t("hospitals.title")}</h2>
                <p className="text-lg text-muted-foreground">
                  {t("hospitals.subtitle")}
                </p>
              </div>
              <Button
                size="lg"
                onClick={() => setLocation("/hospitals")}
                className="w-full gap-2"
              >
                {t("hospitals.findNearby")} <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
