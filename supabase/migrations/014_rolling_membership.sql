begin;
alter table public.application_window
  alter column closes_at set default 'infinity'::timestamptz;
-- Retire the scheduled cutoff without undoing a manual pause.
update public.application_window
set closes_at = 'infinity'::timestamptz
where singleton and closes_at = timestamptz '2026-12-31 23:30:00-05';
commit;
select public.application_deadline() as membership_cutoff;
