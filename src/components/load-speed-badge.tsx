"use client";

import { useEffect, useState } from "react";

export function LoadSpeedBadge() {
  const [measurement, setMeasurement] = useState<string>("Measuring on this device");

  useEffect(() => {
    let firstFrame = 0;
    let secondFrame = 0;
    firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
        const measured = navigation?.loadEventEnd ?? 0;
        const elapsed = measured > 0 ? measured : performance.now();
        setMeasurement(`Local page timing: ${Math.max(1, Math.round(elapsed))} ms`);
      });
    });
    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, []);

  return (
    <div className="load-badge" aria-live="polite">
      <span className="load-dot" aria-hidden="true" />
      <span>{measurement}</span>
    </div>
  );
}
