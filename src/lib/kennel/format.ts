import type { BehaviorTier, CareTask, TaskStatus, TaskType } from "./types";

export const TIER_LABEL: Record<BehaviorTier, string> = {
  GREEN: "Sociável",
  YELLOW: "Atenção",
  RED: "Reativo",
};

export const TIER_BADGE_CLASS: Record<BehaviorTier, string> = {
  GREEN: "bg-success text-success-foreground",
  YELLOW: "bg-warning text-warning-foreground",
  RED: "bg-destructive text-destructive-foreground",
};

export const TASK_TYPE_LABEL: Record<TaskType, string> = {
  MEDICATION: "Medicação",
  DIET: "Dieta",
  HANDLING: "Manejo",
};

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  PENDING: "Pendente",
  DONE: "Concluído",
  OVERDUE: "Atrasado",
  SKIPPED: "Pulado",
};

// Derives the display status: PENDING becomes OVERDUE once now passes
// scheduled_time + tolerance_minutes on the stay's date. DONE/SKIPPED are
// terminal and always shown as stored.
export function displayStatus(task: CareTask, stayDate: string, now = new Date()): TaskStatus {
  if (task.status !== "PENDING") return task.status;

  const deadline = scheduledDeadline(task, stayDate);
  return now.getTime() > deadline.getTime() ? "OVERDUE" : "PENDING";
}

export function scheduledDeadline(task: CareTask, stayDate: string): Date {
  const [h, m, s] = task.scheduled_time.split(":").map(Number);
  const deadline = new Date(`${stayDate}T00:00:00`);
  deadline.setHours(h, m, s || 0, 0);
  deadline.setMinutes(deadline.getMinutes() + task.tolerance_minutes);
  return deadline;
}

export function formatTime(time: string) {
  return time.slice(0, 5);
}
