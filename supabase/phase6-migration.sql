-- Phase 6: customer portal support and device-token registry.
-- Run after schema.sql and phase5-migration.sql.
-- Profile records are managed by authenticated server routes using Supabase Auth.
alter table public.customer_profiles
  add column if not exists avatar_url text,
  add column if not exists address_line text,
  add column if not exists city text,
  add column if not exists pincode text;

create table if not exists public.customer_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  platform text not null check (platform in ('android','ios','web')),
  push_token text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, push_token)
);
alter table public.customer_devices enable row level security;
drop policy if exists "customer device owner read" on public.customer_devices;
create policy "customer device owner read" on public.customer_devices for select to authenticated using (auth.uid() = user_id);
-- Device token writes should be performed by a verified server endpoint, not public clients.
create index if not exists customer_devices_user_idx on public.customer_devices(user_id);
