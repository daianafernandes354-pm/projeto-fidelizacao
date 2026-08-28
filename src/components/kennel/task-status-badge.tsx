import { AlertTriangle, CheckCircle2, Circle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { TASK_STATUS_LABEL } from "@/lib/kennel/format";
import type { TaskStatus } from "@/lib/kennel/types";

const STATUS_CLASS: Record<TaskStatus, string> = {
  PENDING: "bg-muted text-muted-foreground",
  OVERDUE: "bg-destructive/15 text-destructive",
  DONE: "bg-success/15 text-success",
  SKIPPED: "bg-muted text-muted-foreground line-through",
};

const STATUS_ICON = {
  PENDING: Circle,
  OVERDUE: AlertTriangle,
  DONE: CheckCircle2,
  SKIPPED: XCircle,
} as const;

export function TaskStatusBadge({ status, className }: { status: TaskStatus; className?: string }) {
  const Icon = STATUS_ICON[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
        STATUS_CLASS[status],
        className
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {TASK_STATUS_LABEL[status]}
    </span>
  );
}
