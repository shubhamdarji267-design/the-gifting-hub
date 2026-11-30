create extension if not exists pgcrypto;
create table if not exists public.orders (
 id uuid primary key default gen_random_uuid(), order_number text unique not null,
 customer_name text not null, customer_email text not null, customer_phone text not null,
 shipping_address text not null, city text not null, pincode text not null,
 items jsonb not null, total_amount numeric(10,2) not null check (total_amount >= 0),
 payment_method text not null check (payment_method in ('COD','RAZORPAY')),
 payment_status text not null default 'PENDING', order_status text not null default 'NEW',
 razorpay_order_id text, razorpay_payment_id text, created_at timestamptz not null default now()
);
create table if not exists public.products (
 id uuid primary key default gen_random_uuid(), slug text unique not null,
 name text not null, price numeric(10,2) not null check (price >= 0),
 stock integer not null default 0 check (stock >= 0), active boolean not null default true,
 updated_at timestamptz not null default now()
);
insert into public.products (slug,name,price,stock) values
 ('photo-mug','Personalised Photo Mug',499,50),
 ('photo-frame','Custom Photo Frame',799,30),
 ('cushion','Personalised Cushion',699,25),
 ('keychain','Engraved Wooden Keychain',399,100)
on conflict (slug) do nothing;
-- IMPORTANT: Keep RLS enabled. The server uses the service-role key; never expose it in browser code.
alter table public.orders enable row level security;
alter table public.products enable row level security;
-- No public write/read policies are created here. Add authenticated admin-only policies
-- if you later access these tables directly from a browser client.

-- Phase 3: stock movement audit trail and low-stock reporting
create table if not exists public.inventory_movements (
 id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade,
 quantity_change integer not null check (quantity_change <> 0), reason text not null,
 created_at timestamptz not null default now()
);
create index if not exists inventory_movements_product_created_idx on public.inventory_movements(product_id, created_at desc);
create or replace view public.low_stock_products as
 select id,slug,name,stock,price from public.products where active=true and stock <= 5;
alter table public.inventory_movements enable row level security;

-- Phase 4: atomic stock deduction/restoration, shipment data, invoice metadata.
alter table public.orders add column if not exists shipping_provider text;
alter table public.orders add column if not exists tracking_number text;
alter table public.orders add column if not exists tracking_url text;
alter table public.orders add column if not exists shipped_at timestamptz;
alter table public.orders add column if not exists stock_committed boolean not null default false;
alter table public.orders add column if not exists invoice_number text unique;

create or replace function public.apply_order_stock()
returns trigger language plpgsql security definer set search_path = public as $$
declare item jsonb; p record; qty integer;
begin
  if tg_op = 'INSERT' and not new.stock_committed then
    for item in select * from jsonb_array_elements(new.items) loop
      qty := greatest(1, coalesce((item->>'quantity')::integer, 1));
      update products set stock = stock - qty, updated_at = now()
       where slug = item->>'slug' and active = true and stock >= qty returning id into p;
      if not found then raise exception 'Insufficient stock for product %', item->>'slug'; end if;
      insert into inventory_movements(product_id, quantity_change, reason)
      values (p.id, -qty, 'Order ' || new.order_number);
    end loop;
    new.stock_committed := true;
  elsif tg_op = 'UPDATE' and old.order_status <> 'CANCELLED' and new.order_status = 'CANCELLED' and old.stock_committed then
    for item in select * from jsonb_array_elements(old.items) loop
      qty := greatest(1, coalesce((item->>'quantity')::integer, 1));
      update products set stock = stock + qty, updated_at = now() where slug = item->>'slug' returning id into p;
      if found then insert into inventory_movements(product_id, quantity_change, reason)
        values (p.id, qty, 'Cancelled order ' || old.order_number); end if;
    end loop;
    new.stock_committed := false;
  end if;
  return new;
end; $$;
drop trigger if exists orders_stock_trigger on public.orders;
create trigger orders_stock_trigger before insert or update of order_status on public.orders
for each row execute function public.apply_order_stock();

create sequence if not exists public.invoice_number_seq;
create or replace function public.assign_invoice_number()
returns trigger language plpgsql as $$
begin
 if new.payment_status in ('PAID','COD_PAID') and new.invoice_number is null then
   new.invoice_number := 'TGH-INV-' || to_char(now(),'YYYY') || '-' || lpad(nextval('public.invoice_number_seq')::text,6,'0');
 end if;
 return new;
end; $$;
drop trigger if exists orders_invoice_number_trigger on public.orders;
create trigger orders_invoice_number_trigger before insert or update of payment_status on public.orders
for each row execute function public.assign_invoice_number();
