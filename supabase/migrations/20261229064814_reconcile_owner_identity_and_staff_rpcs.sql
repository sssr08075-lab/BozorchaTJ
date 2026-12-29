-- BOZORCHA TJ: secure Owner/Admin/Moderator access for the existing Supabase project.
-- The immutable Owner is the already-confirmed account; no passwords or service keys are stored.
-- Owner auth UUID: ee371d38-0fca-4a4a-aab0-8dbf66a64e9a
-- Safe to re-run: tables, indexes, policies and functions are created/replaced idempotently.

create table if not exists public.staff_members (
  user_id uuid primary key references auth.users(id) on delete restrict,
  role text not null check (role in ('owner','admin','moderator')),
  active boolean not null default true,
  assigned_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.staff_members enable row level security;

create table if not exists public.staff_audit_events (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  event_type text not null,
  severity text not null check (severity in ('critical','medium','low')),
  target_user_id uuid references auth.users(id) on delete set null,
  summary text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.staff_audit_events enable row level security;

create table if not exists public.staff_notifications (
  id bigint generated always as identity primary key,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  event_id bigint not null references public.staff_audit_events(id) on delete cascade,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  unique(recipient_id,event_id)
);
alter table public.staff_notifications enable row level security;

-- Fail closed if the confirmed Owner account is not present in this Supabase project.
do $$
begin
  if not exists (
    select 1 from auth.users
    where id = 'ee371d38-0fca-4a4a-aab0-8dbf66a64e9a'::uuid
      and lower(email) = 'ramazonsafarov467@gmail.com'
  ) then
    raise exception 'Confirmed BOZORCHA Owner account was not found; migration stopped safely';
  end if;
  -- Replace the obsolete owner identity with the account confirmed for this project.
  delete from public.staff_members
  where role='owner' and user_id <> 'ee371d38-0fca-4a4a-aab0-8dbf66a64e9a'::uuid;
  insert into public.staff_members(user_id,role,active)
  values ('ee371d38-0fca-4a4a-aab0-8dbf66a64e9a'::uuid,'owner',true)
  on conflict (user_id) do update
    set role='owner', active=true, updated_at=now();
  delete from public.admins where user_id='c7825b44-4bc8-40ba-a05f-ab5fd76e447d'::uuid;
  insert into public.admins(user_id)
  values ('ee371d38-0fca-4a4a-aab0-8dbf66a64e9a'::uuid)
  on conflict (user_id) do nothing;
end $$;

create or replace function public.is_bozorcha_owner_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select coalesce((select auth.uid()) = 'ee371d38-0fca-4a4a-aab0-8dbf66a64e9a'::uuid, false)
     and exists (
       select 1 from public.staff_members sm
       where sm.user_id = (select auth.uid())
         and sm.role = 'owner' and sm.active = true
     );
$$;

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.staff_members sm
    where sm.user_id=(select auth.uid())
      and sm.active=true and sm.role in ('owner','admin')
  );
$$;

drop policy if exists admins_delete_owner_only on public.admins;
create policy admins_delete_owner_only on public.admins
for delete to authenticated
using (
  public.is_bozorcha_owner_admin()
  and user_id <> 'ee371d38-0fca-4a4a-aab0-8dbf66a64e9a'::uuid
);

create or replace function public.current_staff_role()
returns text
language sql stable security definer
set search_path = ''
as $$
  select sm.role from public.staff_members sm
  where sm.user_id = (select auth.uid()) and sm.active = true
  limit 1;
$$;

create or replace function public.is_staff_role(p_roles text[])
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.staff_members sm
    where sm.user_id = (select auth.uid())
      and sm.active = true and sm.role = any(p_roles)
  );
$$;

create or replace function public.notify_staff_for_audit()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  if new.severity = 'critical' then
    insert into public.staff_notifications(recipient_id,event_id)
    select user_id,new.id from public.staff_members
    where active=true and role in ('owner','admin')
    on conflict do nothing;
  elsif new.severity = 'medium' then
    insert into public.staff_notifications(recipient_id,event_id)
    select user_id,new.id from public.staff_members
    where active=true and role in ('owner','admin')
    on conflict do nothing;
  else
    insert into public.staff_notifications(recipient_id,event_id)
    select user_id,new.id from public.staff_members
    where active=true and role in ('owner','admin','moderator')
    on conflict do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists staff_audit_notify on public.staff_audit_events;
create trigger staff_audit_notify
after insert on public.staff_audit_events
for each row execute function public.notify_staff_for_audit();

create or replace function public.owner_manage_staff(p_user_id uuid,p_role text,p_action text)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare v_count integer; v_existing text;
begin
  if not public.is_bozorcha_owner_admin() then raise exception 'Owner only'; end if;
  if p_role not in ('admin','moderator') or p_action not in ('assign','suspend','remove') then
    raise exception 'Invalid staff action';
  end if;
  if p_user_id is null or p_user_id='ee371d38-0fca-4a4a-aab0-8dbf66a64e9a'::uuid then
    raise exception 'Owner account is immutable';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('bozorcha_staff_caps'));
  select role into v_existing from public.staff_members where user_id=p_user_id;

  if p_action='assign' then
    if not exists(select 1 from auth.users where id=p_user_id) then raise exception 'User account not found'; end if;
    if v_existing='owner' then raise exception 'Owner account is immutable'; end if;
    if p_role='admin' then
      select count(*) into v_count from public.staff_members where role='admin' and active=true;
      if v_count>=3 and v_existing is distinct from 'admin' then raise exception 'Maximum 3 active admins'; end if;
    else
      select count(*) into v_count from public.staff_members where role='moderator' and active=true;
      if v_count>=10 and v_existing is distinct from 'moderator' then raise exception 'Maximum 10 active moderators'; end if;
    end if;
    insert into public.staff_members(user_id,role,active,assigned_by)
    values(p_user_id,p_role,true,auth.uid())
    on conflict(user_id) do update
      set role=excluded.role,active=true,assigned_by=auth.uid(),updated_at=now();
  elsif p_action='suspend' then
    update public.staff_members set active=false,updated_at=now()
    where user_id=p_user_id and role=p_role and role <> 'owner';
    if not found then raise exception 'Staff member not found'; end if;
  else
    delete from public.staff_members where user_id=p_user_id and role=p_role and role <> 'owner';
    if not found then raise exception 'Staff member not found'; end if;
  end if;

  insert into public.staff_audit_events(actor_id,event_type,severity,target_user_id,summary,details)
  values(auth.uid(),'staff.'||p_action,'critical',p_user_id,'Owner changed staff access',
         jsonb_build_object('role',p_role,'action',p_action));
  return jsonb_build_object('ok',true,'user_id',p_user_id,'role',p_role,'action',p_action);
end;
$$;

create or replace function public.admin_manage_moderator(p_user_id uuid,p_action text)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare v_count integer; v_role text;
begin
  if not public.is_staff_role(array['owner','admin']) then raise exception 'Admin access required'; end if;
  if p_action not in ('assign','suspend','remove') or p_user_id is null
     or p_user_id='ee371d38-0fca-4a4a-aab0-8dbf66a64e9a'::uuid then
    raise exception 'Invalid moderator action';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('bozorcha_staff_caps'));
  select role into v_role from public.staff_members where user_id=p_user_id;

  if p_action='assign' then
    if not exists(select 1 from auth.users where id=p_user_id) then raise exception 'User account not found'; end if;
    if v_role in ('admin','owner') then raise exception 'Cannot change an Admin or Owner'; end if;
    select count(*) into v_count from public.staff_members where role='moderator' and active=true;
    if v_count>=10 and v_role is distinct from 'moderator' then raise exception 'Maximum 10 active moderators'; end if;
    insert into public.staff_members(user_id,role,active,assigned_by)
    values(p_user_id,'moderator',true,auth.uid())
    on conflict(user_id) do update
      set role='moderator',active=true,assigned_by=auth.uid(),updated_at=now();
  elsif p_action='suspend' then
    update public.staff_members set active=false,updated_at=now()
    where user_id=p_user_id and role='moderator';
    if not found then raise exception 'Moderator not found'; end if;
  else
    delete from public.staff_members where user_id=p_user_id and role='moderator';
    if not found then raise exception 'Moderator not found'; end if;
  end if;

  insert into public.staff_audit_events(actor_id,event_type,severity,target_user_id,summary,details)
  values(auth.uid(),'moderator.'||p_action,'medium',p_user_id,'Admin changed moderator access',
         jsonb_build_object('action',p_action));
  return jsonb_build_object('ok',true,'user_id',p_user_id,'action',p_action);
end;
$$;

create or replace function public.list_staff_members()
returns table(user_id uuid,role text,active boolean,created_at timestamptz)
language plpgsql stable security definer
set search_path = ''
as $$
begin
  if not public.is_staff_role(array['owner','admin']) then raise exception 'Staff list access denied'; end if;
  return query
    select sm.user_id,sm.role,sm.active,sm.created_at
    from public.staff_members sm
    order by case sm.role when 'owner' then 0 when 'admin' then 1 else 2 end,sm.created_at;
end;
$$;

create or replace function public.get_owner_dashboard_metrics()
returns jsonb
language plpgsql stable security definer
set search_path = ''
as $$
begin
  if not public.is_staff_role(array['owner','admin']) then raise exception 'Dashboard access denied'; end if;
  return jsonb_build_object(
    'stores',(select count(*) from public.stores),
    'pending_stores',(select count(*) from public.stores where status='pending'),
    'approved_stores',(select count(*) from public.stores where status='approved'),
    'products',(select count(*) from public.products),
    'orders',(select count(*) from public.orders),
    'admins',(select count(*) from public.staff_members where role='admin' and active=true),
    'moderators',(select count(*) from public.staff_members where role='moderator' and active=true)
  );
end;
$$;

-- Store publishing and status changes are Owner-only server-side operations.
alter table public.stores add column if not exists public_slug text;
create unique index if not exists stores_public_slug_unique
on public.stores(public_slug) where public_slug is not null;

create or replace function public.owner_set_store_status(p_store_id uuid,p_status text)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
begin
  if not public.is_bozorcha_owner_admin() then raise exception 'Owner only'; end if;
  if p_status not in ('pending','approved','rejected','inactive') then raise exception 'Invalid store status'; end if;
  update public.stores set status=p_status where id=p_store_id;
  if not found then raise exception 'Store not found'; end if;
  insert into public.staff_audit_events(actor_id,event_type,severity,summary,details)
  values(auth.uid(),'store.status.changed','critical','Owner changed store status',
         jsonb_build_object('store_id',p_store_id,'status',p_status));
  return jsonb_build_object('ok',true,'store_id',p_store_id,'status',p_status);
end;
$$;

create or replace function public.owner_publish_store(p_store_id uuid,p_slug text)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare v_slug text;
begin
  if not public.is_bozorcha_owner_admin() then raise exception 'Owner only'; end if;
  v_slug := lower(trim(coalesce(p_slug,'')));
  if v_slug !~ '^[a-z0-9][a-z0-9-]{1,68}[a-z0-9]$' then raise exception 'Invalid store slug'; end if;
  update public.stores set public_slug=v_slug,status='approved' where id=p_store_id;
  if not found then raise exception 'Store not found'; end if;
  insert into public.staff_audit_events(actor_id,event_type,severity,summary,details)
  values(auth.uid(),'store.published','critical','Owner published a store page',
         jsonb_build_object('store_id',p_store_id,'slug',v_slug));
  return jsonb_build_object('ok',true,'store_id',p_store_id,'public_slug',v_slug);
end;
$$;

-- RLS: staff can only read their own membership and notifications.
drop policy if exists staff_members_read_self on public.staff_members;
create policy staff_members_read_self on public.staff_members
for select to authenticated using (user_id=(select auth.uid()));
drop policy if exists staff_audit_read_privileged on public.staff_audit_events;
create policy staff_audit_read_privileged on public.staff_audit_events
for select to authenticated using (public.is_staff_role(array['owner','admin']));
drop policy if exists staff_notifications_read_self on public.staff_notifications;
create policy staff_notifications_read_self on public.staff_notifications
for select to authenticated using (recipient_id=(select auth.uid()));
drop policy if exists staff_notifications_update_self on public.staff_notifications;
create policy staff_notifications_update_self on public.staff_notifications
for update to authenticated using (recipient_id=(select auth.uid()))
with check (recipient_id=(select auth.uid()));

revoke all on public.staff_members,public.staff_audit_events,public.staff_notifications from anon,authenticated;
grant select on public.staff_members,public.staff_audit_events,public.staff_notifications to authenticated;
revoke all on function public.is_bozorcha_owner_admin() from public,anon;
revoke all on function public.is_admin() from public,anon;
revoke all on function public.current_staff_role() from public,anon;
revoke all on function public.is_staff_role(text[]) from public,anon;
revoke all on function public.notify_staff_for_audit() from public,anon,authenticated;
revoke all on function public.owner_manage_staff(uuid,text,text) from public,anon;
revoke all on function public.admin_manage_moderator(uuid,text) from public,anon;
revoke all on function public.list_staff_members() from public,anon;
revoke all on function public.get_owner_dashboard_metrics() from public,anon;
revoke all on function public.owner_set_store_status(uuid,text) from public,anon;
revoke all on function public.owner_publish_store(uuid,text) from public,anon;
grant execute on function public.is_bozorcha_owner_admin() to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.current_staff_role() to authenticated;
grant execute on function public.is_staff_role(text[]) to authenticated;
grant execute on function public.owner_manage_staff(uuid,text,text) to authenticated;
grant execute on function public.admin_manage_moderator(uuid,text) to authenticated;
grant execute on function public.list_staff_members() to authenticated;
grant execute on function public.get_owner_dashboard_metrics() to authenticated;
grant execute on function public.owner_set_store_status(uuid,text) to authenticated;
grant execute on function public.owner_publish_store(uuid,text) to authenticated;
