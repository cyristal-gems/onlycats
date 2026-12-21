begin;
alter table public.application_window alter column closes_at set default timestamptz '2027-01-01 00:00:00 America/New_York';
update public.application_window set closes_at = default where singleton;
commit;
