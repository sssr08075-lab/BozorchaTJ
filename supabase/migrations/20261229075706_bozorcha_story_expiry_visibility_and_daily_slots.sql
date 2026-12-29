create table if not exists public.seller_story_uploads (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null unique,
  uploaded_on date not null,
  uploaded_at timestamptz not null default now(),
  expires_at timestamptz not null,
  deleted_at timestamptz
);

create index if not exists seller_story_uploads_owner_day_idx
  on public.seller_story_uploads(owner_id, uploaded_on);

alter table public.seller_story_uploads enable row level security;
revoke all on public.seller_story_uploads from anon, authenticated;
grant select on public.seller_story_uploads to authenticated;

drop policy if exists seller_story_uploads_owner_read on public.seller_story_uploads;
create policy seller_story_uploads_owner_read
on public.seller_story_uploads for select to authenticated
using (owner_id = auth.uid());

create or replace function public.is_bozorcha_story_visible(p_path text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.seller_story_uploads s
    where s.storage_path = p_path
      and s.expires_at > now()
      and s.deleted_at is null
  );
$$;
revoke all on function public.is_bozorcha_story_visible(text) from public;
grant execute on function public.is_bozorcha_story_visible(text) to anon, authenticated;

create or replace function public.register_bozorcha_story_upload()
returns trigger
language plpgsql
security definer
set search_path = public, storage, pg_temp
as $$
declare
  v_folders text[];
  v_owner uuid;
  v_day date;
begin
  if new.bucket_id <> 'product-photos' then return new; end if;
  v_folders := storage.foldername(new.name);
  if coalesce(v_folders[2], '') <> 'stories' then return new; end if;
  v_owner := nullif(v_folders[1], '')::uuid;
  v_day := timezone('Asia/Dushanbe', now())::date;
  insert into public.seller_story_uploads(owner_id, storage_path, uploaded_on, expires_at)
  values (v_owner, new.name, v_day, now() + interval '24 hours')
  on conflict (storage_path) do nothing;
  return new;
end;
$$;

drop trigger if exists bozorcha_story_upload_register on storage.objects;
create trigger bozorcha_story_upload_register
after insert on storage.objects
for each row execute function public.register_bozorcha_story_upload();

create or replace function public.mark_bozorcha_story_deleted()
returns trigger
language plpgsql
security definer
set search_path = public, storage, pg_temp
as $$
begin
  if old.bucket_id = 'product-photos' and coalesce((storage.foldername(old.name))[2], '') = 'stories' then
    update public.seller_story_uploads
    set deleted_at = coalesce(deleted_at, now())
    where storage_path = old.name;
  end if;
  return old;
end;
$$;

drop trigger if exists bozorcha_story_delete_mark on storage.objects;
create trigger bozorcha_story_delete_mark
after delete on storage.objects
for each row execute function public.mark_bozorcha_story_deleted();

create or replace function public.enforce_bozorcha_storage_quota()
returns trigger
language plpgsql
security definer
set search_path = public, storage, pg_temp
as $$
declare
  v_user_id text;
  v_folders text[];
  v_area text;
  v_day date;
  v_size bigint;
  v_mime text;
  v_images integer;
  v_videos integer;
  v_stories integer;
begin
  if new.bucket_id <> 'product-photos' then return new; end if;
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  v_user_id := auth.uid()::text;
  v_folders := storage.foldername(new.name);
  if coalesce(array_length(v_folders, 1), 0) < 2 or v_folders[1] <> v_user_id then
    raise exception 'Invalid seller media path';
  end if;
  if not exists (select 1 from public.stores s where s.owner_id = auth.uid() and s.status = 'approved') then
    raise exception 'An approved store is required to upload media';
  end if;
  v_area := v_folders[2];
  v_size := nullif(new.metadata->>'size', '')::bigint;
  v_mime := lower(coalesce(new.metadata->>'mimetype', ''));
  if v_size is null or v_size < 1 then raise exception 'File size metadata is required'; end if;
  if v_mime in ('image/jpeg','image/png','image/webp') then
    if v_size > 3 * 1024 * 1024 then raise exception 'Image limit is 3 MB'; end if;
  elsif v_mime in ('video/mp4','video/webm') then
    if v_size > 30 * 1024 * 1024 then raise exception 'Video limit is 30 MB'; end if;
  else raise exception 'Unsupported media type'; end if;

  perform pg_advisory_xact_lock(hashtextextended(v_user_id, 0));
  if v_area = 'stories' then
    if coalesce(array_length(v_folders, 1), 0) < 3 then raise exception 'Story path must include the local upload date'; end if;
    v_day := timezone('Asia/Dushanbe', now())::date;
    if v_folders[3] <> to_char(v_day, 'YYYY-MM-DD') then
      raise exception 'Story path date must match today in Tajikistan';
    end if;
    select count(*)::integer into v_stories
    from public.seller_story_uploads s
    where s.owner_id = auth.uid() and s.uploaded_on = v_day;
    if v_stories >= 5 then raise exception 'Daily story limit reached (5 uploads)'; end if;
  else
    select
      count(*) filter (where lower(coalesce(o.metadata->>'mimetype','')) like 'image/%')::integer,
      count(*) filter (where lower(coalesce(o.metadata->>'mimetype','')) like 'video/%')::integer
    into v_images, v_videos
    from storage.objects o
    where o.bucket_id = 'product-photos'
      and (storage.foldername(o.name))[1] = v_user_id
      and coalesce((storage.foldername(o.name))[2], '') <> 'stories';
    if v_mime like 'image/%' and v_images >= 280 then raise exception 'Seller image quota reached (280 images, including store logo)'; end if;
    if v_mime like 'video/%' and v_videos >= 20 then raise exception 'Seller video quota reached (20 videos)'; end if;
  end if;
  return new;
end;
$$;

create or replace function public.get_seller_media_usage()
returns jsonb
language plpgsql
security definer
set search_path = public, storage, pg_temp
as $$
declare
  v_user_id text;
  v_day date;
  v_images integer;
  v_videos integer;
  v_stories integer;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  v_user_id := auth.uid()::text;
  if not exists (select 1 from public.stores s where s.owner_id = auth.uid()) then raise exception 'Seller store not found'; end if;
  v_day := timezone('Asia/Dushanbe', now())::date;
  select
    count(*) filter (where lower(coalesce(o.metadata->>'mimetype','')) like 'image/%')::integer,
    count(*) filter (where lower(coalesce(o.metadata->>'mimetype','')) like 'video/%')::integer
  into v_images, v_videos
  from storage.objects o
  where o.bucket_id = 'product-photos'
    and (storage.foldername(o.name))[1] = v_user_id
    and coalesce((storage.foldername(o.name))[2], '') <> 'stories';
  select count(*)::integer into v_stories
  from public.seller_story_uploads s
  where s.owner_id = auth.uid() and s.uploaded_on = v_day;
  return jsonb_build_object(
    'images_used', coalesce(v_images,0), 'images_limit', 280,
    'videos_used', coalesce(v_videos,0), 'videos_limit', 20,
    'stories_today', coalesce(v_stories,0), 'stories_daily_limit', 5,
    'timezone', 'Asia/Dushanbe'
  );
end;
$$;

drop policy if exists photos_public_read on storage.objects;
create policy photos_public_read
on storage.objects for select
using (
  bucket_id = 'product-photos'
  and (
    coalesce((storage.foldername(name))[2], '') <> 'stories'
    or public.is_bozorcha_story_visible(name)
  )
);
