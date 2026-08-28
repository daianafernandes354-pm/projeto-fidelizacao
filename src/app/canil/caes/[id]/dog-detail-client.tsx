"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LogIn, LogOut, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { TierBadge } from "@/components/kennel/tier-badge";
import { TaskStatusBadge } from "@/components/kennel/task-status-badge";
import { TaskTypeIcon } from "@/components/kennel/task-type-icon";
import { displayStatus, formatTime, TASK_TYPE_LABEL } from "@/lib/kennel/format";
import type { CareTask, DailyStay, Dog, TaskType } from "@/lib/kennel/types";
import { DogForm } from "../dog-form";
import {
  checkinDog,
  checkoutStayAction,
  completeTaskAction,
  createTaskAction,
  skipTaskAction,
  updateDogAction,
} from "../../actions";

const TASK_TYPES: TaskType[] = ["MEDICATION", "DIET", "HANDLING"];
const OPERATOR_KEY = "canil.operator_name";

export function DogDetailClient({
  dog,
  stay,
  tasks,
}: {
  dog: Dog;
  stay: DailyStay | null;
  tasks: CareTask[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [operator, setOperator] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [overrideReason, setOverrideReason] = useState("");
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [taskFormOpen, setTaskFormOpen] = useState(false);

  useEffect(() => {
    setOperator(localStorage.getItem(OPERATOR_KEY) ?? "");
  }, []);

  function persistOperator(value: string) {
    setOperator(value);
    localStorage.setItem(OPERATOR_KEY, value);
  }

  function handleCheckin() {
    startTransition(async () => {
      await checkinDog(dog.id);
      router.refresh();
    });
  }

  const pendingCount = tasks.filter((t) => t.status === "PENDING").length;

  function handleCheckoutConfirm() {
    if (!stay) return;
    startTransition(async () => {
      try {
        await checkoutStayAction(stay.id, dog.id, overrideReason);
        setCheckoutOpen(false);
        setOverrideReason("");
        setCheckoutError(null);
        router.refresh();
      } catch (e) {
        setCheckoutError(e instanceof Error ? e.message : "Erro ao fazer check-out");
      }
    });
  }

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
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/canil" aria-label="Voltar">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-lg font-semibold">{dog.name}</h1>
          <TierBadge tier={dog.behavior_tier} />
        </div>
        {!editing && (
          <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
            <Pencil className="h-4 w-4" />
            Editar
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="p-6">
          {editing ? (
            <DogForm dog={dog} action={updateDogAction.bind(null, dog.id)} submitLabel="Salvar alterações" />
          ) : (
            <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Raça</dt>
                <dd className="font-medium">{dog.breed || "—"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Tutor</dt>
                <dd className="font-medium">{dog.tutor_name}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Telefone</dt>
                <dd className="font-medium">{dog.tutor_phone || "—"}</dd>
              </div>
              {dog.special_notes && (
                <div className="sm:col-span-2">
                  <dt className="text-muted-foreground">Notas especiais</dt>
                  <dd className="font-medium">{dog.special_notes}</dd>
                </div>
              )}
            </dl>
          )}
        </CardContent>
      </Card>

      {!stay ? (
        <Button size="lg" onClick={handleCheckin} disabled={isPending}>
          <LogIn className="h-5 w-5" />
          Fazer check-in
        </Button>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3">
            <div>
              <p className="text-sm font-medium">Em atendimento</p>
              <p className="text-xs text-muted-foreground">
                Check-in às {new Date(stay.checkin_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
            <Button variant="destructive" onClick={() => setCheckoutOpen(true)} disabled={isPending}>
              <LogOut className="h-4 w-4" />
              Check-out
            </Button>
          </div>

          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Tarefas de cuidado</h2>
            <Button variant="outline" size="sm" onClick={() => setTaskFormOpen((v) => !v)}>
              <Plus className="h-4 w-4" />
              Nova tarefa
            </Button>
          </div>

          {taskFormOpen && (
            <AddTaskForm
              stayId={stay.id}
              dogId={dog.id}
              onDone={() => {
                setTaskFormOpen(false);
                router.refresh();
              }}
            />
          )}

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

          {tasks.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              Nenhuma tarefa cadastrada para esta estadia.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {tasks.map((task) => {
                const status = displayStatus(task, stay.stay_date);
                const actionable = status === "PENDING" || status === "OVERDUE";
                return (
                  <div
                    key={task.id}
                    className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <TaskTypeIcon type={task.task_type} className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">{task.title}</p>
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
      )}

      {checkoutOpen && stay && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-sm">
            <CardContent className="flex flex-col gap-4 p-6">
              <h3 className="text-base font-semibold">Confirmar check-out</h3>
              {pendingCount > 0 ? (
                <>
                  <p className="text-sm text-destructive">
                    {pendingCount} tarefa(s) ainda pendente(s). Justifique o check-out.
                  </p>
                  <Textarea
                    placeholder="Motivo do check-out com tarefas pendentes"
                    value={overrideReason}
                    onChange={(e) => setOverrideReason(e.target.value)}
                  />
                </>
              ) : (
                <p className="text-sm text-muted-foreground">Todas as tarefas foram resolvidas. Pode confirmar.</p>
              )}
              {checkoutError && <p className="text-sm font-medium text-destructive">{checkoutError}</p>}
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => setCheckoutOpen(false)}>
                  Cancelar
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={handleCheckoutConfirm}
                  disabled={isPending || (pendingCount > 0 && !overrideReason.trim())}
                >
                  Confirmar
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

function AddTaskForm({ stayId, dogId, onDone }: { stayId: string; dogId: string; onDone: () => void }) {
  const [title, setTitle] = useState("");
  const [taskType, setTaskType] = useState<TaskType>("MEDICATION");
  const [time, setTime] = useState("");
  const [tolerance, setTolerance] = useState(30);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function submit() {
    setError(null);
    startTransition(async () => {
      try {
        await createTaskAction(stayId, dogId, {
          title,
          task_type: taskType,
          scheduled_time: time,
          tolerance_minutes: tolerance,
        });
        setTitle("");
        setTime("");
        onDone();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Erro ao adicionar tarefa");
      }
    });
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-3 p-4">
        <div className="flex gap-2">
          {TASK_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTaskType(t)}
              className={`flex-1 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                taskType === t
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:bg-muted"
              }`}
            >
              {TASK_TYPE_LABEL[t]}
            </button>
          ))}
        </div>
        <Input placeholder="Título (ex: Antibiótico Cefalexina 250mg)" value={title} onChange={(e) => setTitle(e.target.value)} />
        <div className="flex gap-2">
          <div className="flex flex-1 flex-col gap-1.5">
            <Label htmlFor="task_time">Horário</Label>
            <Input id="task_time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
          <div className="flex w-32 flex-col gap-1.5">
            <Label htmlFor="task_tolerance">Tolerância (min)</Label>
            <Input
              id="task_tolerance"
              type="number"
              min={0}
              max={240}
              value={tolerance}
              onChange={(e) => setTolerance(Number(e.target.value))}
            />
          </div>
        </div>
        {error && <p className="text-sm font-medium text-destructive">{error}</p>}
        <Button onClick={submit} disabled={isPending || !title.trim() || !time}>
          {isPending ? "Adicionando..." : "Adicionar tarefa"}
        </Button>
      </CardContent>
    </Card>
  );
}
