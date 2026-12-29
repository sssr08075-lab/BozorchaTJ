-- BOZORCHA TJ staff roles and secure owner dashboard
-- Owner identity is seeded from the existing protected public.admins owner record.
-- No plaintext passwords, auth secrets, or service-role keys are stored here.

create table if not exists public.staff_members (
  user_id uuid primary key references auth.users(id) on delete restrict,
  role text not null check (role in ('owner','admin','moderator')),
  active boolean not null default true,
  assigned_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.staff_members enable row level security;
insert into public.staff_members(user_id,role,active)
select user_id,'owner',true from public.admins
on conflict (user_id) do update set role='owner',active=true,updated_at=now();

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

create or replace function public.current_staff_role()
returns text language sql stable security definer set search_path=''
as $$ select sm.role from public.staff_members sm where sm.user_id=(select auth.uid()) and sm.active=true limit 1; $$;

create or replace function public.is_staff_role(p_roles text[])
returns boolean language sql stable security definer set search_path=''
as $$ select exists(select 1 from public.staff_members sm where sm.user_id=(select auth.uid()) and sm.active=true and sm.role=any(p_roles)); $$;

create or replace function public.notify_staff_for_audit()
returns trigger language plpgsql security definer set search_path=''
as $$
begin
 if new.severity='critical' then
  insert into public.staff_notifications(recipient_id,event_id)
  select user_id,new.id from public.staff_members where active=true and role in ('owner','admin') on conflict do nothing;
 elsif new.severity='medium' then
  insert into public.staff_notifications(recipient_id,event_id)
  select user_id,new.id from public.staff_members where active=true and role='admin' on conflict do nothing;
  if not found then
   insert into public.staff_notifications(recipient_id,event_id)
   select user_id,new.id from public.staff_members where active=true and role='owner' on conflict do nothing;
  end if;
 else
  insert into public.staff_notifications(recipient_id,event_id)
  select user_id,new.id from public.staff_members where active=true and role in ('moderator','admin') on conflict do nothing;
 end if;
 return new;
end; $$;
drop trigger if exists staff_audit_notify on public.staff_audit_events;
create trigger staff_audit_notify after insert on public.staff_audit_events for each row execute function public.notify_staff_for_audit();

create or replace function public.record_staff_event(p_event_type text,p_severity text,p_summary text,p_target_user_id uuid default null,p_details jsonb default '{}'::jsonb)
returns bigint language plpgsql security definer set search_path=''
as $$
declare v_id bigint;
begin
 if not public.is_staff_role(array['owner','admin','moderator']) then raise exception 'Staff access required'; end if;
 if p_severity not in ('critical','medium','low') then raise exception 'Invalid severity'; end if;
 insert into public.staff_audit_events(actor_id,event_type,severity,target_user_id,summary,details)
 values(auth.uid(),left(coalesce(p_event_type,'event'),100),p_severity,p_target_user_id,left(coalesce(p_summary,'Staff event'),500),coalesce(p_details,'{}'::jsonb))
 returning id into v_id;
 return v_id;
end; $$;

create or replace function public.owner_manage_staff(p_user_id uuid,p_role text,p_action text)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare v_count integer; v_existing text;
begin
 if not public.is_bozorcha_owner_admin() then raise exception 'Owner only'; end if;
 if p_role not in ('admin','moderator') or p_action not in ('assign','suspend','remove') then raise exception 'Invalid staff action'; end if;
 if p_user_id is null or p_user_id=auth.uid() then raise exception 'Invalid target user'; end if;
 perform pg_advisory_xact_lock(hashtext('bozorcha_staff_caps'));
 select role into v_existing from public.staff_members where user_id=p_user_id;
 if p_action='assign' then
  if not exists(select 1 from auth.users where id=p_user_id) then raise exception 'User account not found'; end if;
  if p_role='admin' then
   select count(*) into v_count from public.staff_members where role='admin' and active=true;
   if v_count>=3 and v_existing is distinct from 'admin' then raise exception 'Maximum 3 active admins'; end if;
  else
   select count(*) into v_count from public.staff_members where role='moderator' and active=true;
   if v_count>=10 and v_existing is distinct from 'moderator' then raise exception 'Maximum 10 active moderators'; end if;
  end if;
  insert into public.staff_members(user_id,role,active,assigned_by) values(p_user_id,p_role,true,auth.uid())
  on conflict(user_id) do update set role=excluded.role,active=true,assigned_by=auth.uid(),updated_at=now();
 elsif p_action='suspend' then
  if v_existing is null or v_existing='owner' then raise exception 'Cannot suspend this account'; end if;
  update public.staff_members set active=false,updated_at=now() where user_id=p_user_id and role=p_role;
  if not found then raise exception 'Staff member not found'; end if;
 else
  if v_existing is null or v_existing='owner' then raise exception 'Cannot remove this account'; end if;
  delete from public.staff_members where user_id=p_user_id and role=p_role;
  if not found then raise exception 'Staff member not found'; end if;
 end if;
 insert into public.staff_audit_events(actor_id,event_type,severity,target_user_id,summary,details)
 values(auth.uid(),'staff.'||p_action,'critical',p_user_id,'Owner changed staff access',jsonb_build_object('role',p_role,'action',p_action));
 return jsonb_build_object('ok',true,'user_id',p_user_id,'role',p_role,'action',p_action);
end; $$;

create or replace function public.admin_manage_moderator(p_user_id uuid,p_action text)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare v_count integer; v_role text;
begin
 if not public.is_staff_role(array['owner','admin']) then raise exception 'Admin access required'; end if;
 if p_action not in ('assign','suspend','remove') or p_user_id is null or p_user_id=auth.uid() then raise exception 'Invalid moderator action'; end if;
 perform pg_advisory_xact_lock(hashtext('bozorcha_staff_caps'));
 select role into v_role from public.staff_members where user_id=p_user_id;
 if p_action='assign' then
  if not exists(select 1 from auth.users where id=p_user_id) then raise exception 'User account not found'; end if;
  if v_role in ('admin','owner') then raise exception 'Cannot change an Admin or Owner'; end if;
  select count(*) into v_count from public.staff_members where role='moderator' and active=true;
  if v_count>=10 and v_role is distinct from 'moderator' then raise exception 'Maximum 10 active moderators'; end if;
  insert into public.staff_members(user_id,role,active,assigned_by) values(p_user_id,'moderator',true,auth.uid())
  on conflict(user_id) do update set role='moderator',active=true,assigned_by=auth.uid(),updated_at=now();
 elsif p_action='suspend' then
  update public.staff_members set active=false,updated_at=now() where user_id=p_user_id and role='moderator';
  if not found then raise exception 'Moderator not found'; end if;
 else
  delete from public.staff_members where user_id=p_user_id and role='moderator';
  if not found then raise exception 'Moderator not found'; end if;
 end if;
 insert into public.staff_audit_events(actor_id,event_type,severity,target_user_id,summary,details)
 values(auth.uid(),'moderator.'||p_action,'medium',p_user_id,'Admin changed moderator access',jsonb_build_object('action',p_action));
 return jsonb_build_object('ok',true,'user_id',p_user_id,'action',p_action);
end; $$;

create or replace function public.list_staff_members()
returns table(user_id uuid,role text,active boolean,created_at timestamptz)
language plpgsql stable security definer set search_path=''
as $$
begin
 if not public.is_staff_role(array['owner','admin']) then raise exception 'Staff list access denied'; end if;
 return query select sm.user_id,sm.role,sm.active,sm.created_at from public.staff_members sm
 order by case sm.role when 'owner' then 0 when 'admin' then 1 else 2 end,sm.created_at;
end; $$;

create or replace function public.get_owner_dashboard_metrics()
returns jsonb language plpgsql stable security definer set search_path=''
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
end; $$;

create policy staff_members_read_self on public.staff_members for select to authenticated using (user_id=(select auth.uid()));
create policy staff_audit_read_privileged on public.staff_audit_events for select to authenticated using (public.is_staff_role(array['owner','admin']));
create policy staff_notifications_read_self on public.staff_notifications for select to authenticated using (recipient_id=(select auth.uid()));
create policy staff_notifications_update_self on public.staff_notifications for update to authenticated using (recipient_id=(select auth.uid())) with check (recipient_id=(select auth.uid()));

revoke all on public.staff_members,public.staff_audit_events,public.staff_notifications from anon,authenticated;
grant select on public.staff_members,public.staff_audit_events,public.staff_notifications to authenticated;
revoke all on function public.current_staff_role() from public,anon;
revoke all on function public.is_staff_role(text[]) from public,anon;
revoke all on function public.notify_staff_for_audit() from public,anon,authenticated;
revoke all on function public.record_staff_event(text,text,text,uuid,jsonb) from public,anon;
revoke all on function public.owner_manage_staff(uuid,text,text) from public,anon;
revoke all on function public.admin_manage_moderator(uuid,text) from public,anon;
revoke all on function public.list_staff_members() from public,anon;
revoke all on function public.get_owner_dashboard_metrics() from public,anon;
grant execute on function public.current_staff_role() to authenticated;
grant execute on function public.is_staff_role(text[]) to authenticated;
grant execute on function public.record_staff_event(text,text,text,uuid,jsonb) to authenticated;
grant execute on function public.owner_manage_staff(uuid,text,text) to authenticated;
grant execute on function public.admin_manage_moderator(uuid,text) to authenticated;
grant execute on function public.list_staff_members() to authenticated;
grant execute on function public.get_owner_dashboard_metrics() to authenticated;
