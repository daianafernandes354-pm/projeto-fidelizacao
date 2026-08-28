export type BehaviorTier = "GREEN" | "YELLOW" | "RED";

export interface Dog {
  id: string;
  name: string;
  breed: string | null;
  tutor_name: string;
  tutor_phone: string | null;
  behavior_tier: BehaviorTier;
  special_notes: string | null;
  created_at: string;
}

export type StayStatus = "ACTIVE" | "COMPLETED";

export interface DailyStay {
  id: string;
  dog_id: string;
  stay_date: string;
  checkin_at: string;
  checkout_at: string | null;
  status: StayStatus;
  checkout_override_reason: string | null;
}

export type TaskType = "MEDICATION" | "DIET" | "HANDLING";

// Persisted statuses. "OVERDUE" is never written to storage — it's derived
// at read time from PENDING + scheduled_time + tolerance_minutes vs. now,
// so display status is always correct without a background job.
export type TaskStatus = "PENDING" | "DONE" | "OVERDUE" | "SKIPPED";

export interface CareTask {
  id: string;
  stay_id: string;
  title: string;
  task_type: TaskType;
  scheduled_time: string; // "HH:MM" or "HH:MM:SS"
  tolerance_minutes: number;
  status: TaskStatus;
  completed_at: string | null;
  completed_by: string | null;
  notes: string | null;
}

export interface DogWithStay extends Dog {
  active_stay: DailyStay | null;
}

export interface FeedTask extends CareTask {
  dog: Dog;
  stay: DailyStay;
}
