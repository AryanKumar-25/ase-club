-- Run this once in the Supabase SQL editor.
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  department text not null,
  year smallint not null check (year between 1 and 5),
  domain_preference text not null,
  second_preference text,
  message text check (message is null or char_length(message) <= 1000)
);

alter table public.applications enable row level security;

-- Visitors may submit an application but never read, edit or delete any.
drop policy if exists "anyone can apply" on public.applications;
create policy "anyone can apply" on public.applications
  for insert to anon with check (true);

-- Committee members read applications from the Supabase dashboard (service role bypasses RLS).

