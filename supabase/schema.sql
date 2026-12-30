-- ============================================================================
-- Sambit & Suprabha Wedding — Guest Photo Sharing Schema
-- Run this in Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Status enum
do $$
begin
  if not exists (select 1 from pg_type where typname = 'photo_status') then
    create type public.photo_status as enum ('pending', 'visible', 'hidden');
  end if;
end $$;

-- 2. Main table (photos remain in Google Drive; only ID & metadata stored)
create table if not exists public.guest_photos (
  id uuid primary key default gen_random_uuid(),
  drive_file_id text not null unique,
  sharer_name text not null check (char_length(trim(sharer_name)) between 1 and 80),
  status public.photo_status not null default 'pending',
  created_at timestamptz not null default now()
);

create index if not exists idx_guest_photos_status_created
  on public.guest_photos (status, created_at desc);

-- 3. Row Level Security (RLS)
alter table public.guest_photos enable row level security;

-- Drop existing policies if re-running
drop policy if exists "Public can view approved photos" on public.guest_photos;
drop policy if exists "Admins can view all photos" on public.guest_photos;
drop policy if exists "Admins can update photos" on public.guest_photos;
drop policy if exists "Admins can delete photos" on public.guest_photos;

-- Guests (anon) can ONLY read photos explicitly marked 'visible'
create policy "Public can view approved photos"
  on public.guest_photos
  for select
  to anon
  using (status = 'visible');

-- Authenticated admin user(s) can view, update status, and delete all photos
-- NOTE: Keep public sign-ups DISABLED in Supabase Auth -> Providers -> Email
-- so only the admin account(s) you create can authenticate.
create policy "Admins can view all photos"
  on public.guest_photos
  for select
  to authenticated
  using (true);

create policy "Admins can update photos"
  on public.guest_photos
  for update
  to authenticated
  using (true)
  with check (true);

create policy "Admins can delete photos"
  on public.guest_photos
  for delete
  to authenticated
  using (true);

-- Inserts are performed exclusively by the `submit-drive-photos` Edge Function
-- using the server-side SUPABASE_SERVICE_ROLE_KEY.
