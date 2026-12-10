export type WorkStatus = "RUSH" | "IN_PROGRESS" | "QUEUED" | "COMPLETED";

export interface WorkQueueItem {
  id: string;
  alias: string;
  status: WorkStatus;
  acceptedAt: string;
  completedAt?: string;
}

export const maxActiveRushJobs = 1;

export const workQueue: readonly WorkQueueItem[] = [
  { id: "Q-104", alias: "คุณ B***", status: "RUSH", acceptedAt: "2026-12-10T20:58:00+07:00" },
  { id: "Q-105", alias: "ลูกค้า C***", status: "IN_PROGRESS", acceptedAt: "2026-12-10T20:59:00+07:00" },
  { id: "Q-106", alias: "ลูกค้า D***", status: "IN_PROGRESS", acceptedAt: "2026-12-10T21:03:00+07:00" },
  { id: "Q-107", alias: "ลูกค้า E***", status: "QUEUED", acceptedAt: "2026-12-10T21:08:00+07:00" },
  { id: "Q-108", alias: "ลูกค้า F***", status: "QUEUED", acceptedAt: "2026-12-10T21:12:00+07:00" },
  { id: "Q-101", alias: "ลูกค้า A***", status: "COMPLETED", acceptedAt: "2026-12-10T18:00:00+07:00", completedAt: "2026-12-10T19:10:00+07:00" },
  { id: "Q-102", alias: "ลูกค้า G***", status: "COMPLETED", acceptedAt: "2026-12-10T19:00:00+07:00", completedAt: "2026-12-10T20:10:00+07:00" }
] as const;

export function validateWorkQueue(queue: readonly WorkQueueItem[]): true {
  const activeRushJobs = queue.filter((item) => item.status === "RUSH").length;
  if (activeRushJobs > maxActiveRushJobs) {
    throw new Error(`Single-Rush Mutex blocked: ${activeRushJobs} active rush jobs.`);
  }
  const ids = queue.map((item) => item.id);
  if (new Set(ids).size !== ids.length) {
    throw new Error("Queue job identifiers must be unique.");
  }
  return true;
}

export function sortWorkQueue(queue: readonly WorkQueueItem[] = workQueue): WorkQueueItem[] {
  validateWorkQueue(queue);
  const rank: Record<WorkStatus, number> = {
    RUSH: 0,
    IN_PROGRESS: 1,
    QUEUED: 2,
    COMPLETED: 3
  };
  return [...queue].sort((left, right) => {
    const statusOrder = rank[left.status] - rank[right.status];
    if (statusOrder !== 0) return statusOrder;
    if (left.status === "COMPLETED" && right.status === "COMPLETED") {
      return Date.parse(right.completedAt ?? right.acceptedAt) - Date.parse(left.completedAt ?? left.acceptedAt);
    }
    return Date.parse(left.acceptedAt) - Date.parse(right.acceptedAt);
  });
}

export function canAcceptRushJob(queue: readonly WorkQueueItem[] = workQueue): boolean {
  validateWorkQueue(queue);
  return queue.filter((item) => item.status === "RUSH").length < maxActiveRushJobs;
}

export const isRushSlotAvailable = canAcceptRushJob(workQueue);

export function getQueueSnapshot(queue: readonly WorkQueueItem[] = workQueue) {
  validateWorkQueue(queue);
  const activeRushJobs = queue.filter((item) => item.status === "RUSH").length;
  return {
    jobs: sortWorkQueue(queue),
    activeRushJobs,
    maxActiveRushJobs,
    isRushSlotAvailable: activeRushJobs < maxActiveRushJobs
  } as const;
}
