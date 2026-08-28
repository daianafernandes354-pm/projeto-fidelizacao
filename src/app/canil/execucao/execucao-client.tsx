"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { TierBadge } from "@/components/kennel/tier-badge";
import { TaskStatusBadge } from "@/components/kennel/task-status-badge";
import { TaskTypeIcon } from "@/components/kennel/task-type-icon";
import { displayStatus, formatTime, TASK_TYPE_LABEL } from "@/lib/kennel/format";
import type { FeedTask } from "@/lib/kennel/types";
import { completeTaskAction, skipTaskAction } from "../actions";

const OPERATOR_KEY = "canil.operator_name";

export function ExecucaoClient({ feed }: { feed: FeedTask[] }) {
  const router = useRouter();
  const [showAll, setShowAll] = useState(false);
  const [operator, setOperator] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setOperator(localStorage.getItem(OPERATOR_KEY) ?? "");
  }, []);

  function persistOperator(value: string) {
    setOperator(value);
    localStorage.setItem(OPERATOR_KEY, value);
  }

  const withStatus = useMemo(
    () => feed.map((task) => ({ task, status: displayStatus(task, task.stay.stay_date) })).sort((a, b) => {
      const order = { OVERDUE: 0, PENDING: 1, DONE: 2, SKIPPED: 3 };
      if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
      return a.task.scheduled_time.localeCompare(b.task.scheduled_time);
    }),
    [feed]
  );

  const visible = showAll ? withStatus : withStatus.filter((t) => t.status === "PENDING" || t.status === "OVERDUE");
  const overdueCount = withStatus.filter((t) => t.status === "OVERDUE").length;

  function handleComplete(taskId: string) {
    startTransition(async () => {
      await completeTaskAction(taskId, operator);
      router.refresh();
    });
  }

  function handleSkip(taskId: string) {
    startTransition(async () => {
      await skipTaskAction(taskId, operator, null);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold">Execução do dia</h1>
          <p className="text-sm text-muted-foreground">
            {overdueCount > 0 ? `${overdueCount} tarefa(s) atrasada(s)` : "Nenhuma tarefa atrasada"}
          </p>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="operator">Executado por</Label>
          <Input
            id="operator"
            value={operator}
            onChange={(e) => persistOperator(e.target.value)}
            placeholder="Seu nome"
            className="max-w-xs"
          />
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setShowAll(false)}
          className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
            !showAll ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:bg-muted"
          }`}
        >
          Pendentes
        </button>
        <button
          onClick={() => setShowAll(true)}
          className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
            showAll ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:bg-muted"
          }`}
        >
          Todas
        </button>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          {showAll ? "Nenhuma tarefa hoje." : "Tudo em dia por aqui."}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {visible.map(({ task, status }) => {
            const actionable = status === "PENDING" || status === "OVERDUE";
            return (
              <div
                key={task.id}
                className={`flex flex-col gap-2 rounded-xl border bg-card p-3 sm:flex-row sm:items-center sm:justify-between ${
                  status === "OVERDUE" ? "border-destructive/50" : "border-border"
                }`}
              >
                <div className="flex items-center gap-3">
                  <TaskTypeIcon type={task.task_type} className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div className="flex items-center gap-2">
                      <Link href={`/canil/caes/${task.dog.id}`} className="text-sm font-medium hover:underline">
                        {task.dog.name}
                      </Link>
                      <TierBadge tier={task.dog.behavior_tier} />
                    </div>
                    <p className="text-sm">{task.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {TASK_TYPE_LABEL[task.task_type]} · {formatTime(task.scheduled_time)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <TaskStatusBadge status={status} />
                  {actionable && (
                    <>
                      <Button size="sm" variant="success" onClick={() => handleComplete(task.id)} disabled={isPending}>
                        Concluir
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleSkip(task.id)} disabled={isPending}>
                        Pular
                      </Button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
