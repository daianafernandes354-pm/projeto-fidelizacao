-- Loyalty stamp card POS schema
-- Run this in the Supabase SQL editor (or via the CLI) on a fresh project.

create extension if not exists pgcrypto;

-- Merchants (Stores)
create table if not exists merchants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  pin_code text not null default '1234',
  reward_text text not null default '1 Café Grátis',
  stamps_required int not null default 10,
  created_at timestamptz default now()
);

-- Customers
create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid references merchants(id) on delete cascade,
  phone text not null,
  current_stamps int not null default 0,
  total_rewards_claimed int not null default 0,
  last_visit_at timestamptz default now(),
  created_at timestamptz default now(),
  unique(merchant_id, phone)
);

-- Stamp Transactions (Audit & Analytics)
create table if not exists stamp_logs (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid references merchants(id) on delete cascade,
  customer_id uuid references customers(id) on delete cascade,
  type text check (type in ('STAMP', 'REWARD_REDEEM')),
  created_at timestamptz default now()
);

create index if not exists customers_merchant_phone_idx on customers(merchant_id, phone);
create index if not exists stamp_logs_merchant_idx on stamp_logs(merchant_id, created_at desc);

-- Row Level Security: the app talks to Supabase exclusively via the
-- server-side service role key (never exposed to the browser), so we lock
-- every table down to that role and deny anon/authenticated access outright.
alter table merchants enable row level security;
alter table customers enable row level security;
alter table stamp_logs enable row level security;

-- Seed a default merchant for local development / first run.
-- PIN 1234, 10 stamps for a free coffee.
insert into merchants (name, pin_code, reward_text, stamps_required)
select 'Minha Loja', '1234', '1 Café Grátis', 10
where not exists (select 1 from merchants);
