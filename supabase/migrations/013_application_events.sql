-- Include the previous status in application UPDATE events.
alter table public.applications replica identity full;
