-- Public, read-only Stories feed. Storage policy still hides expired/deleted story objects.
create or replace function public.list_public_bozorcha_stories(p_store_id uuid default null)
returns table (
  story_id uuid,
  store_id uuid,
  store_name text,
  public_slug text,
  logo_url text,
  storage_path text,
  mime_type text,
  uploaded_at timestamptz,
  expires_at timestamptz
)
language sql
stable
security definer
set search_path = public, storage, pg_temp
as $$
  select
    s.id,
    st.id,
    st.name,
    st.public_slug,
    st.logo_url,
    s.storage_path,
    coalesce(o.metadata->>'mimetype', 'image/webp'),
    s.uploaded_at,
    s.expires_at
  from public.seller_story_uploads s
  join public.stores st on st.owner_id = s.owner_id
  join storage.objects o
    on o.bucket_id = 'product-photos'
   and o.name = s.storage_path
  where st.status = 'approved'
    and s.deleted_at is null
    and s.expires_at > now()
    and (p_store_id is null or st.id = p_store_id)
  order by s.uploaded_at desc
  limit 80;
$$;

revoke all on function public.list_public_bozorcha_stories(uuid) from public;
grant execute on function public.list_public_bozorcha_stories(uuid) to anon, authenticated;
