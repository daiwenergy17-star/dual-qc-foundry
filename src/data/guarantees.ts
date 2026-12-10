export interface Guarantee {
  id: string;
  title: string;
  description: string;
}

export const guarantees: readonly Guarantee[] = [
  {
    id: "ownership",
    title: "Zero-Credential Handover & 100% Code Ownership",
    description: "ส่งมอบซอร์สโค้ดและสิทธิ์ความเป็นเจ้าของตามข้อตกลง โดยไม่ฝัง Credential หรือผูกมัดการใช้งานรายเดือนโดยไม่จำเป็น"
  },
  {
    id: "handover",
    title: "Step-by-Step Handover Guide",
    description: "มีคู่มือส่งมอบที่อธิบายการสำรองไฟล์เดิม การตั้งค่าที่จำเป็น และขั้นตอนดูแลระบบต่อได้"
  },
  {
    id: "audit-credit",
    title: "100% Audit Fee Credit & Direct Principal Support",
    description: "ค่าตรวจวิเคราะห์ 5,900 THB นำไปหักเครดิต 100% ในเฟสหลักตามเงื่อนไขแพ็กเกจ พร้อมติดต่อผู้ลงมือทำงานโดยตรง"
  }
] as const;
