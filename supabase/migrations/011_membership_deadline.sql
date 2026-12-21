begin;
alter table public.application_window alter column closes_at set default timestamptz '2026-12-31 23:30:00-05';
-- Preserve any earlier administrative pause. The application RPC checks this value server-side.
update public.application_window set closes_at=default
where singleton and closes_at>timestamptz '2026-12-31 23:30:00-05';
commit;
