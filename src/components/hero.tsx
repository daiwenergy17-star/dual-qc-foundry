"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import Image from "next/image";
import { LoadSpeedBadge } from "@/components/load-speed-badge";
import { ReadingModeToggle } from "@/components/reading-mode-toggle";

type ReadingMode = "summary" | "evidence";

interface ReadingModeContextValue {
  mode: ReadingMode;
  setMode: (mode: ReadingMode) => void;
}

const ReadingModeContext = createContext<ReadingModeContextValue | null>(null);

export function ReadingModeProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [mode, setMode] = useState<ReadingMode>("summary");

  return (
    <ReadingModeContext.Provider value={{ mode, setMode }}>
      {children}
    </ReadingModeContext.Provider>
  );
}

export function useReadingMode(): ReadingModeContextValue {
  const context = useContext(ReadingModeContext);
  if (context === null) {
    throw new Error("useReadingMode must be used within ReadingModeProvider.");
  }
  return context;
}

export function Hero({ onNavigate }: Readonly<{ onNavigate?: (category: "services" | "estimator", targetId: string) => void }>) {
  const { mode, setMode } = useReadingMode();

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
            <a className="button-secondary" href="#services" onClick={(event) => { if (onNavigate) { event.preventDefault(); onNavigate("services", "services"); } }}>EXPLORE SERVICES</a>
            <a className="button-secondary" href="#scope-estimator" onClick={(event) => { if (onNavigate) { event.preventDefault(); onNavigate("estimator", "scope-estimator"); } }}>BUILD MY SCOPE</a>
          </div>
          <LoadSpeedBadge />
        </div>
        <div className="hero-visual" aria-label="Foundry AI Butler mascot"><span className="mascot-orb-glow" aria-hidden="true" /><Image className="butler-mascot" src="/foundry-butler-mascot.png" width={380} height={559} alt="Foundry AI Butler ถือ AI orb สีทอง" priority /></div>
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
