-- Limit dashboard visibility by staff role and route notifications by severity.
create or replace function public.list_staff_members()
returns table(user_id uuid,role text,active boolean,created_at timestamptz)
language plpgsql stable security definer
set search_path = ''
as $staff$
begin
  if public.is_bozorcha_owner_admin() then
    return query select sm.user_id,sm.role,sm.active,sm.created_at from public.staff_members sm
    order by case sm.role when 'owner' then 0 when 'admin' then 1 else 2 end,sm.created_at;
  elsif public.is_staff_role(array['admin']) then
    return query select sm.user_id,sm.role,sm.active,sm.created_at from public.staff_members sm
    where sm.role='moderator' or sm.user_id=(select auth.uid()) order by sm.created_at;
  else
    raise exception 'Staff list access denied';
  end if;
end;
$staff$;

create or replace function public.list_staff_audit_events()
returns table(id bigint,actor_id uuid,event_type text,severity text,target_user_id uuid,summary text,created_at timestamptz)
language plpgsql stable security definer
set search_path = ''
as $audit$
begin
  if public.is_bozorcha_owner_admin() then
    return query select e.id,e.actor_id,e.event_type,e.severity,e.target_user_id,e.summary,e.created_at
    from public.staff_audit_events e order by e.created_at desc limit 50;
  elsif public.is_staff_role(array['admin']) then
    return query select e.id,e.actor_id,e.event_type,e.severity,e.target_user_id,e.summary,e.created_at
    from public.staff_audit_events e where e.severity in ('medium','low')
    order by e.created_at desc limit 50;
  elsif public.is_staff_role(array['moderator']) then
    return query select e.id,e.actor_id,e.event_type,e.severity,e.target_user_id,e.summary,e.created_at
    from public.staff_audit_events e where e.severity='low'
    order by e.created_at desc limit 50;
  else
    raise exception 'Audit access denied';
  end if;
end;
$audit$;

drop policy if exists staff_audit_read_privileged on public.staff_audit_events;
create policy staff_audit_read_privileged on public.staff_audit_events
for select to authenticated
using (
  public.is_bozorcha_owner_admin()
  or (public.is_staff_role(array['admin']) and severity in ('medium','low'))
  or (public.is_staff_role(array['moderator']) and severity='low')
);

create or replace function public.notify_staff_for_audit()
returns trigger language plpgsql security definer set search_path=''
as $notify$
begin
  if new.severity='critical' then
    insert into public.staff_notifications(recipient_id,event_id)
    select user_id,new.id from public.staff_members where active=true and role='owner' on conflict do nothing;
  elsif new.severity='medium' then
    insert into public.staff_notifications(recipient_id,event_id)
    select user_id,new.id from public.staff_members where active=true and role='admin' on conflict do nothing;
  else
    insert into public.staff_notifications(recipient_id,event_id)
    select user_id,new.id from public.staff_members where active=true and role='moderator' on conflict do nothing;
  end if;
  return new;
end;
$notify$;
