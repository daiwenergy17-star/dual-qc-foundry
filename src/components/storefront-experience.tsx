"use client";

import { useState } from "react";
import { ContactCTA } from "@/components/contact-cta";
import { Hero, ReadingModeProvider } from "@/components/hero";
import { ProofLab } from "@/components/proof-lab";
import { ScopeEstimator } from "@/components/scope-estimator";
import { ServiceCatalog } from "@/components/service-catalog";
import { TrustGuarantees } from "@/components/trust-guarantees";
import { VerifiedCaseHub } from "@/components/verified-case-hub";
import { WorkQueueBoard } from "@/components/work-queue-board";
import { services } from "@/data/services";

type Category = "services" | "estimator" | "queue" | "cases" | "proof" | "all";
const tabs: readonly { id: Category; label: string }[] = [
  { id: "services", label: "บริการ & ราคา" },
  { id: "estimator", label: "ประเมินงบ 30 วิ" },
  { id: "queue", label: "คิวงานสด" },
  { id: "cases", label: "แฟ้มงานจริง" },
  { id: "proof", label: "ทดลองระบบ" },
  { id: "all", label: "ดูทั้งหมด" }
];

export function StorefrontExperience() {
  const [activeCategory, setActiveCategory] = useState<Category>("services");
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const [packageId, setPackageId] = useState(services[0]?.packages[0]?.id ?? "");

  const navigate = (category: Exclude<Category, "all">, targetId: string) => {
    setActiveCategory(category);
    window.requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };
  const estimateService = (nextServiceId: string) => {
    const service = services.find((item) => item.id === nextServiceId);
    setServiceId(nextServiceId);
    setPackageId(service?.packages[0]?.id ?? "");
    navigate("estimator", "scope-estimator");
  };
  const visible = (category: Exclude<Category, "all">) => activeCategory === "all" || activeCategory === category;

  return (
    <ReadingModeProvider>
      <Hero onNavigate={navigate} />
      <nav className="category-tabs shell" aria-label="หมวดหมู่บริการ" role="tablist">
        {tabs.map((tab) => (
          <button
            type="button"
            role="tab"
            key={tab.id}
            id={`category-tab-${tab.id}`}
            aria-controls={`category-panel-${tab.id}`}
            aria-selected={activeCategory === tab.id}
            className="category-tab"
            onClick={() => setActiveCategory(tab.id)}
          >{tab.label}</button>
        ))}
      </nav>
      <div id="category-panel-services" role="tabpanel" aria-labelledby="category-tab-services" hidden={!visible("services")}>
        <ServiceCatalog onEstimate={estimateService} />
        <TrustGuarantees />
      </div>
      <div id="category-panel-estimator" role="tabpanel" aria-labelledby="category-tab-estimator" hidden={!visible("estimator")}>
        <ScopeEstimator serviceId={serviceId} packageId={packageId} onSelectionChange={(nextService, nextPackage) => { setServiceId(nextService); setPackageId(nextPackage); }} />
      </div>
      <div id="category-panel-queue" role="tabpanel" aria-labelledby="category-tab-queue" hidden={!visible("queue")}><WorkQueueBoard /></div>
      <div id="category-panel-cases" role="tabpanel" aria-labelledby="category-tab-cases" hidden={!visible("cases")}><VerifiedCaseHub /></div>
      <div id="category-panel-proof" role="tabpanel" aria-labelledby="category-tab-proof" hidden={!visible("proof")}><ProofLab /></div>
      <ContactCTA onNavigate={navigate} />
      <footer className="site-footer">
        <div className="shell footer-inner">
          <span>© {new Date().getFullYear()} TANAPOL FOUNDRY</span>
          <span>Human-led. Dual-AI checked. Evidence first.</span>
        </div>
      </footer>
    </ReadingModeProvider>
  );
}
