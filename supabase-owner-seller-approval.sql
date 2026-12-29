-- BOZORCHA TJ: Owner-only seller approval.
-- Canonical Owner UUID: 70686d52-4551-4078-bef0-3a2a60b29ed7
-- The canonical staff migration defines is_bozorcha_owner_admin() and owner_set_store_status().
-- This optional trigger blocks direct client-side status changes; use the protected RPC instead.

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

drop trigger if exists stores_guard_status on public.stores;
create trigger stores_guard_status
before update of status on public.stores
for each row execute function public.guard_store_status();

revoke execute on function public.guard_store_status() from public, anon, authenticated;
