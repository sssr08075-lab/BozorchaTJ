-- Private seller application photos: never expose these documents through public URLs.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('seller-application-private', 'seller-application-private', false, 5242880,
        array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
set public = false,
    file_size_limit = 5242880,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists seller_application_photo_insert_own on storage.objects;
create policy seller_application_photo_insert_own
on storage.objects for insert to authenticated
with check (
  bucket_id = 'seller-application-private'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and (storage.foldername(name))[2] = 'applications'
);

drop policy if exists seller_application_photo_read_owner_or_applicant on storage.objects;
create policy seller_application_photo_read_owner_or_applicant
on storage.objects for select to authenticated
using (
  bucket_id = 'seller-application-private'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or public.is_bozorcha_owner_admin()
  )
);

drop policy if exists seller_application_photo_delete_own on storage.objects;
create policy seller_application_photo_delete_own
on storage.objects for delete to authenticated
using (
  bucket_id = 'seller-application-private'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
