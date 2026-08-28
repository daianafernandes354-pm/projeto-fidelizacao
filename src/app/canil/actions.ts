"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getStore } from "@/lib/kennel/store";
import type { BehaviorTier, CareTask, DailyStay, Dog, TaskType } from "@/lib/kennel/types";

type FormState = { error?: string; success?: boolean };

function parseDogInput(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const breed = String(formData.get("breed") ?? "").trim();
  const tutor_name = String(formData.get("tutor_name") ?? "").trim();
  const tutor_phone = String(formData.get("tutor_phone") ?? "").trim();
  const behavior_tier = String(formData.get("behavior_tier") ?? "GREEN") as BehaviorTier;
  const special_notes = String(formData.get("special_notes") ?? "").trim();

  if (!name) return { error: "Nome do cão é obrigatório" } as const;
  if (!tutor_name) return { error: "Nome do tutor é obrigatório" } as const;
  if (!["GREEN", "YELLOW", "RED"].includes(behavior_tier)) {
    return { error: "Nível de comportamento inválido" } as const;
  }

  return {
    input: {
      name,
      breed: breed || null,
      tutor_name,
      tutor_phone: tutor_phone || null,
      behavior_tier,
      special_notes: special_notes || null,
    },
  } as const;
}

export async function createDogAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseDogInput(formData);
  if ("error" in parsed) return { error: parsed.error };

  let dog: Dog;
  try {
    dog = await getStore().createDog(parsed.input);
  } catch {
    return { error: "Erro ao cadastrar cão. Tente novamente." };
  }

  revalidatePath("/canil");
  redirect(`/canil/caes/${dog.id}`);
}

export async function updateDogAction(
  dogId: string,
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const parsed = parseDogInput(formData);
  if ("error" in parsed) return { error: parsed.error };

  try {
    await getStore().updateDog(dogId, parsed.input);
  } catch {
    return { error: "Erro ao salvar. Tente novamente." };
  }

  revalidatePath("/canil");
  revalidatePath(`/canil/caes/${dogId}`);
  return { success: true };
}

export async function checkinDog(dogId: string): Promise<DailyStay> {
  const existing = await getStore().getActiveStay(dogId);
  if (existing) return existing;

  const stay = await getStore().createStay(dogId);
  revalidatePath("/canil");
  revalidatePath(`/canil/caes/${dogId}`);
  return stay;
}

export async function checkoutStayAction(
  stayId: string,
  dogId: string,
  overrideReason: string | null
): Promise<DailyStay> {
  const tasks = await getStore().listTasksForStay(stayId);
  const unresolved = tasks.some((t) => t.status === "PENDING");
  if (unresolved && !overrideReason?.trim()) {
    throw new Error("Justificativa obrigatória para check-out com tarefas pendentes");
  }

  const stay = await getStore().checkoutStay(stayId, overrideReason?.trim() || null);
  revalidatePath("/canil");
  revalidatePath("/canil/execucao");
  revalidatePath(`/canil/caes/${dogId}`);
  return stay;
}

export async function createTaskAction(
  stayId: string,
  dogId: string,
  input: { title: string; task_type: TaskType; scheduled_time: string; tolerance_minutes: number }
): Promise<CareTask> {
  if (!input.title.trim()) throw new Error("Título da tarefa é obrigatório");
  if (!input.scheduled_time) throw new Error("Horário é obrigatório");

  const task = await getStore().createTask(stayId, {
    title: input.title.trim(),
    task_type: input.task_type,
    scheduled_time: input.scheduled_time,
    tolerance_minutes: input.tolerance_minutes,
  });

  revalidatePath("/canil");
  revalidatePath("/canil/execucao");
  revalidatePath(`/canil/caes/${dogId}`);
  return task;
}

export async function completeTaskAction(taskId: string, completedBy: string): Promise<CareTask> {
  const task = await getStore().completeTask(taskId, completedBy.trim() || "Equipe");
  revalidatePath("/canil");
  revalidatePath("/canil/execucao");
  revalidatePath("/canil/caes/[id]", "page");
  return task;
}

export async function skipTaskAction(
  taskId: string,
  completedBy: string,
  notes: string | null
): Promise<CareTask> {
  const task = await getStore().skipTask(taskId, completedBy.trim() || "Equipe", notes?.trim() || null);
  revalidatePath("/canil");
  revalidatePath("/canil/execucao");
  revalidatePath("/canil/caes/[id]", "page");
  return task;
}
