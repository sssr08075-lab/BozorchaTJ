-- BOZORCHA TJ: Owner-only seller approval
-- Owner UUID: c7825b44-4bc8-40ba-a05f-ab5fd76e447d
-- Customers may submit store applications, but every new store must start as pending.
-- Only the fixed OWNER may change a store status (approve/reject/activate/deactivate).

create or replace function public.guard_store_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if new.status is distinct from old.status
     and auth.uid() is not null
     and not public.is_bozorcha_owner_admin() then
    raise exception 'Only the BOZORCHA OWNER can change seller approval status';
  end if;
  return new;
end;
$function$;

revoke execute on function public.guard_store_status() from public, anon, authenticated;

drop policy if exists stores_insert_own on public.stores;
create policy stores_insert_own
on public.stores
for insert
to authenticated
with check (
  owner_id = (select auth.uid())
  and status = 'pending'
);
