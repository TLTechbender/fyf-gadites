-- Custom dynamic form answers live in one JSONB column, so adding a form
-- question never requires an ALTER TABLE or backfill.
alter table public.registrations
  add column if not exists answers jsonb not null default '{}'::jsonb;
