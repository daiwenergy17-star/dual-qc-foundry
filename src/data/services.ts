export interface ServicePackage {
  id: string;
  name: string;
  priceFrom: number;
  pricePlus?: boolean;
  sla: string;
  note?: string;
  auditCreditPercent?: number;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  packages: readonly ServicePackage[];
}

export const services: readonly Service[] = [
  {
    id: "bug-rescue",
    title: "Bug Rescue & Surgical Audit",
    description: "Read-only diagnosis and tightly scoped fixes for existing software repositories.",
    packages: [
      { id: "diagnostic-audit", name: "Quick Fix / Read-Only Diagnostic Audit", priceFrom: 5900, sla: "24–48 hours", note: "Diagnostic report with prioritized findings.", auditCreditPercent: 100 },
      { id: "repo-rescue", name: "Full Repo Rescue Sprint", priceFrom: 22900, sla: "2–4 business days", note: "Surgical remediation within the approved scope." }
    ]
  },
  {
    id: "ai-automation",
    title: "Production AI Automation",
    description: "Operational workflows using n8n, Make, LINE OA, Python, and API integrations.",
    packages: [
      { id: "single-workflow", name: "1 Production Workflow", priceFrom: 24900, sla: "3–5 business days", note: "One defined workflow with handover documentation." },
      { id: "multi-system", name: "Multi-System / Cross-Department Automation", priceFrom: 49000, sla: "7–10 business days", note: "Integration scope and access boundaries agreed before build." }
    ]
  },
  {
    id: "web-seo",
    title: "High-Speed Web & Technical SEO",
    description: "Conversion-focused web delivery with performance and technical search foundations.",
    packages: [
      { id: "conversion-web", name: "Flagship Custom Conversion Web", priceFrom: 39000, sla: "5–7 business days", note: "Load target under 1.5s, Core Web Vitals target 95+, technical SEO and Schema." },
      { id: "corporate-cms", name: "Full Corporate Web + CMS & Admin Dashboard", priceFrom: 75000, sla: "10–14 business days", note: "CMS and administration scope confirmed during discovery." }
    ]
  },
  {
    id: "mobile-ai",
    title: "Custom Mobile App & AI System",
    description: "Purpose-built applications and AI platforms with phase-based engineering evidence.",
    packages: [
      { id: "core-mvp", name: "Core MVP Phase 1", priceFrom: 119000, sla: "14–21 business days", note: "Automated CI evidence supplied at each agreed phase." },
      { id: "production-platform", name: "Full-Scale Production Platform / AI OS", priceFrom: 195000, pricePlus: true, sla: "Defined by approved scope", note: "Architecture, security, and rollout plan agreed before execution." }
    ]
  }
] as const;

export const scopePolicy = {
  includedRevisionRounds: 2,
  outOfScopeHourlyRate: 2500,
  emergencyRushPercent: 40,
  rushEnabledByDefault: false
} as const;
