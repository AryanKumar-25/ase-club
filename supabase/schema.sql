-- Run this in the Supabase SQL editor when using Supabase as the production backend.
-- The Next.js server uses SUPABASE_SERVICE_ROLE_KEY for admin writes and reads on private tables.

-- 1. Site settings (singleton row id = 'default')
create table if not exists public.site_settings (
  id text primary key default 'default',
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2. Domains
create table if not exists public.domains (
  slug text primary key,
  name text not null,
  description text not null,
  focus text not null,
  sort_order integer not null default 0
);

-- 3. Team members & faculty
create table if not exists public.people (
  id text primary key,
  name text not null,
  department text,
  year smallint,
  roles jsonb not null default '[]'::jsonb,
  designation text,
  photo text,
  bio text,
  links jsonb,
  sort_order integer not null default 0
);

-- 4. Events
create table if not exists public.events (
  id text primary key,
  title text not null,
  type text not null,
  date text,
  end_date text,
  venue text,
  description text not null,
  key_activities jsonb,
  outcome text,
  organisers text,
  participants text,
  registration_url text,
  report_url text,
  photos_url text,
  image text,
  placeholder boolean not null default false,
  sort_order integer not null default 0
);

-- 5. Event / I-SOLVE winners
create table if not exists public.event_winners (
  id text primary key,
  event_id text not null default 'i-solve',
  position text not null,
  team text not null,
  members jsonb not null default '[]'::jsonb,
  project text,
  sort_order integer not null default 0
);

-- 6. Club & member achievements
create table if not exists public.achievements (
  id text primary key,
  title text not null,
  description text not null,
  date text,
  category text,
  members jsonb,
  link text,
  image text
);

-- 7. Gallery albums & photos
create table if not exists public.gallery_albums (
  name text primary key,
  sort_order integer not null default 0
);

create table if not exists public.gallery_photos (
  id text primary key,
  src text not null,
  caption text,
  album text not null,
  credit text,
  created_at timestamptz not null default now()
);

-- 8. Join applications
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  department text not null,
  year smallint not null check (year between 1 and 5),
  domain_preference text not null,
  second_preference text,
  message text check (message is null or char_length(message) <= 1000),
  status text not null default 'pending' check (status in ('pending', 'shortlisted', 'accepted', 'rejected')),
  notes text
);

-- 9. Admin config (stores salted password hash if ADMIN_PASSWORD env var is not set)
create table if not exists public.admin_config (
  id text primary key default 'default',
  password_hash text,
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security on all tables
alter table public.site_settings enable row level security;
alter table public.domains enable row level security;
alter table public.people enable row level security;
alter table public.events enable row level security;
alter table public.event_winners enable row level security;
alter table public.achievements enable row level security;
alter table public.gallery_albums enable row level security;
alter table public.gallery_photos enable row level security;
alter table public.applications enable row level security;
alter table public.admin_config enable row level security;

-- Public read policies for public website content
drop policy if exists "public read site_settings" on public.site_settings;
create policy "public read site_settings" on public.site_settings for select to anon, authenticated using (true);

drop policy if exists "public read domains" on public.domains;
create policy "public read domains" on public.domains for select to anon, authenticated using (true);

drop policy if exists "public read people" on public.people;
create policy "public read people" on public.people for select to anon, authenticated using (true);

drop policy if exists "public read events" on public.events;
create policy "public read events" on public.events for select to anon, authenticated using (true);

drop policy if exists "public read event_winners" on public.event_winners;
create policy "public read event_winners" on public.event_winners for select to anon, authenticated using (true);

drop policy if exists "public read achievements" on public.achievements;
create policy "public read achievements" on public.achievements for select to anon, authenticated using (true);

drop policy if exists "public read gallery_albums" on public.gallery_albums;
create policy "public read gallery_albums" on public.gallery_albums for select to anon, authenticated using (true);

drop policy if exists "public read gallery_photos" on public.gallery_photos;
create policy "public read gallery_photos" on public.gallery_photos for select to anon, authenticated using (true);

-- Visitors may submit an application, never read/edit/delete
drop policy if exists "anyone can apply" on public.applications;
create policy "anyone can apply" on public.applications for insert to anon, authenticated with check (true);

-- Public storage bucket for uploaded team photos, event banners, and gallery images
insert into storage.buckets (id, name, public)
values ('ase-media', 'ase-media', true)
on conflict (id) do nothing;

drop policy if exists "public read ase-media" on storage.objects;
create policy "public read ase-media" on storage.objects
  for select to anon, authenticated using (bucket_id = 'ase-media');
