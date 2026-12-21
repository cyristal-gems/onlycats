begin;
alter table public.application_window alter column closes_at set default 'infinity'::timestamptz;
update public.application_window set closes_at=default where singleton and closes_at=timestamptz '2027-01-01 00:00 America/New_York';
commit;
