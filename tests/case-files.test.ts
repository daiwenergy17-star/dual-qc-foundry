import { describe, expect, it } from "vitest";
import { caseFiles } from "../src/data/case-files";

describe("verified case file contract", () => {
  it("contains all four cases and the approved evidence metrics", () => {
    expect(caseFiles).toHaveLength(4);
    const allText = caseFiles.map((item) => [item.title, item.duration, item.summary, ...item.evidence, ...item.metrics].join(" ")).join("\n");
    for (const required of [
      "คุณ B***", "20:58–21:21", "23 นาที", "time.sleep", "Zero-Credential",
      "4 ชั่วโมง 23 นาที", "+2 / -5", "133 Unit Tests", "0 Failures", "APK Signature",
      "7.5 ชั่วโมง", "102 ไฟล์", "5 ชั้น", "19 จุด P0/P1", "7 PR",
      "148 → 184 Tests", "15m 37s → 2m 23s", "CI แดง 4 รอบติด",
      "0 changed files", "47 วินาที"
    ]) {
      expect(allText).toContain(required);
    }
  });

  it("does not publish customer file links or direct contact details", () => {
    const allText = JSON.stringify(caseFiles);
    expect(allText).not.toMatch(/https?:\/\//i);
    expect(allText).not.toMatch(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    expect(allText).not.toMatch(/(?:\+?\d[\d\s()-]{7,}\d)/);
    expect(allText).not.toContain("auth_token");
  });
});
