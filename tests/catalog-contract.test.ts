import { describe, expect, it } from "vitest";
import { guarantees } from "../src/data/guarantees";
import { scopePolicy, services } from "../src/data/services";

describe("service catalog contract", () => {
  it("exposes four services and eight priced packages", () => {
    expect(services).toHaveLength(4);
    expect(services.reduce((total, service) => total + service.packages.length, 0)).toBe(8);
    expect(services.flatMap((service) => service.packages).map((item) => item.priceFrom)).toEqual([
      5900, 22900, 24900, 49000, 39000, 75000, 119000, 195000
    ]);
  });

  it("grants the full diagnostic audit credit structurally", () => {
    const audit = services.flatMap((service) => service.packages).find((item) => item.id === "diagnostic-audit");
    expect(audit?.auditCreditPercent).toBe(100);
  });

  it("keeps the scope and rush policy explicit and safe by default", () => {
    expect(scopePolicy.includedRevisionRounds).toBe(2);
    expect(scopePolicy.outOfScopeHourlyRate).toBe(2500);
    expect(scopePolicy.emergencyRushPercent).toBe(40);
    expect(scopePolicy.rushEnabledByDefault).toBe(false);
  });

  it("contains the three approved handover guarantees", () => {
    expect(guarantees).toHaveLength(3);
    expect(guarantees.map((item) => item.id)).toEqual(["ownership", "handover", "audit-credit"]);
  });
});
