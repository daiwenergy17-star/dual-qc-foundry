import { ContactCTA } from "@/components/contact-cta";
import { Hero, ReadingModeProvider } from "@/components/hero";
import { ServiceCatalog } from "@/components/service-catalog";
import { TrustGuarantees } from "@/components/trust-guarantees";

export default function HomePage() {
  return (
    <main>
      <ReadingModeProvider>
        <Hero />
        <ServiceCatalog />
      </ReadingModeProvider>
      <TrustGuarantees />
      <ContactCTA />
      <footer className="site-footer">
        <div className="shell footer-inner">
          <span>© {new Date().getFullYear()} TANAPOL FOUNDRY</span>
          <span>Human-led. Dual-AI checked. Evidence first.</span>
        </div>
      </footer>
    </main>
  );
}
