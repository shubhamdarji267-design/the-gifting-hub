-- Phase 7: webhook idempotency, push-token registry, GST/order tax metadata.
create table if not exists public.payment_webhook_events (
 id uuid primary key default gen_random_uuid(), provider_event_id text not null unique,
 event_type text not null, payload jsonb not null, received_at timestamptz not null default now()
);
alter table public.payment_webhook_events enable row level security;
create table if not exists public.customer_push_tokens (
 id uuid primary key default gen_random_uuid(), customer_id uuid not null,
 token text not null unique, platform text not null check (platform in ('ios','android')),
 updated_at timestamptz not null default now()
);
alter table public.customer_push_tokens enable row level security;
alter table public.orders add column if not exists subtotal numeric(10,2);
alter table public.orders add column if not exists tax_amount numeric(10,2);
alter table public.orders add column if not exists place_of_supply text;
create index if not exists orders_razorpay_order_id_idx on public.orders(razorpay_order_id);
