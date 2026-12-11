import { scopePolicy, services, type Service, type ServicePackage } from "../data/services";

export interface EstimateInput {
  serviceId: string;
  packageId: string;
  priorAudit: boolean;
  extraHours: number;
  rush: boolean;
  rushSlotAvailable: boolean;
}

export interface ScopeEstimate {
  service: Service;
  selectedPackage: ServicePackage;
  packagePrice: number;
  auditCredit: number;
  extraHours: number;
  extraCost: number;
  rushPercent: number;
  rushApplied: boolean;
  total: number;
  sla: string;
  includedRevisions: number;
  scopeBrief: string;
}

export function getEligibleAuditCredit(): number {
  return services.reduce((highest, service) => {
    const auditPackage = service.packages.find((item) => item.auditCreditPercent === 100);
    return Math.max(highest, auditPackage?.priceFrom ?? 0);
  }, 0);
}

export function calculateScopeEstimate(input: EstimateInput): ScopeEstimate | null {
  const service = services.find((item) => item.id === input.serviceId);
  const selectedPackage = service?.packages.find((item) => item.id === input.packageId);
  if (!service || !selectedPackage) return null;

  const safeHours = Number.isFinite(input.extraHours) ? Math.min(1000, Math.max(0, Math.floor(input.extraHours))) : 0;
  const auditCreditValue = getEligibleAuditCredit();
  const eligibleForCredit =
    input.priorAudit &&
    selectedPackage.auditCreditPercent !== 100 &&
    selectedPackage.priceFrom > auditCreditValue;
  const auditCredit = eligibleForCredit ? auditCreditValue : 0;
  const extraCost = safeHours * scopePolicy.outOfScopeHourlyRate;
  const rushApplied = input.rush && input.rushSlotAvailable;
  const rushPercent = rushApplied ? scopePolicy.emergencyRushPercent : 0;
  const subtotal = Math.max(0, selectedPackage.priceFrom - auditCredit) + extraCost;
  const total = Math.round(subtotal * (1 + rushPercent / 100));
  const scopeBrief = [
    `Service: ${service.title}`,
    `Package: ${selectedPackage.name}`,
    `Package price: ${selectedPackage.priceFrom} THB`,
    `Prior audit credit: ${auditCredit} THB`,
    `Out-of-scope hours: ${safeHours} (${extraCost} THB)`,
    `Rush: ${rushApplied ? `+ ${rushPercent}%` : "Not applied"}`,
    `Estimated total: ${total} THB`,
    `SLA: ${selectedPackage.sla}`,
    `Included revisions: ${scopePolicy.includedRevisionRounds}`
  ].join("\n");

  return {
    service,
    selectedPackage,
    packagePrice: selectedPackage.priceFrom,
    auditCredit,
    extraHours: safeHours,
    extraCost,
    rushPercent,
    rushApplied,
    total,
    sla: selectedPackage.sla,
    includedRevisions: scopePolicy.includedRevisionRounds,
    scopeBrief
  };
}
