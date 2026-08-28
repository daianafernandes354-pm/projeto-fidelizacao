import "server-only";
import { randomUUID } from "crypto";
import { createServiceClient } from "@/lib/supabase/server";
import type { BehaviorTier, CareTask, DailyStay, Dog, DogWithStay, FeedTask, TaskType } from "./types";

export interface NewDogInput {
  name: string;
  breed: string | null;
  tutor_name: string;
  tutor_phone: string | null;
  behavior_tier: BehaviorTier;
  special_notes: string | null;
}

export interface NewTaskInput {
  title: string;
  task_type: TaskType;
  scheduled_time: string;
  tolerance_minutes: number;
}

export interface KennelStore {
  listDogsWithActiveStay(): Promise<DogWithStay[]>;
  getDog(id: string): Promise<Dog | null>;
  createDog(input: NewDogInput): Promise<Dog>;
  updateDog(id: string, input: NewDogInput): Promise<Dog>;
  getActiveStay(dogId: string): Promise<DailyStay | null>;
  createStay(dogId: string): Promise<DailyStay>;
  checkoutStay(stayId: string, overrideReason: string | null): Promise<DailyStay>;
  listTasksForStay(stayId: string): Promise<CareTask[]>;
  createTask(stayId: string, input: NewTaskInput): Promise<CareTask>;
  completeTask(taskId: string, completedBy: string): Promise<CareTask>;
  skipTask(taskId: string, completedBy: string, notes: string | null): Promise<CareTask>;
  listTodayFeed(): Promise<FeedTask[]>;
}

function isSupabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

// ---------------------------------------------------------------------------
// Supabase-backed store
// ---------------------------------------------------------------------------

class SupabaseKennelStore implements KennelStore {
  async listDogsWithActiveStay(): Promise<DogWithStay[]> {
    const supabase = createServiceClient();
    const { data: dogs, error } = await supabase.from("dogs").select("*").order("name");
    if (error) throw new Error(error.message);

    const { data: stays, error: staysError } = await supabase
      .from("daily_stays")
      .select("*")
      .eq("status", "ACTIVE");
    if (staysError) throw new Error(staysError.message);

    const stayByDog = new Map((stays ?? []).map((s) => [s.dog_id, s]));
    return (dogs ?? []).map((dog) => ({ ...dog, active_stay: stayByDog.get(dog.id) ?? null }));
  }

  async getDog(id: string): Promise<Dog | null> {
    const supabase = createServiceClient();
    const { data, error } = await supabase.from("dogs").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(error.message);
    return data;
  }

  async createDog(input: NewDogInput): Promise<Dog> {
    const supabase = createServiceClient();
    const { data, error } = await supabase.from("dogs").insert(input).select("*").single();
    if (error) throw new Error(error.message);
    return data;
  }

  async updateDog(id: string, input: NewDogInput): Promise<Dog> {
    const supabase = createServiceClient();
    const { data, error } = await supabase.from("dogs").update(input).eq("id", id).select("*").single();
    if (error) throw new Error(error.message);
    return data;
  }

  async getActiveStay(dogId: string): Promise<DailyStay | null> {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("daily_stays")
      .select("*")
      .eq("dog_id", dogId)
      .eq("status", "ACTIVE")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data;
  }

  async createStay(dogId: string): Promise<DailyStay> {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("daily_stays")
      .insert({ dog_id: dogId })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  async checkoutStay(stayId: string, overrideReason: string | null): Promise<DailyStay> {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("daily_stays")
      .update({
        status: "COMPLETED",
        checkout_at: new Date().toISOString(),
        checkout_override_reason: overrideReason,
      })
      .eq("id", stayId)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  async listTasksForStay(stayId: string): Promise<CareTask[]> {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("care_tasks")
      .select("*")
      .eq("stay_id", stayId)
      .order("scheduled_time");
    if (error) throw new Error(error.message);
    return data ?? [];
  }

  async createTask(stayId: string, input: NewTaskInput): Promise<CareTask> {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("care_tasks")
      .insert({ stay_id: stayId, ...input })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  async completeTask(taskId: string, completedBy: string): Promise<CareTask> {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("care_tasks")
      .update({ status: "DONE", completed_at: new Date().toISOString(), completed_by: completedBy })
      .eq("id", taskId)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  async skipTask(taskId: string, completedBy: string, notes: string | null): Promise<CareTask> {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("care_tasks")
      .update({
        status: "SKIPPED",
        completed_at: new Date().toISOString(),
        completed_by: completedBy,
        notes,
      })
      .eq("id", taskId)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  async listTodayFeed(): Promise<FeedTask[]> {
    const supabase = createServiceClient();
    const { data: stays, error: staysError } = await supabase
      .from("daily_stays")
      .select("*, dogs(*)")
      .eq("status", "ACTIVE");
    if (staysError) throw new Error(staysError.message);

    const feed: FeedTask[] = [];
    for (const stay of stays ?? []) {
      const { dogs: dog, ...stayFields } = stay as DailyStay & { dogs: Dog };
      const { data: tasks, error: tasksError } = await supabase
        .from("care_tasks")
        .select("*")
        .eq("stay_id", stayFields.id)
        .order("scheduled_time");
      if (tasksError) throw new Error(tasksError.message);
      for (const task of tasks ?? []) {
        feed.push({ ...task, dog, stay: stayFields });
      }
    }
    return feed.sort((a, b) => a.scheduled_time.localeCompare(b.scheduled_time));
  }
}

// ---------------------------------------------------------------------------
// In-memory fallback store (no Supabase configured). State lives on
// globalThis rather than a module-level const: Next.js can load this module
// through more than one bundle (page render vs. server action dispatch) in
// dev mode, which would otherwise give each its own, disconnected Maps.
// globalThis is the one thing guaranteed shared across those bundles within
// the same Node process. Resets on server restart.
// ---------------------------------------------------------------------------

interface MemoryState {
  dogs: Map<string, Dog>;
  stays: Map<string, DailyStay>;
  tasks: Map<string, CareTask>;
}

declare global {
  // eslint-disable-next-line no-var
  var __kennelMemoryState: MemoryState | undefined;
}

function getMemoryState(): MemoryState {
  if (!globalThis.__kennelMemoryState) {
    const state: MemoryState = { dogs: new Map(), stays: new Map(), tasks: new Map() };
    seedMemoryStore(state);
    globalThis.__kennelMemoryState = state;
  }
  return globalThis.__kennelMemoryState;
}

function seedMemoryStore({ dogs: memoryDogs, stays: memoryStays, tasks: memoryTasks }: MemoryState) {
  const rex: Dog = {
    id: randomUUID(),
    name: "Rex",
    breed: "Labrador",
    tutor_name: "Ana Souza",
    tutor_phone: "(11) 98888-1111",
    behavior_tier: "GREEN",
    special_notes: null,
    created_at: new Date().toISOString(),
  };
  const bela: Dog = {
    id: randomUUID(),
    name: "Bela",
    breed: "Vira-lata",
    tutor_name: "Carlos Lima",
    tutor_phone: "(11) 97777-2222",
    behavior_tier: "YELLOW",
    special_notes: "Não gosta de outros machos no mesmo espaço.",
    created_at: new Date().toISOString(),
  };
  const thor: Dog = {
    id: randomUUID(),
    name: "Thor",
    breed: "Pit Bull",
    tutor_name: "Marina Alves",
    tutor_phone: "(11) 96666-3333",
    behavior_tier: "RED",
    special_notes: "Reativo a outros cães. Manejo individual, uso de focinheira ao transitar.",
    created_at: new Date().toISOString(),
  };
  [rex, bela, thor].forEach((d) => memoryDogs.set(d.id, d));

  const stay: DailyStay = {
    id: randomUUID(),
    dog_id: thor.id,
    stay_date: new Date().toISOString().slice(0, 10),
    checkin_at: new Date().toISOString(),
    checkout_at: null,
    status: "ACTIVE",
    checkout_override_reason: null,
  };
  memoryStays.set(stay.id, stay);

  const now = new Date();
  const past = new Date(now.getTime() - 90 * 60 * 1000);
  const future = new Date(now.getTime() + 3 * 60 * 60 * 1000);
  const tasks: CareTask[] = [
    {
      id: randomUUID(),
      stay_id: stay.id,
      title: "Antibiótico Cefalexina 250mg",
      task_type: "MEDICATION",
      scheduled_time: `${past.getHours().toString().padStart(2, "0")}:${past.getMinutes().toString().padStart(2, "0")}`,
      tolerance_minutes: 30,
      status: "PENDING",
      completed_at: null,
      completed_by: null,
      notes: null,
    },
    {
      id: randomUUID(),
      stay_id: stay.id,
      title: "Ração Especial 150g",
      task_type: "DIET",
      scheduled_time: `${future.getHours().toString().padStart(2, "0")}:${future.getMinutes().toString().padStart(2, "0")}`,
      tolerance_minutes: 20,
      status: "PENDING",
      completed_at: null,
      completed_by: null,
      notes: null,
    },
    {
      id: randomUUID(),
      stay_id: stay.id,
      title: "Passeio individual (sem contato com outros cães)",
      task_type: "HANDLING",
      scheduled_time: `${future.getHours().toString().padStart(2, "0")}:${future.getMinutes().toString().padStart(2, "0")}`,
      tolerance_minutes: 30,
      status: "PENDING",
      completed_at: null,
      completed_by: null,
      notes: null,
    },
  ];
  tasks.forEach((t) => memoryTasks.set(t.id, t));
}

class MemoryKennelStore implements KennelStore {
  async listDogsWithActiveStay(): Promise<DogWithStay[]> {
    const { dogs, stays } = getMemoryState();
    const activeStayByDog = new Map<string, DailyStay>();
    for (const stay of stays.values()) {
      if (stay.status === "ACTIVE") activeStayByDog.set(stay.dog_id, stay);
    }
    return [...dogs.values()]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((dog) => ({ ...dog, active_stay: activeStayByDog.get(dog.id) ?? null }));
  }

  async getDog(id: string): Promise<Dog | null> {
    return getMemoryState().dogs.get(id) ?? null;
  }

  async createDog(input: NewDogInput): Promise<Dog> {
    const dog: Dog = { id: randomUUID(), created_at: new Date().toISOString(), ...input };
    getMemoryState().dogs.set(dog.id, dog);
    return dog;
  }

  async updateDog(id: string, input: NewDogInput): Promise<Dog> {
    const { dogs } = getMemoryState();
    const existing = dogs.get(id);
    if (!existing) throw new Error("Cão não encontrado");
    const updated: Dog = { ...existing, ...input };
    dogs.set(id, updated);
    return updated;
  }

  async getActiveStay(dogId: string): Promise<DailyStay | null> {
    for (const stay of getMemoryState().stays.values()) {
      if (stay.dog_id === dogId && stay.status === "ACTIVE") return stay;
    }
    return null;
  }

  async createStay(dogId: string): Promise<DailyStay> {
    const stay: DailyStay = {
      id: randomUUID(),
      dog_id: dogId,
      stay_date: new Date().toISOString().slice(0, 10),
      checkin_at: new Date().toISOString(),
      checkout_at: null,
      status: "ACTIVE",
      checkout_override_reason: null,
    };
    getMemoryState().stays.set(stay.id, stay);
    return stay;
  }

  async checkoutStay(stayId: string, overrideReason: string | null): Promise<DailyStay> {
    const { stays } = getMemoryState();
    const existing = stays.get(stayId);
    if (!existing) throw new Error("Estadia não encontrada");
    const updated: DailyStay = {
      ...existing,
      status: "COMPLETED",
      checkout_at: new Date().toISOString(),
      checkout_override_reason: overrideReason,
    };
    stays.set(stayId, updated);
    return updated;
  }

  async listTasksForStay(stayId: string): Promise<CareTask[]> {
    return [...getMemoryState().tasks.values()]
      .filter((t) => t.stay_id === stayId)
      .sort((a, b) => a.scheduled_time.localeCompare(b.scheduled_time));
  }

  async createTask(stayId: string, input: NewTaskInput): Promise<CareTask> {
    const task: CareTask = {
      id: randomUUID(),
      stay_id: stayId,
      status: "PENDING",
      completed_at: null,
      completed_by: null,
      notes: null,
      ...input,
    };
    getMemoryState().tasks.set(task.id, task);
    return task;
  }

  async completeTask(taskId: string, completedBy: string): Promise<CareTask> {
    const { tasks } = getMemoryState();
    const existing = tasks.get(taskId);
    if (!existing) throw new Error("Tarefa não encontrada");
    const updated: CareTask = {
      ...existing,
      status: "DONE",
      completed_at: new Date().toISOString(),
      completed_by: completedBy,
    };
    tasks.set(taskId, updated);
    return updated;
  }

  async skipTask(taskId: string, completedBy: string, notes: string | null): Promise<CareTask> {
    const { tasks } = getMemoryState();
    const existing = tasks.get(taskId);
    if (!existing) throw new Error("Tarefa não encontrada");
    const updated: CareTask = {
      ...existing,
      status: "SKIPPED",
      completed_at: new Date().toISOString(),
      completed_by: completedBy,
      notes,
    };
    tasks.set(taskId, updated);
    return updated;
  }

  async listTodayFeed(): Promise<FeedTask[]> {
    const { dogs, stays, tasks } = getMemoryState();
    const feed: FeedTask[] = [];
    for (const stay of stays.values()) {
      if (stay.status !== "ACTIVE") continue;
      const dog = dogs.get(stay.dog_id);
      if (!dog) continue;
      for (const task of tasks.values()) {
        if (task.stay_id === stay.id) feed.push({ ...task, dog, stay });
      }
    }
    return feed.sort((a, b) => a.scheduled_time.localeCompare(b.scheduled_time));
  }
}

const supabaseStore = new SupabaseKennelStore();
const memoryStore = new MemoryKennelStore();

export function getStore(): KennelStore {
  return isSupabaseConfigured() ? supabaseStore : memoryStore;
}

export function usingMemoryStore(): boolean {
  return !isSupabaseConfigured();
}
