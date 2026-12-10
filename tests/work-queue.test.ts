import { describe, expect, it } from "vitest";
import {
  canAcceptRushJob,
  getQueueSnapshot,
  isRushSlotAvailable,
  maxActiveRushJobs,
  sortWorkQueue,
  validateWorkQueue,
  type WorkQueueItem
} from "../src/data/work-queue";

const sample = (id: string, status: WorkQueueItem["status"], acceptedAt: string, completedAt?: string): WorkQueueItem => ({
  id,
  alias: "ลูกค้าทดสอบ ***",
  status,
  acceptedAt,
  ...(completedAt === undefined ? {} : { completedAt })
});

describe("single-rush work queue", () => {
  it("sorts active rush, in-progress FIFO, queued FIFO, then newest completed", () => {
    const jobs: WorkQueueItem[] = [
      sample("done-old", "COMPLETED", "2026-12-01T10:00:00Z", "2026-12-01T11:00:00Z"),
      sample("queued-new", "QUEUED", "2026-12-01T10:04:00Z"),
      sample("rush", "RUSH", "2026-12-01T10:05:00Z"),
      sample("progress-new", "IN_PROGRESS", "2026-12-01T10:03:00Z"),
      sample("done-new", "COMPLETED", "2026-12-01T10:01:00Z", "2026-12-01T12:00:00Z"),
      sample("queued-old", "QUEUED", "2026-12-01T10:02:00Z"),
      sample("progress-old", "IN_PROGRESS", "2026-12-01T10:01:00Z")
    ];
    expect(sortWorkQueue(jobs).map((job) => job.id)).toEqual([
      "rush", "progress-old", "progress-new", "queued-old", "queued-new", "done-new", "done-old"
    ]);
  });

  it("opens the rush slot when no active rush job exists", () => {
    const jobs = [sample("normal", "QUEUED", "2026-12-01T10:00:00Z")];
    expect(maxActiveRushJobs).toBe(1);
    expect(canAcceptRushJob(jobs)).toBe(true);
    expect(getQueueSnapshot(jobs).isRushSlotAvailable).toBe(true);
  });

  it("locks the rush slot when exactly one active rush job exists", () => {
    const jobs = [sample("rush", "RUSH", "2026-12-01T10:00:00Z")];
    expect(canAcceptRushJob(jobs)).toBe(false);
    expect(getQueueSnapshot(jobs).isRushSlotAvailable).toBe(false);
    expect(isRushSlotAvailable).toBe(false);
  });

  it("rejects two active rush jobs immediately", () => {
    const jobs = [
      sample("rush-a", "RUSH", "2026-12-01T10:00:00Z"),
      sample("rush-b", "RUSH", "2026-12-01T10:01:00Z")
    ];
    expect(() => validateWorkQueue(jobs)).toThrow(/Single-Rush Mutex blocked/);
    expect(() => canAcceptRushJob(jobs)).toThrow(/Single-Rush Mutex blocked/);
  });
});
