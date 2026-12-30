-- Move all registration answers into the `answers` JSONB column and drop the
-- fixed core columns, so every form question is customizable with no DDL.
-- `consent` and `botField` remain hardcoded in the form schema.

update public.registrations
set answers = answers || jsonb_strip_nulls(jsonb_build_object(
  'full_name', full_name,
  'nickname', nickname,
  'gender', gender,
  'whatsapp', whatsapp,
  'department', department,
  'faculty', faculty,
  'current_level', current_level,
  'hostel_address', hostel_address,
  'expectations', expectations,
  'referral_source', referral_source,
  'told_friend', told_friend
));

drop index if exists public.registrations_whatsapp_idx;

alter table public.registrations
  drop column if exists full_name,
  drop column if exists nickname,
  drop column if exists gender,
  drop column if exists whatsapp,
  drop column if exists department,
  drop column if exists faculty,
  drop column if exists current_level,
  drop column if exists hostel_address,
  drop column if exists expectations,
  drop column if exists referral_source,
  drop column if exists told_friend;
