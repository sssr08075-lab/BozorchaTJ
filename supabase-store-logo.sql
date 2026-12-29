-- BOZORCHA TJ: seller store logo
-- Run once in Supabase Dashboard > SQL Editor.
alter table public.stores add column if not exists logo_url text;
