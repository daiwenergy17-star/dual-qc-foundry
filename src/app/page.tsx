import { ContactCTA } from "@/components/contact-cta";
import { Hero, ReadingModeProvider } from "@/components/hero";
import { ProofLab } from "@/components/proof-lab";
import { ScopeEstimator } from "@/components/scope-estimator";
import { ServiceCatalog } from "@/components/service-catalog";
import { TrustGuarantees } from "@/components/trust-guarantees";
import { VerifiedCaseHub } from "@/components/verified-case-hub";
import { WorkQueueBoard } from "@/components/work-queue-board";

export default function HomePage() {
  return (
    <main id="main-content">
      <ReadingModeProvider>
        <Hero />
        <ServiceCatalog />
        <ScopeEstimator />
        <WorkQueueBoard />
        <VerifiedCaseHub />
        <ProofLab />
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
