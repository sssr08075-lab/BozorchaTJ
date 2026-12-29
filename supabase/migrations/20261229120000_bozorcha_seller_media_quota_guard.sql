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
  v_day text;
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
  if not exists (
    select 1 from public.stores s
    where s.owner_id = auth.uid() and s.status = 'approved'
  ) then raise exception 'An approved store is required to upload media'; end if;

  v_area := v_folders[2];
  v_size := nullif(new.metadata->>'size', '')::bigint;
  v_mime := lower(coalesce(new.metadata->>'mimetype', ''));
  if v_size is null or v_size < 1 then raise exception 'File size metadata is required'; end if;

  if v_mime in ('image/jpeg', 'image/png', 'image/webp') then
    if v_size > 3 * 1024 * 1024 then raise exception 'Image limit is 3 MB'; end if;
  elsif v_mime in ('video/mp4', 'video/webm') then
    if v_size > 30 * 1024 * 1024 then raise exception 'Video limit is 30 MB'; end if;
  else raise exception 'Unsupported media type'; end if;

  perform pg_advisory_xact_lock(hashtextextended(v_user_id, 0));

  if v_area = 'stories' then
    if coalesce(array_length(v_folders, 1), 0) < 3 then
      raise exception 'Story path must include the local upload date';
    end if;
    v_day := to_char(timezone('Asia/Dushanbe', now())::date, 'YYYY-MM-DD');
    if v_folders[3] <> v_day then
      raise exception 'Story path date must match today in Tajikistan';
    end if;
    select count(*) into v_stories
    from storage.objects o
    where o.bucket_id = 'product-photos'
      and (storage.foldername(o.name))[1] = v_user_id
      and (storage.foldername(o.name))[2] = 'stories'
      and (storage.foldername(o.name))[3] = v_day;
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
    if v_mime like 'image/%' and v_images >= 280 then
      raise exception 'Seller image quota reached (280 images, including store logo)';
    end if;
    if v_mime like 'video/%' and v_videos >= 20 then
      raise exception 'Seller video quota reached (20 videos)';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists bozorcha_storage_quota_guard on storage.objects;
create trigger bozorcha_storage_quota_guard
before insert on storage.objects
for each row execute function public.enforce_bozorcha_storage_quota();

update storage.buckets
set file_size_limit = 31457280,
    allowed_mime_types = array['image/jpeg','image/png','image/webp','video/mp4','video/webm']
where id = 'product-photos';

create or replace function public.get_seller_media_usage()
returns jsonb
language plpgsql
security definer
set search_path = public, storage, pg_temp
as $$
declare
  v_user_id text;
  v_day text;
  v_images integer;
  v_videos integer;
  v_stories integer;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  v_user_id := auth.uid()::text;
  if not exists (select 1 from public.stores s where s.owner_id = auth.uid()) then
    raise exception 'Seller store not found';
  end if;
  v_day := to_char(timezone('Asia/Dushanbe', now())::date, 'YYYY-MM-DD');
  select
    count(*) filter (where lower(coalesce(o.metadata->>'mimetype','')) like 'image/%')::integer,
    count(*) filter (where lower(coalesce(o.metadata->>'mimetype','')) like 'video/%')::integer
  into v_images, v_videos
  from storage.objects o
  where o.bucket_id = 'product-photos'
    and (storage.foldername(o.name))[1] = v_user_id
    and coalesce((storage.foldername(o.name))[2], '') <> 'stories';
  select count(*)::integer into v_stories
  from storage.objects o
  where o.bucket_id = 'product-photos'
    and (storage.foldername(o.name))[1] = v_user_id
    and (storage.foldername(o.name))[2] = 'stories'
    and (storage.foldername(o.name))[3] = v_day;
  return jsonb_build_object(
    'images_used', coalesce(v_images,0), 'images_limit', 280,
    'videos_used', coalesce(v_videos,0), 'videos_limit', 20,
    'stories_today', coalesce(v_stories,0), 'stories_daily_limit', 5,
    'timezone', 'Asia/Dushanbe'
  );
end;
$$;

revoke all on function public.get_seller_media_usage() from public, anon;
grant execute on function public.get_seller_media_usage() to authenticated;
