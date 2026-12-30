-- Consolidate applicant and Owner visibility into one SELECT policy.
drop policy if exists seller_applications_applicant_read on public.seller_applications;
drop policy if exists seller_applications_owner_read on public.seller_applications;
drop policy if exists seller_applications_read_access on public.seller_applications;
create policy seller_applications_read_access on public.seller_applications
for select to authenticated
using (
  user_id = (select auth.uid())
  or public.is_bozorcha_owner_admin()
);

create index if not exists seller_applications_reviewed_by_idx
on public.seller_applications(reviewed_by);
