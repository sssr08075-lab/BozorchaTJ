-- Add private profile fields without replacing existing profile data/schema.
alter table public.profiles
  add column if not exists first_name text not null default '',
  add column if not exists last_name text not null default '',
  add column if not exists work_phone text;

update public.profiles
set first_name = case when first_name = '' then split_part(trim(coalesce(full_name,'')), ' ', 1) else first_name end,
    last_name = case when last_name = '' then nullif(trim(regexp_replace(trim(coalesce(full_name,'')), '^\\S+\\s*', '')), '') else last_name end,
    work_phone = coalesce(work_phone, nullif(phone, ''))
where first_name = '' or last_name = '' or work_phone is null;

alter table public.profiles
  drop constraint if exists profiles_first_name_length,
  drop constraint if exists profiles_last_name_length,
  drop constraint if exists profiles_work_phone_length;
alter table public.profiles
  add constraint profiles_first_name_length check (char_length(first_name) <= 80),
  add constraint profiles_last_name_length check (char_length(last_name) <= 80),
  add constraint profiles_work_phone_length check (work_phone is null or char_length(work_phone) <= 30);

create or replace function public.set_bozorcha_updated_at()
returns trigger language plpgsql set search_path = public, pg_temp as $$
begin new.updated_at = now(); return new; end;
$$;
drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles
for each row execute function public.set_bozorcha_updated_at();

-- Applications are separate from public stores until the Owner approves them.
create table if not exists public.seller_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  first_name text not null,
  last_name text not null,
  organization_name text not null,
  organization_type text not null check (organization_type in ('shop','warehouse','store','stall','factory','workshop','other')),
  latitude double precision,
  longitude double precision,
  address_text text not null,
  building_photo_path text,
  whatsapp_phone text,
  telegram_contact text,
  status text not null default 'pending' check (status in ('pending','approved','rejected','needs_changes')),
  owner_note text,
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id),
  constraint seller_applications_name_length check (char_length(organization_name) between 2 and 120),
  constraint seller_applications_address_length check (char_length(address_text) between 3 and 500),
  constraint seller_applications_coords_pair check (
    (latitude is null and longitude is null)
    or (latitude between -90 and 90 and longitude between -180 and 180)
  )
);

create index if not exists seller_applications_user_submitted_idx
on public.seller_applications(user_id, submitted_at desc);
create index if not exists seller_applications_status_submitted_idx
on public.seller_applications(status, submitted_at desc);

alter table public.seller_applications enable row level security;
revoke all on public.seller_applications from anon, authenticated;
grant select, insert on public.seller_applications to authenticated;

drop policy if exists seller_applications_applicant_read on public.seller_applications;
create policy seller_applications_applicant_read on public.seller_applications
for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists seller_applications_applicant_submit on public.seller_applications;
create policy seller_applications_applicant_submit on public.seller_applications
for insert to authenticated with check (
  user_id = (select auth.uid())
  and status = 'pending'
  and owner_note is null
  and reviewed_at is null
  and reviewed_by is null
);

drop policy if exists seller_applications_owner_read on public.seller_applications;
create policy seller_applications_owner_read on public.seller_applications
for select to authenticated using (public.is_bozorcha_owner_admin());

create or replace function public.owner_review_seller_application(
  p_application_id uuid,
  p_status text,
  p_owner_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare v_owner uuid := auth.uid();
begin
  if v_owner is null or not public.is_bozorcha_owner_admin() then
    raise exception 'owner_only';
  end if;
  if p_status not in ('approved','rejected','needs_changes') then
    raise exception 'invalid_application_status';
  end if;
  if p_owner_note is not null and char_length(p_owner_note) > 1000 then
    raise exception 'owner_note_too_long';
  end if;
  update public.seller_applications
  set status = p_status,
      owner_note = nullif(trim(p_owner_note), ''),
      reviewed_at = now(),
      reviewed_by = v_owner
  where id = p_application_id;
  if not found then raise exception 'application_not_found'; end if;
  return jsonb_build_object('success', true, 'application_id', p_application_id, 'status', p_status);
end;
$$;

revoke all on function public.owner_review_seller_application(uuid,text,text) from public, anon;
grant execute on function public.owner_review_seller_application(uuid,text,text) to authenticated;

comment on table public.profiles is 'Private buyer profile data. Work phone is private and readable only by its owner.';
comment on table public.seller_applications is 'Private seller onboarding applications visible only to the applicant and primary Owner.';
