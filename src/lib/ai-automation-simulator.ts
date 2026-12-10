export type AutomationScenario = "normal" | "api-down" | "invalid-format" | "rate-limit";

export interface AutomationResult {
  scenario: AutomationScenario;
  status: "completed" | "blocked" | "retry-exhausted";
  attempts: number;
  validation: "passed" | "rejected";
  errorCaptured: boolean;
  output: string;
  credentialExposure: false;
}

export const automationPresets: readonly { id: AutomationScenario; label: string }[] = [
  { id: "normal", label: "ข้อมูลปกติ" },
  { id: "api-down", label: "API ไม่พร้อมใช้งาน" },
  { id: "invalid-format", label: "ข้อมูลผิดรูปแบบ" },
  { id: "rate-limit", label: "Rate limit" }
];

export function simulateAutomation(scenario: AutomationScenario): AutomationResult {
  if (scenario === "invalid-format") {
    return {
      scenario,
      status: "blocked",
      attempts: 0,
      validation: "rejected",
      errorCaptured: true,
      output: "หยุดก่อนส่งข้อมูล: รูปแบบข้อมูลไม่ผ่านการตรวจสอบ",
      credentialExposure: false
    };
  }
  if (scenario === "api-down") {
    return {
      scenario,
      status: "retry-exhausted",
      attempts: 3,
      validation: "passed",
      errorCaptured: true,
      output: "บันทึกข้อผิดพลาดและหยุดอย่างปลอดภัยหลัง Retry/Backoff ครบกำหนด",
      credentialExposure: false
    };
  }
  if (scenario === "rate-limit") {
    return {
      scenario,
      status: "completed",
      attempts: 2,
      validation: "passed",
      errorCaptured: true,
      output: "หน่วงเวลาและลองใหม่ตาม Backoff ก่อนจบงานโดยไม่วนซ้ำ",
      credentialExposure: false
    };
  }
  return {
    scenario,
    status: "completed",
    attempts: 1,
    validation: "passed",
    errorCaptured: false,
    output: "ตรวจข้อมูลผ่านและประมวลผลสำเร็จโดยไม่เปิดเผยข้อมูลรับรอง",
    credentialExposure: false
  };
}
