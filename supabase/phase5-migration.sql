-- Phase 5: customer accounts, wishlist, coupons, referrals and rewards.
-- Run after schema.sql in Supabase SQL editor.
create table if not exists public.customer_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 full_name text, phone text, birthday date, marketing_opt_in boolean not null default false,
 referral_code text unique, referred_by uuid references public.customer_profiles(user_id),
 reward_points integer not null default 0 check (reward_points >= 0),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.wishlist_items (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 product_slug text not null references public.products(slug) on delete cascade,
 created_at timestamptz not null default now(), unique(user_id, product_slug)
);
create table if not exists public.coupons (
 id uuid primary key default gen_random_uuid(), code text unique not null,
 discount_type text not null check(discount_type in ('PERCENT','FIXED')),
 discount_value numeric(10,2) not null check(discount_value > 0),
 min_order_amount numeric(10,2) not null default 0,
 max_discount numeric(10,2), starts_at timestamptz not null default now(),
 expires_at timestamptz, usage_limit integer, used_count integer not null default 0,
 active boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists public.coupon_redemptions (
 id uuid primary key default gen_random_uuid(), coupon_id uuid not null references public.coupons(id),
 user_id uuid references auth.users(id) on delete set null, order_id uuid references public.orders(id) on delete set null,
 redeemed_at timestamptz not null default now()
);
create table if not exists public.reward_ledger (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 points_change integer not null check(points_change <> 0), reason text not null,
 order_id uuid references public.orders(id) on delete set null, created_at timestamptz not null default now()
);
create index if not exists wishlist_user_idx on public.wishlist_items(user_id);
create index if not exists coupon_code_idx on public.coupons(code);
create index if not exists reward_user_idx on public.reward_ledger(user_id, created_at desc);

alter table public.customer_profiles enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.coupons enable row level security;
alter table public.coupon_redemptions enable row level security;
alter table public.reward_ledger enable row level security;
-- Customer-owned data: authenticated users can access only their own rows.
drop policy if exists "profile owner read" on public.customer_profiles;
create policy "profile owner read" on public.customer_profiles for select to authenticated using (auth.uid() = user_id);
drop policy if exists "profile owner update" on public.customer_profiles;
create policy "profile owner update" on public.customer_profiles for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "wishlist owner all" on public.wishlist_items;
create policy "wishlist owner all" on public.wishlist_items for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "reward owner read" on public.reward_ledger;
create policy "reward owner read" on public.reward_ledger for select to authenticated using (auth.uid() = user_id);
-- Coupons are validated server-side with the service-role key; no public table policy.

-- Seed one example coupon. Change/remove before launch.
insert into public.coupons(code,discount_type,discount_value,min_order_amount,max_discount,usage_limit)
values ('WELCOME10','PERCENT',10,499,250,500) on conflict(code) do nothing;
