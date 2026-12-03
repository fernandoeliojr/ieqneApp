-- =====================================================================
-- SUPABASE SCHEMA FOR CHURCH APP & ADMIN PANEL
-- Execute this script in your Supabase project SQL Editor
-- =====================================================================

-- 1. Create tables
create table if not exists public.events (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  date date not null,
  time text not null,
  location text not null,
  description text default '',
  image_url text default '',
  "group" text default 'Todos',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.attendees (
  id uuid default gen_random_uuid() primary key,
  event_id uuid references public.events(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  attending boolean not null default true,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(event_id, user_id)
);

create table if not exists public.event_photos (
  id uuid default gen_random_uuid() primary key,
  event_id uuid references public.events(id) on delete cascade not null,
  image_url text not null,
  caption text default '',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Enable Row Level Security (RLS)
alter table public.events enable row level security;
alter table public.attendees enable row level security;
alter table public.event_photos enable row level security;

-- 3. Create RLS Policies for Tables
-- Events: everyone can read, authenticated users can insert/update/delete
create policy "Enable read access for all users" on public.events for select using (true);
create policy "Enable all access for authenticated users on events" on public.events for all using (auth.role() = 'authenticated');

-- Attendees: everyone can read summaries, users can manage their own attendance
create policy "Enable read access for attendees" on public.attendees for select using (true);
create policy "Enable insert for users on attendees" on public.attendees for insert with check (auth.uid() = user_id);
create policy "Enable update for users on attendees" on public.attendees for update using (auth.uid() = user_id);
create policy "Enable delete for users on attendees" on public.attendees for delete using (auth.uid() = user_id);

-- Event Photos: everyone can read, authenticated users can insert/delete
create policy "Enable read access for event_photos" on public.event_photos for select using (true);
create policy "Enable all access for authenticated users on event_photos" on public.event_photos for all using (auth.role() = 'authenticated');

-- 4. Storage Policies for `event-photos` bucket
-- (Ensure you created the bucket named 'event-photos' in Supabase Storage as Public)
create policy "Public Access to Event Photos"
  on storage.objects for select
  using ( bucket_id = 'event-photos' );

create policy "Authenticated Upload to Event Photos"
  on storage.objects for insert
  with check ( bucket_id = 'event-photos' and auth.role() = 'authenticated' );

create policy "Authenticated Update Event Photos"
  on storage.objects for update
  using ( bucket_id = 'event-photos' and auth.role() = 'authenticated' );

create policy "Authenticated Delete Event Photos"
  on storage.objects for delete
  using ( bucket_id = 'event-photos' and auth.role() = 'authenticated' );
