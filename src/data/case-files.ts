export interface VerifiedCase {
  id: string;
  title: string;
  duration: string;
  category: "automation" | "rescue" | "stabilization" | "quality";
  summary: string;
  evidence: readonly string[];
  metrics: readonly string[];
  tags: readonly string[];
}

export const caseFiles: readonly VerifiedCase[] = [
  {
    id: "case-01",
    title: "23-Minute Rapid Python Automation Fix",
    duration: "23 นาที",
    category: "automation",
    summary: "คุณ B***: ปรับสคริปต์ Python Auto-Reply และ Media Workflow โดยเริ่มงาน 20:58 น. และส่งมอบพร้อมคู่มือ 21:21 น.",
    evidence: [
      "Zero-Credential Handover: ไม่ขอถือครองข้อมูลยืนยันตัวตนของลูกค้า",
      "แยกจุดปรับ Rate-Limit Delay ด้วย time.sleep เพื่อให้เจ้าของระบบแก้ค่าได้เอง",
      "ติดตามการทดสอบต่อเนื่องจนผ่านในช่วงกลางคืน",
      "ไม่มีการเผยแพร่ลิงก์ไฟล์จริงของลูกค้า"
    ],
    metrics: ["20:58–21:21 น.", "23 นาที", "Zero-Credential"],
    tags: ["Python", "Auto-Reply", "Media Workflow"]
  },
  {
    id: "case-02",
    title: "Abandoned Repo Surgical Rescue",
    duration: "4 ชั่วโมง 23 นาที",
    category: "rescue",
    summary: "กู้รีโปแอป Android ที่ถูกทิ้ง เริ่มจาก Read-Only Audit และหยุดการแก้ฐานข้อมูลที่เสี่ยงต่อความเสียหายของข้อมูล",
    evidence: [
      "ซ่อมจุดตาย 4 รายการด้วย Surgical Diff",
      "ถอดจุดเสี่ยงหน้าจอค้างจาก runBlocking",
      "Diff ที่ระบุ: +2 / -5 บรรทัด",
      "ผ่าน 133 Unit Tests (0 Failures)",
      "ยืนยัน APK Signature 100%"
    ],
    metrics: ["4 ชั่วโมง 23 นาที", "+2 / -5 บรรทัด", "133 Unit Tests", "0 Failures", "APK Signature 100%"],
    tags: ["Android", "Read-Only Audit", "Surgical Diff"]
  },
  {
    id: "case-03",
    title: "Full-Scale AI App Stabilization",
    duration: "7.5 ชั่วโมง",
    category: "stabilization",
    summary: "ดูแล Mobile Autonomous AI App ขนาด 102 ไฟล์ ครอบคลุมสถาปัตยกรรม 5 ชั้น และแก้จุดวิกฤต P0/P1",
    evidence: [
      "ปิดบั๊กวิกฤต 19 จุด ผ่าน 7 PR",
      "ชุดทดสอบเพิ่มจาก 148 เป็น 184 Tests (0 Failures)",
      "ลดเวลา CI จาก 15m 37s เหลือ 2m 23s",
      "ทดสอบบนเครื่องจริงผ่านในบิลด์เดียว"
    ],
    metrics: ["7.5 ชั่วโมง", "102 ไฟล์", "5 ชั้น", "19 จุด P0/P1", "7 PR", "148 → 184 Tests", "0 Failures", "15m 37s → 2m 23s"],
    tags: ["Mobile AI", "P0/P1", "CI Stabilization"]
  },
  {
    id: "case-04",
    title: "Pure-AI Failure vs. Human-Led Dual QC",
    duration: "47 วินาที",
    category: "quality",
    summary: "เปรียบเทียบการปล่อยบอต AI แก้กันเองจน CI ล้มเหลวต่อเนื่อง กับการมีวิศวกรคุมกลางสั่งหยุดและกู้ Golden Baseline",
    evidence: [
      "กรณีบอตแก้กันเอง: CI แดง 4 รอบติด",
      "วิศวกรคุมกลางสั่งตัดวงจรการแก้ไข",
      "กู้คืน Golden Baseline ที่สะอาด",
      "ตรวจยืนยัน 0 changed files ใน 47 วินาที"
    ],
    metrics: ["CI แดง 4 รอบติด", "0 changed files", "47 วินาที"],
    tags: ["Human-led QC", "Golden Baseline", "Change Control"]
  }
] as const;
