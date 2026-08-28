-- Clinical triage / kennel schema (dogs, daily stays, care tasks)
-- Run this in the Supabase SQL editor (or via the CLI) on a fresh project,
-- alongside schema.sql if the loyalty POS app shares the same project.

create extension if not exists pgcrypto;

-- Dogs profile
create table if not exists dogs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  breed text,
  tutor_name text not null,
  tutor_phone text,
  behavior_tier text not null default 'GREEN' check (behavior_tier in ('GREEN', 'YELLOW', 'RED')),
  special_notes text,
  created_at timestamptz default now()
);

-- Daily stays (check-in/check-out cycle)
create table if not exists daily_stays (
  id uuid primary key default gen_random_uuid(),
  dog_id uuid references dogs(id) on delete cascade,
  stay_date date default current_date,
  checkin_at timestamptz default now(),
  checkout_at timestamptz,
  status text default 'ACTIVE' check (status in ('ACTIVE', 'COMPLETED')),
  checkout_override_reason text
);

-- Care tasks (medications, diets, special procedures)
create table if not exists care_tasks (
  id uuid primary key default gen_random_uuid(),
  stay_id uuid references daily_stays(id) on delete cascade,
  title text not null,
  task_type text not null check (task_type in ('MEDICATION', 'DIET', 'HANDLING')),
  scheduled_time time not null,
  tolerance_minutes int default 30,
  status text default 'PENDING' check (status in ('PENDING', 'DONE', 'OVERDUE', 'SKIPPED')),
  completed_at timestamptz,
  completed_by text,
  notes text
);

create index if not exists daily_stays_dog_status_idx on daily_stays(dog_id, status);
create index if not exists care_tasks_stay_idx on care_tasks(stay_id, scheduled_time);

-- Row Level Security: the app talks to Supabase exclusively via the
-- server-side service role key (never exposed to the browser), so we lock
-- every table down to that role and deny anon/authenticated access outright.
alter table dogs enable row level security;
alter table daily_stays enable row level security;
alter table care_tasks enable row level security;
