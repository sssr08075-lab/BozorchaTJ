-- Allow Owner/Admin to manage staff by email without exposing Auth credentials.
drop function if exists public.list_staff_members();
create function public.list_staff_members()
returns table(user_id uuid,email text,role text,active boolean,created_at timestamptz)
language plpgsql stable security definer
set search_path = ''
as $staff$
begin
  if public.is_bozorcha_owner_admin() then
    return query select sm.user_id,u.email::text,sm.role,sm.active,sm.created_at
    from public.staff_members sm join auth.users u on u.id=sm.user_id
    order by case sm.role when 'owner' then 0 when 'admin' then 1 else 2 end,sm.created_at;
  elsif public.is_staff_role(array['admin']) then
    return query select sm.user_id,u.email::text,sm.role,sm.active,sm.created_at
    from public.staff_members sm join auth.users u on u.id=sm.user_id
    where sm.role='moderator' or sm.user_id=(select auth.uid()) order by sm.created_at;
  else
    raise exception 'Staff list access denied';
  end if;
end;
$staff$;

create or replace function public.owner_manage_staff_by_email(p_email text,p_role text,p_action text)
returns jsonb language plpgsql security definer set search_path=''
as $owner_email$
declare v_user_id uuid;
begin
  if not public.is_bozorcha_owner_admin() then raise exception 'Owner only'; end if;
  if p_email is null or length(trim(p_email)) < 5 then raise exception 'Valid email required'; end if;
  select u.id into v_user_id from auth.users u
  where lower(u.email)=lower(trim(p_email)) order by u.created_at desc limit 1;
  if v_user_id is null then raise exception 'User account not found. Ask the person to register first.'; end if;
  return public.owner_manage_staff(v_user_id,p_role,p_action);
end;
$owner_email$;

create or replace function public.admin_manage_moderator_by_email(p_email text,p_action text)
returns jsonb language plpgsql security definer set search_path=''
as $admin_email$
declare v_user_id uuid;
begin
  if not public.is_staff_role(array['owner','admin']) then raise exception 'Admin access required'; end if;
  if p_email is null or length(trim(p_email)) < 5 then raise exception 'Valid email required'; end if;
  select u.id into v_user_id from auth.users u
  where lower(u.email)=lower(trim(p_email)) order by u.created_at desc limit 1;
  if v_user_id is null then raise exception 'User account not found. Ask the person to register first.'; end if;
  return public.admin_manage_moderator(v_user_id,p_action);
end;
$admin_email$;

revoke all on function public.owner_manage_staff_by_email(text,text,text) from public,anon;
revoke all on function public.admin_manage_moderator_by_email(text,text) from public,anon;
grant execute on function public.owner_manage_staff_by_email(text,text,text) to authenticated;
grant execute on function public.admin_manage_moderator_by_email(text,text) to authenticated;
