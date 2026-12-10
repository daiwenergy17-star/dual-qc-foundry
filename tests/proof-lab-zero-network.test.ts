import { afterEach, describe, expect, it, vi } from "vitest";
import { automationPresets, simulateAutomation } from "../src/lib/ai-automation-simulator";
import { scanCode, scannerPresets } from "../src/lib/code-scanner";

describe("local proof lab engines", () => {
  afterEach(() => vi.restoreAllMocks());

  it("runs every automation preset without network access", () => {
    const network = vi.spyOn(globalThis, "fetch");
    for (const preset of automationPresets) {
      const result = simulateAutomation(preset.id);
      expect(result.scenario).toBe(preset.id);
      expect(result.credentialExposure).toBe(false);
      expect(result.validation).toMatch(/passed|rejected/);
    }
    expect(network).not.toHaveBeenCalled();
  });

  it("scans every code preset without network access", () => {
    const network = vi.spyOn(globalThis, "fetch");
    for (const preset of scannerPresets) {
      const result = scanCode(preset.source);
      expect(result.scannedCharacters).toBe(preset.source.length);
      expect(result.findings.length).toBeGreaterThan(0);
    }
    expect(network).not.toHaveBeenCalled();
  });
});
