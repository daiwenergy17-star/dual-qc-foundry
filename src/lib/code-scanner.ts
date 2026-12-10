export interface ScanFinding {
  severity: "warning" | "critical";
  code: string;
  message: string;
}

export interface ScanResult {
  findings: ScanFinding[];
  scannedCharacters: number;
  safe: boolean;
}

export const scannerPresets: readonly { id: string; label: string; source: string }[] = [
  {
    id: "python-delay",
    label: "Python: placeholder และ delay",
    source: 'TOKEN = "DEMO_PLACEHOLDER_TOKEN_DO_NOT_USE"\n# Add a configurable delay before retry'
  },
  {
    id: "android-blocking",
    label: "Android: blocking call",
    source: "fun load() { runBlocking { repository.refresh() } }"
  },
  {
    id: "typescript-any",
    label: "TypeScript: loose type",
    source: "function parse(input: any): any { return input; }"
  }
];

export function scanCode(source: string): ScanResult {
  const findings: ScanFinding[] = [];
  if (/DEMO_PLACEHOLDER_TOKEN_DO_NOT_USE/.test(source)) {
    findings.push({ severity: "warning", code: "PLACEHOLDER_CREDENTIAL", message: "พบค่า placeholder สำหรับสาธิต ไม่ใช่ Credential จริง" });
  }
  if (/runBlocking\s*\{/.test(source)) {
    findings.push({ severity: "critical", code: "BLOCKING_COROUTINE", message: "พบ runBlocking ในโค้ดที่อาจทำให้เธรดค้าง" });
  }
  if (/\bany\b/.test(source)) {
    findings.push({ severity: "warning", code: "UNSAFE_TYPE", message: "พบชนิด any ซึ่งลดความเข้มงวดของ TypeScript" });
  }
  if (/time\.sleep|sleep\s*\(/.test(source)) {
    findings.push({ severity: "warning", code: "FIXED_DELAY", message: "ตรวจสอบจุดหน่วงเวลาและการยกเลิกงานให้เหมาะสม" });
  }
  return {
    findings,
    scannedCharacters: source.length,
    safe: findings.every((finding) => finding.severity !== "critical")
  };
}
