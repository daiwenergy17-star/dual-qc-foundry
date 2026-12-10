"use client";

import { useMemo, useState } from "react";
import { caseFiles } from "@/data/case-files";
import { useReadingMode } from "@/components/hero";

type CaseFilter = "all" | "automation" | "rescue" | "stabilization" | "quality";

const filters: readonly { id: CaseFilter; label: string }[] = [
  { id: "all", label: "ทั้งหมด" },
  { id: "automation", label: "Automation" },
  { id: "rescue", label: "Repo Rescue" },
  { id: "stabilization", label: "AI App" },
  { id: "quality", label: "Dual QC" }
];

export function VerifiedCaseHub() {
  const { mode } = useReadingMode();
  const [filter, setFilter] = useState<CaseFilter>("all");
  const [selectedId, setSelectedId] = useState(caseFiles[0]?.id ?? "case-01");
  const visibleCases = useMemo(
    () => caseFiles.filter((item) => filter === "all" || item.category === filter),
    [filter]
  );
  const selectedCase =
    visibleCases.find((item) => item.id === selectedId) ?? visibleCases[0] ?? caseFiles[0];

  if (!selectedCase) {
    return null;
  }

  return (
    <section className="section" id="verified-cases">
      <div className="shell">
        <div className="section-heading">
          <div><span className="eyebrow">Verified case hub</span><h2>หลักฐานจากงาน 4 รูปแบบ</h2></div>
          <p>เลือกแฟ้มคดีเพื่อดูตัวเลขและหลักฐาน โดยแยกเนื้อหาสรุปกับรายละเอียดทางวิศวกรรม</p>
        </div>
        <div className="case-filters" aria-label="กรองประเภทแฟ้มคดี">
          {filters.map((item) => (
            <button className="filter-button" type="button" key={item.id} aria-pressed={filter === item.id} onClick={() => { setFilter(item.id); const next = caseFiles.find((entry) => item.id === "all" || entry.category === item.id); if (next) setSelectedId(next.id); }}>
              {item.label}
            </button>
          ))}
        </div>
        <div className="case-layout">
          <div className="case-selector" aria-label="เลือกแฟ้มคดี">
            {visibleCases.map((item) => (
              <button className="case-choice" type="button" key={item.id} aria-pressed={selectedCase.id === item.id} onClick={() => setSelectedId(item.id)}>
                <span>{item.id.toUpperCase()}</span><strong>{item.title}</strong><small>{item.duration}</small>
              </button>
            ))}
          </div>
          <article className="case-detail">
            <span className="eyebrow">{selectedCase.id.toUpperCase()} · {selectedCase.duration}</span>
            <h3>{selectedCase.title}</h3>
            <p>{selectedCase.summary}</p>
            <div className="case-metrics">{selectedCase.metrics.map((metric) => <span key={metric}>{metric}</span>)}</div>
            <h4>{mode === "summary" ? "สรุปผลงาน" : "Engineering Evidence"}</h4>
            <ul>{(mode === "summary" ? selectedCase.evidence.slice(0, 2) : selectedCase.evidence).map((item) => <li key={item}>{item}</li>)}</ul>
            <div className="case-tags">{selectedCase.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
          </article>
        </div>
      </div>
    </section>
  );
}
