// FrontEnd/src/app/page.tsx
import { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { BeforeAfterSection } from "@/components/landing/BeforeAfterSection";
import { FeatureSection } from "@/components/landing/FeatureSection";
import { HeroSection } from "@/components/landing/HeroSection";
import { PricingSection } from "@/components/landing/PricingSection";
import { SegmentsSection } from "@/components/landing/SegmentsSection";
import { LandingPageHeader } from "@/components/LandingPageHeader";

export const metadata: Metadata = {
  title: {
    absolute: "Cazuá - Gestão inteligente de projetos",
  },
  description:
    "Sistema online em nuvem para construtoras, escritórios de projetos e setor público. Protocolo automático, Matriz GUT, parecer técnico em PDF timbrado, almoxarifado central com estorno imutável, custo direto por obra e base SINAPI.",
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-md focus:bg-primary focus:px-4 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
      >
        Pular para o conteúdo
      </a>
      <LandingPageHeader />
      <main id="main-content" className="flex-1">
        <HeroSection />
        <BeforeAfterSection />
        <FeatureSection />
        <SegmentsSection />
        <PricingSection />
      </main>
      <Footer />
    </div>
  );
}
