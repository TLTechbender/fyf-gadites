-- FYF Registration: Supabase schema
-- Run this once in the Supabase SQL editor (Dashboard -> SQL Editor -> New query).

-- ============================================================ events
create table if not exists public.events (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  name         text not null,
  is_live      boolean not null default false,
  published    jsonb not null default '{}'::jsonb,
  draft        jsonb not null default '{}'::jsonb,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  published_at timestamptz,
  constraint events_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint events_published_object check (jsonb_typeof(published) = 'object'),
  constraint events_draft_object check (jsonb_typeof(draft) = 'object')
);

-- Only one edition can be live at a time.
create unique index if not exists events_one_live
  on public.events ((is_live)) where is_live;

create index if not exists events_updated_at_idx on public.events (updated_at desc);

-- ==================================================== registrations
create table if not exists public.registrations (
  id              uuid primary key default gen_random_uuid(),
  event_id        uuid not null references public.events(id) on delete restrict,

  consent         boolean not null default false check (consent is true),
  answers         jsonb not null default '{}'::jsonb,

  submitted_at    timestamptz not null default now(),
  reviewed_at     timestamptz,
  notes           text
);

create index if not exists registrations_event_submitted_idx
  on public.registrations (event_id, submitted_at desc);

-- ====================================================== admin users
create table if not exists public.admin_users (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text not null unique,
  full_name  text,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

-- ============================================================ RLS
alter table public.events enable row level security;
alter table public.registrations enable row level security;
alter table public.admin_users enable row level security;

drop policy if exists "admin_events" on public.events;
create policy "admin_events" on public.events
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_registrations_read" on public.registrations;
create policy "admin_registrations_read" on public.registrations
  for select to authenticated using (public.is_admin());

drop policy if exists "admin_registrations_update" on public.registrations;
create policy "admin_registrations_update" on public.registrations
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_self" on public.admin_users;
create policy "admin_self" on public.admin_users
  for select to authenticated using (user_id = auth.uid());

-- The public site reads through the server (service role) and the form
-- posts through /api/registrations, so `anon` needs no table access.

-- ================================================== updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists events_updated_at on public.events;
create trigger events_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

-- ==================================================== storage bucket
insert into storage.buckets (id, name, public)
values ('site-assets', 'site-assets', true)
on conflict (id) do update set public = true;

drop policy if exists "public_assets_read" on storage.objects;
create policy "public_assets_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'site-assets');

drop policy if exists "admin_assets_write" on storage.objects;
create policy "admin_assets_write" on storage.objects
  for all to authenticated
  using (bucket_id = 'site-assets' and public.is_admin())
  with check (bucket_id = 'site-assets' and public.is_admin());
