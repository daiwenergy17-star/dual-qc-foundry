"use client";

import { useMemo } from "react";
import { getQueueSnapshot, isRushSlotAvailable, workQueue } from "@/data/work-queue";

export function WorkQueueBoard() {
  const snapshot = useMemo(() => getQueueSnapshot(workQueue), []);
  const rushAvailable = snapshot.isRushSlotAvailable && isRushSlotAvailable;

  return (
    <section className="section" id="live-queue">
      <div className="shell">
        <div className="section-heading">
          <div><span className="eyebrow">Live work queue</span><h2>คิวงานที่ตรวจสอบสถานะได้</h2></div>
          <p>แสดงเฉพาะรหัสงานและนามแฝง จัดลำดับตามกฎ Mutex และเวลารับงาน</p>
        </div>
        <div className={`rush-notice ${rushAvailable ? "rush-open" : "rush-full"}`} role="status" aria-live="polite">
          <strong>{rushAvailable ? "โควตางานด่วนว่าง 1 สล็อต" : "โควตาด่วนเต็มชั่วคราว"}</strong>
          <span>{rushAvailable ? "สามารถตรวจสอบการรับงานด่วนตามกำลังจริงได้" : "เปิดรับเฉพาะคิวปกติถัดไป เพื่อไม่ให้กระทบคุณภาพงาน"}</span>
        </div>
        <div className="queue-list">
          {snapshot.jobs.map((job) => (
            <article className="queue-row" key={job.id}>
              <div><strong>[{job.id}]</strong><span>{job.alias}</span></div>
              <span className={`queue-status status-${job.status.toLowerCase()}`}>{job.status.replace("_", " ")}</span>
            </article>
          ))}
        </div>
        <p className="queue-footnote">Active rush: {snapshot.activeRushJobs} / {snapshot.maxActiveRushJobs} · FIFO สำหรับคิวที่ยังดำเนินการ</p>
      </div>
    </section>
  );
}
