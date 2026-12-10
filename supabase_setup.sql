-- Birthday Letter & Card — Supabase Setup
-- Run this SQL in your Supabase Project's SQL Editor.

-- 1. Create the wishes table
create table if not exists public.wishes (
  id text primary key,
  recipient_name text not null,
  sender_name text not null,
  message text not null,
  theme text not null default 'parchment',
  font text not null default 'playfair',
  letter_url text,
  letter_urls jsonb not null default '[]'::jsonb,
  letter_type text check (letter_type in ('pdf', 'image') or letter_type is null),
  stickers jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- Ensure font column exists for existing installations
alter table public.wishes add column if not exists font text default 'playfair';

-- Grant schema and table access for anon and authenticated roles
grant usage on schema public to anon, authenticated;
grant select, insert on table public.wishes to anon, authenticated;

-- Enable Row Level Security
alter table public.wishes enable row level security;

-- Open anon policies for creating and reading wishes by ID
drop policy if exists "Allow public read wishes" on public.wishes;
create policy "Allow public read wishes"
  on public.wishes
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow public insert wishes" on public.wishes;
create policy "Allow public insert wishes"
  on public.wishes
  for insert
  to anon, authenticated
  with check (true);

-- 2. Create the public 'letters' storage bucket
insert into storage.buckets (id, name, public)
values ('letters', 'letters', true)
on conflict (id) do update set public = true;

-- Storage RLS policies for the 'letters' bucket
drop policy if exists "Allow public read letters" on storage.objects;
create policy "Allow public read letters"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'letters');

drop policy if exists "Allow public upload letters" on storage.objects;
create policy "Allow public upload letters"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'letters');

-- Reload PostgREST schema cache
notify pgrst, 'reload schema';
