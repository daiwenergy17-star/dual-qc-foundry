import { describe, expect, it } from "vitest";
import { scopePolicy, services } from "../src/data/services";
import { calculateScopeEstimate, getEligibleAuditCredit } from "../src/lib/scope-estimator";

const allPackages = services.flatMap((service) => service.packages);

describe("scope estimator contract", () => {
  it("covers all eight package prices from the source catalog", () => {
    expect(allPackages).toHaveLength(8);
    for (const service of services) {
      for (const item of service.packages) {
        const estimate = calculateScopeEstimate({
          serviceId: service.id,
          packageId: item.id,
          priorAudit: false,
          extraHours: 0,
          rush: false,
          rushSlotAvailable: false
        });
        expect(estimate?.packagePrice).toBe(item.priceFrom);
        expect(estimate?.total).toBe(item.priceFrom);
        expect(estimate?.sla).toBe(item.sla);
      }
    }
  });

  it("derives the full audit credit from the catalog and applies it only to eligible main packages", () => {
    const auditCredit = getEligibleAuditCredit();
    expect(auditCredit).toBe(allPackages.find((item) => item.auditCreditPercent === 100)?.priceFrom);
    const eligibleService = services.find((service) => service.packages.some((item) => item.id === "repo-rescue"));
    const eligiblePackage = eligibleService?.packages.find((item) => item.id === "repo-rescue");
    expect(eligibleService && eligiblePackage ? calculateScopeEstimate({
      serviceId: eligibleService.id,
      packageId: eligiblePackage.id,
      priorAudit: true,
      extraHours: 0,
      rush: false,
      rushSlotAvailable: false
    })?.auditCredit : 0).toBe(auditCredit);
    const auditService = services.find((service) => service.packages.some((item) => item.id === "diagnostic-audit"));
    const auditPackage = auditService?.packages.find((item) => item.id === "diagnostic-audit");
    expect(auditService && auditPackage ? calculateScopeEstimate({
      serviceId: auditService.id,
      packageId: auditPackage.id,
      priorAudit: true,
      extraHours: 0,
      rush: false,
      rushSlotAvailable: true
    })?.auditCredit : 0).toBe(0);
  });

  it("adds out-of-scope hours at the source policy rate", () => {
    const service = services.find((item) => item.id === "bug-rescue");
    const item = service?.packages.find((pkg) => pkg.id === "repo-rescue");
    const estimate = service && item ? calculateScopeEstimate({
      serviceId: service.id,
      packageId: item.id,
      priorAudit: false,
      extraHours: 2,
      rush: false,
      rushSlotAvailable: false
    }) : null;
    expect(estimate?.extraCost).toBe(2 * scopePolicy.outOfScopeHourlyRate);
    expect(estimate?.total).toBe(item ? item.priceFrom + 2 * scopePolicy.outOfScopeHourlyRate : 0);
  });

  it("applies rush uplift only when a slot is available and rounds the final THB amount", () => {
    const service = services.find((item) => item.id === "bug-rescue");
    const item = service?.packages.find((pkg) => pkg.id === "repo-rescue");
    const full = service && item ? calculateScopeEstimate({
      serviceId: service.id, packageId: item.id, priorAudit: false, extraHours: 0, rush: true, rushSlotAvailable: false
    }) : null;
    const open = service && item ? calculateScopeEstimate({
      serviceId: service.id, packageId: item.id, priorAudit: false, extraHours: 0, rush: true, rushSlotAvailable: true
    }) : null;
    expect(full?.rushApplied).toBe(false);
    expect(full?.total).toBe(item?.priceFrom);
    expect(open?.rushPercent).toBe(scopePolicy.emergencyRushPercent);
    expect(open?.total).toBe(Math.round((item?.priceFrom ?? 0) * (1 + scopePolicy.emergencyRushPercent / 100)));
  });

  it("produces a scope brief with SLA, revisions, credit and calculated total", () => {
    const service = services.find((item) => item.id === "ai-automation");
    const item = service?.packages.find((pkg) => pkg.id === "single-workflow");
    const estimate = service && item ? calculateScopeEstimate({
      serviceId: service.id, packageId: item.id, priorAudit: true, extraHours: 1, rush: false, rushSlotAvailable: false
    }) : null;
    expect(estimate?.scopeBrief).toContain(item?.name ?? "");
    expect(estimate?.scopeBrief).toContain(item?.sla ?? "");
    expect(estimate?.scopeBrief).toContain(String(scopePolicy.includedRevisionRounds));
    expect(estimate?.scopeBrief).toContain(String(estimate?.total ?? 0));
  });

  it("returns null for an unknown service or package", () => {
    expect(calculateScopeEstimate({
      serviceId: "missing", packageId: "missing", priorAudit: false, extraHours: 0, rush: false, rushSlotAvailable: false
    })).toBeNull();
  });
});
