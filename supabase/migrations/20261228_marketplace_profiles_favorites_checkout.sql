create table if not exists public.profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 full_name text not null default '', phone text not null default '', avatar_url text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists profiles_read_own on public.profiles;
create policy profiles_read_own on public.profiles for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, update on public.profiles to authenticated;
create table if not exists public.favorites (
 user_id uuid not null references auth.users(id) on delete cascade,
 product_id uuid not null references public.products(id) on delete cascade,
 created_at timestamptz not null default now(), primary key(user_id,product_id)
);
alter table public.favorites enable row level security;
drop policy if exists favorites_read_own on public.favorites;
create policy favorites_read_own on public.favorites for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists favorites_insert_own on public.favorites;
create policy favorites_insert_own on public.favorites for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists favorites_delete_own on public.favorites;
create policy favorites_delete_own on public.favorites for delete to authenticated using ((select auth.uid()) = user_id);
grant select, insert, delete on public.favorites to authenticated;
alter table public.orders add column if not exists shipping_address text, add column if not exists buyer_phone text, add column if not exists payment_method text not null default 'cash_on_delivery';
do $$ begin
 if not exists(select 1 from pg_constraint where conname='orders_payment_method_check' and conrelid='public.orders'::regclass) then
  alter table public.orders add constraint orders_payment_method_check check(payment_method='cash_on_delivery');
 end if;
end $$;
create index if not exists favorites_product_id_idx on public.favorites(product_id);
create index if not exists orders_buyer_created_idx on public.orders(buyer_id,created_at desc);
create index if not exists orders_seller_created_idx on public.orders(seller_id,created_at desc);
