"use client";

import { useState } from "react";
import { LoadSpeedBadge } from "@/components/load-speed-badge";
import { ReadingModeToggle } from "@/components/reading-mode-toggle";

export function Hero() {
  const [mode, setMode] = useState<"summary" | "evidence">("summary");

  return (
    <section className="hero">
      <div className="shell hero-grid">
        <div>
          <span className="eyebrow">Independent Engineering Studio · Thailand</span>
          <h1>Build with<br /><span className="gold-text">certainty.</span></h1>
          <p className="hero-copy">
            แก้ระบบอย่างมีหลักฐาน สร้าง Automation ที่ใช้งานจริง และส่งมอบซอฟต์แวร์ด้วยกระบวนการ Human-Led Dual-AI QC พร้อมผลตรวจจาก Automated CI
          </p>
          <ReadingModeToggle value={mode} onChange={setMode} />
          <p className="mode-description" aria-live="polite">
            {mode === "summary"
              ? "สรุปธุรกิจ 10 วินาที: ตรวจปัญหา แก้เฉพาะจุด และส่งมอบงานพร้อมหลักฐานที่ตรวจสอบย้อนกลับได้"
              : "ดูหลักฐานเชิงลึกทางวิศวกรรม: กำหนดขอบเขตไฟล์ ตรวจสัญญา API ทดสอบ Happy Path และ Edge Cases พร้อมรายงาน CI ตามผลจริง"}
          </p>
          <div className="button-row">
            <a className="button-primary" href="#contact">DISCUSS YOUR PROJECT</a>
            <a className="button-secondary" href="#services">EXPLORE SERVICES</a>
          </div>
          <LoadSpeedBadge />
        </div>
        <aside className="hero-panel" aria-label="Engineering process">
          <span className="panel-label">THE DELIVERY STANDARD</span>
          <strong className="panel-value">01 / 02 / 03</strong>
          <p className="panel-note">Human-led engineering. Independent quality review. Automated evidence before handover.</p>
          <span className="panel-label">PROJECT PRINCIPLE</span>
          <strong className="panel-value">Proof first.</strong>
          <p className="panel-note">No invented test results, hidden credentials, or unsupported guarantees.</p>
        </aside>
      </div>
    </section>
  );
}
