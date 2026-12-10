"use client";

type ReadingMode = "summary" | "evidence";

interface ReadingModeToggleProps {
  value: ReadingMode;
  onChange: (value: ReadingMode) => void;
}

export function ReadingModeToggle({ value, onChange }: ReadingModeToggleProps) {
  return (
    <div className="mode-toggle" role="group" aria-label="Reading mode">
      <button className="mode-button" type="button" aria-pressed={value === "summary"} onClick={() => onChange("summary")}>
        สรุปธุรกิจ 10 วินาที
      </button>
      <button className="mode-button" type="button" aria-pressed={value === "evidence"} onClick={() => onChange("evidence")}>
        ดูหลักฐานเชิงลึกทางวิศวกรรม
      </button>
    </div>
  );
}
