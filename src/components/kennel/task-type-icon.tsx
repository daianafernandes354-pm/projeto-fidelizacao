import { Hand, Pill, Utensils } from "lucide-react";
import type { TaskType } from "@/lib/kennel/types";

const TASK_TYPE_ICON = {
  MEDICATION: Pill,
  DIET: Utensils,
  HANDLING: Hand,
} as const;

export function TaskTypeIcon({ type, className }: { type: TaskType; className?: string }) {
  const Icon = TASK_TYPE_ICON[type];
  return <Icon className={className} />;
}
